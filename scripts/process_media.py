#!/usr/bin/env python3
"""
Tasmania Memory Local Media Pipeline
- Scans /Users/baibizhe/Downloads/Tasmania Memory (read-only)
- Deduplicates cross-folder copies by canonical IMG_XXXX ID
- Extracts exact local capture time & GPS coordinates
- Converts .HEIC -> auto-oriented HD WebP (2048px, 4096px for panoramas) + 480px thumb WebP
- Converts .MOV -> web-ready H.264 MP4 (faststart, hardware tone-mapped via avconvert/ffmpeg) + poster WebP
- Outputs src/data/mediaManifest.json with dimensions, aspect ratios, timestamps, and coordinates
"""

import concurrent.futures
import json
import os
import re
import shutil
import subprocess
import tempfile
import unicodedata
from pathlib import Path

SOURCE_ROOT = Path(os.environ.get("TASMANIA_SOURCE_DIR", "./raw_photos"))
PROJECT_ROOT = Path(__file__).resolve().parent.parent
PUBLIC_MEDIA = PROJECT_ROOT / "public" / "media"
FULL_DIR = PUBLIC_MEDIA / "full"
THUMB_DIR = PUBLIC_MEDIA / "thumbs"
VIDEO_DIR = PUBLIC_MEDIA / "videos"
MANIFEST_OUT = PROJECT_ROOT / "src" / "data" / "mediaManifest.json"

FOLDER_DAY_MAP = {
    "第一天：塔斯曼岛出海": 1,
    "第二天：bruny island": 2,
    "第三天：酒庄+海边艺术馆": 3,
    "第四天：萨拉曼卡集市+art gallery": 4,
}

# Explicit cross-folder duplicate skips (keep the chronologically accurate folder copy)
SKIP_ENTRIES = {
    (3, "IMG_9545.HEIC"),  # Taken Day 2 evening at Hobart Waterfront; already in Day 2
    (3, "IMG_9608.HEIC"),  # Taken Day 4 morning at Hobart Waterfront; already in Day 4
    (3, "IMG_9610.HEIC"),  # Taken Day 4 morning at Hobart Waterfront; already in Day 4
}


def canonical_id(filename: str) -> str:
    stem = os.path.splitext(filename)[0]
    stem = re.sub(r"\s+\d+$", "", stem)
    return stem


def get_mdls_gps_and_dur(filepath: Path):
    cmd = [
        "mdls",
        "-name", "kMDItemLatitude",
        "-name", "kMDItemLongitude",
        "-name", "kMDItemDurationSeconds",
        "-name", "kMDItemContentCreationDate",
        str(filepath),
    ]
    out = subprocess.check_output(cmd, text=True, stderr=subprocess.DEVNULL)
    info = {}
    for line in out.splitlines():
        if "=" in line:
            k, v = line.split("=", 1)
            k, v = k.strip(), v.strip()
            if v != "(null)":
                info[k] = v.strip('"')
    lat = float(info["kMDItemLatitude"]) if "kMDItemLatitude" in info else None
    lon = float(info["kMDItemLongitude"]) if "kMDItemLongitude" in info else None
    dur = float(info["kMDItemDurationSeconds"]) if "kMDItemDurationSeconds" in info else None
    created = info.get("kMDItemContentCreationDate")
    return lat, lon, dur, created


def get_local_exif_datetime(filepath: Path, ext: str, fallback_created: str):
    """Read local wall-clock capture time in Tasmania (AEDT)."""
    if ext == ".heic":
        try:
            out = subprocess.check_output(
                ["sips", "-g", "creation", str(filepath)],
                text=True,
                stderr=subprocess.DEVNULL,
            )
            for line in out.splitlines():
                if "creation:" in line:
                    raw = line.split("creation:", 1)[1].strip()
                    # Format: YYYY:MM:DD HH:MM:SS (already camera local time in Tasmania!)
                    if re.match(r"^\d{4}:\d{2}:\d{2} \d{2}:\d{2}:\d{2}$", raw):
                        date_part, time_part = raw.split(" ")
                        return f"{date_part.replace(':', '-')}T{time_part}"
        except Exception:
            pass
    elif ext == ".mov":
        try:
            out = subprocess.check_output(
                [
                    "ffprobe",
                    "-v", "quiet",
                    "-print_format", "json",
                    "-show_format",
                    str(filepath),
                ],
                text=True,
                stderr=subprocess.DEVNULL,
            )
            fmt = json.loads(out).get("format", {}).get("tags", {})
            apple_dt = fmt.get("com.apple.quicktime.creationdate")
            if apple_dt:
                # e.g. 2026-11-25T15:26:30+1100 -> keep local wall-clock YYYY-MM-DDTHH:MM:SS
                return apple_dt[:19]
        except Exception:
            pass
    if fallback_created:
        return fallback_created[:19].replace(" ", "T")
    return ""


def get_webp_dimensions(webp_path: Path):
    out = subprocess.check_output(
        ["magick", "identify", "-format", "%w %h", str(webp_path)],
        text=True,
        stderr=subprocess.DEVNULL,
    ).strip()
    w, h = out.split()
    return int(w), int(h)


def process_item(task):
    day, fname, src_path = task
    cid = canonical_id(fname)
    ext = src_path.suffix.lower()
    lat, lon, dur, fallback_created = get_mdls_gps_and_dur(src_path)
    local_dt = get_local_exif_datetime(src_path, ext, fallback_created)

    full_webp = FULL_DIR / f"{cid}.webp"
    thumb_webp = THUMB_DIR / f"{cid}.webp"

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        if ext == ".heic":
            # Detect if ultra-wide panorama first via sips
            sips_meta = subprocess.check_output(
                ["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(src_path)],
                text=True,
                stderr=subprocess.DEVNULL,
            )
            orig_w, orig_h = 4000, 3000
            for ln in sips_meta.splitlines():
                if "pixelWidth:" in ln:
                    orig_w = int(ln.split(":")[1].strip())
                elif "pixelHeight:" in ln:
                    orig_h = int(ln.split(":")[1].strip())
            is_pano = max(orig_w, orig_h) / max(1, min(orig_w, orig_h)) >= 2.0
            max_dim = "4096" if is_pano else "2048"

            if not full_webp.exists() or not thumb_webp.exists():
                tmp_jpg = tmp / f"{cid}.jpg"
                subprocess.run(
                    [
                        "sips",
                        "-s", "format", "jpeg",
                        "-s", "formatOptions", "92",
                        "-Z", max_dim,
                        str(src_path),
                        "--out", str(tmp_jpg),
                    ],
                    check=True,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
                subprocess.run(
                    [
                        "magick", str(tmp_jpg),
                        "-auto-orient",
                        "-colorspace", "sRGB",
                        "-strip",
                        "-quality", "82",
                        str(full_webp),
                    ],
                    check=True,
                )
                subprocess.run(
                    [
                        "magick", str(full_webp),
                        "-resize", "480x480>",
                        "-quality", "78",
                        str(thumb_webp),
                    ],
                    check=True,
                )

            w, h = get_webp_dimensions(full_webp)
            return {
                "id": cid,
                "day": day,
                "type": "pano" if is_pano else "photo",
                "src": f"/media/full/{cid}.webp",
                "thumb": f"/media/thumbs/{cid}.webp",
                "width": w,
                "height": h,
                "lat": round(lat, 6) if lat else None,
                "lon": round(lon, 6) if lon else None,
                "localTime": local_dt,
            }

        elif ext == ".mov":
            out_mp4 = VIDEO_DIR / f"{cid}.mp4"
            if not out_mp4.exists() or not full_webp.exists() or not thumb_webp.exists():
                # Step 1: Apple avconvert converts iPhone DolbyVision HDR HEVC -> clean SDR H.264 MP4
                tmp_mp4 = tmp / f"{cid}_av.mp4"
                av_res = subprocess.run(
                    [
                        "avconvert",
                        "--source", str(src_path),
                        "--output", str(tmp_mp4),
                        "--preset", "Preset1280x720",
                        "--replace",
                    ],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
                source_for_ff = tmp_mp4 if (av_res.returncode == 0 and tmp_mp4.exists()) else src_path

                # Step 2: Re-encode cleanly with web-friendly bitrate & faststart
                subprocess.run(
                    [
                        "ffmpeg", "-y",
                        "-i", str(source_for_ff),
                        "-c:v", "libx264",
                        "-preset", "fast",
                        "-crf", "26",
                        "-pix_fmt", "yuv420p",
                        "-an",
                        "-movflags", "+faststart",
                        str(out_mp4),
                    ],
                    check=True,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )

                # Step 3: Extract poster frame from SDR MP4
                tmp_poster = tmp / f"{cid}_poster.jpg"
                subprocess.run(
                    [
                        "ffmpeg", "-y",
                        "-ss", "0.8",
                        "-i", str(out_mp4),
                        "-frames:v", "1",
                        "-q:v", "2",
                        str(tmp_poster),
                    ],
                    check=True,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
                subprocess.run(
                    [
                        "magick", str(tmp_poster),
                        "-auto-orient",
                        "-strip",
                        "-quality", "82",
                        str(full_webp),
                    ],
                    check=True,
                )
                subprocess.run(
                    [
                        "magick", str(full_webp),
                        "-resize", "480x480>",
                        "-quality", "78",
                        str(thumb_webp),
                    ],
                    check=True,
                )

            w, h = get_webp_dimensions(full_webp)
            return {
                "id": cid,
                "day": day,
                "type": "video",
                "src": f"/media/full/{cid}.webp",
                "videoSrc": f"/media/videos/{cid}.mp4",
                "thumb": f"/media/thumbs/{cid}.webp",
                "width": w,
                "height": h,
                "duration": round(dur, 1) if dur else None,
                "lat": round(lat, 6) if lat else None,
                "lon": round(lon, 6) if lon else None,
                "localTime": local_dt,
            }


def main():
    FULL_DIR.mkdir(parents=True, exist_ok=True)
    THUMB_DIR.mkdir(parents=True, exist_ok=True)
    VIDEO_DIR.mkdir(parents=True, exist_ok=True)
    MANIFEST_OUT.parent.mkdir(parents=True, exist_ok=True)

    nfc_map = {unicodedata.normalize("NFC", k): v for k, v in FOLDER_DAY_MAP.items()}
    tasks = []
    for raw_folder in sorted(os.listdir(SOURCE_ROOT)):
        if raw_folder.startswith("."):
            continue
        nfc_folder = unicodedata.normalize("NFC", raw_folder)
        if nfc_folder not in nfc_map:
            continue
        day = nfc_map[nfc_folder]
        folder_path = SOURCE_ROOT / raw_folder
        for fname in sorted(os.listdir(folder_path)):
            if fname.startswith("."):
                continue
            nfc_fname = unicodedata.normalize("NFC", fname)
            if (day, nfc_fname) in SKIP_ENTRIES:
                continue
            fpath = folder_path / fname
            if fpath.is_file() and fpath.suffix.lower() in {".heic", ".mov"}:
                tasks.append((day, nfc_fname, fpath))

    print(f"Processing {len(tasks)} unique media items across 4 days...")
    results = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        futures = {pool.submit(process_item, t): t for t in tasks}
        for idx, fut in enumerate(concurrent.futures.as_completed(futures), 1):
            item = fut.result()
            results.append(item)
            if idx % 10 == 0 or idx == len(tasks):
                print(f"  Completed {idx}/{len(tasks)} ({item['id']})")

    results.sort(key=lambda x: (x["day"], x["localTime"], x["id"]))

    with open(MANIFEST_OUT, "w", encoding="utf-8") as f:
        json.dump(results, f, ensure_ascii=False, indent=2)

    # Calculate output folder size
    total_bytes = sum(
        p.stat().st_size for p in PUBLIC_MEDIA.rglob("*") if p.is_file()
    )
    print(f"Done! Wrote {len(results)} items to {MANIFEST_OUT}")
    print(f"Total public/media bundle size: {total_bytes / (1024 * 1024):.2f} MB")


if __name__ == "__main__":
    main()
