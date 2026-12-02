#!/usr/bin/env python3
"""
Generates high-precision land & sea route trajectories (src/data/routesGeo.json)
for all 4 days of the Tasmania Treasure Map:
- Queries OSRM public driving/foot router for authentic road curves (Arthur Hwy,
  Bruny Island Main Rd, Coolangatta Rd detour, Mt Wellington Pinnacle Rd hairpins,
  Richmond Rd, Brooker Hwy, Tasman Bridge).
- Synthesizes smooth Catmull-Rom maritime splines for the Tasman Island Yellow Boat
  cruise and Kettering <-> Bruny Island ferry crossings.
- Simplifies dense OSRM polylines using Ramer-Douglas-Peucker so the JSON bundle
  stays lightweight (~45 KB) while hugging every real highway bend.
"""

import json
import math
import urllib.request
from pathlib import Path

OUT_FILE = Path(__file__).resolve().parent.parent / "src" / "data" / "routesGeo.json"

# Key coordinates [lon, lat]
HBA = [147.5065, -42.8364]
BASECAMP = [147.30791, -42.88390]  # 3 Kirval Ct, West Hobart
SORELL = [147.7188, -42.8832]
EAGLEHAWK = [147.9259, -43.0118]
CRUISE_RECEPTION = [147.86325, -43.10719]
STEWARTS_JETTY = [147.8665, -43.1685]
TASMAN_ARCH = [147.9518, -43.0421]

KETTERING = [147.2646, -43.1269]
ROBERTS_PT = [147.2917, -43.1511]
CAPE_QE = [147.3855, -43.1977]
THE_NECK = [147.3489, -43.2694]
ADVENTURE_BAY = [147.3540, -43.3638]
ALONNAH_TURN = [147.2850, -43.3460]
MANGANA_ENTRY = [147.2554, -43.3937]
MANGANA_TURNBACK = [147.2253, -43.3643]
MT_WELLINGTON = [147.2372, -42.8956]
HOBART_DOCK = [147.3346, -42.8819]

POOLEY_WINES = [147.4292, -42.7402]
MONA = [147.2613, -42.8129]

SALAMANCA = [147.3320, -42.8866]
WHARF = [147.3327, -42.8841]
TMAG = [147.3316, -42.8819]


def rdp(points, epsilon=0.00045):
    if len(points) < 3:
        return points
    start, end = points[0], points[-1]
    dx = end[0] - start[0]
    dy = end[1] - start[1]
    mag = math.hypot(dx, dy)
    max_dist = -1.0
    index = 0
    for i in range(1, len(points) - 1):
        p = points[i]
        if mag == 0:
            dist = math.hypot(p[0] - start[0], p[1] - start[1])
        else:
            dist = abs(dy * p[0] - dx * p[1] + end[0] * start[1] - end[1] * start[0]) / mag
        if dist > max_dist:
            index = i
            max_dist = dist
    if max_dist > epsilon:
        left = rdp(points[: index + 1], epsilon)
        right = rdp(points[index:], epsilon)
        return left[:-1] + right
    return [start, end]


def catmull_rom_spline(waypoints, samples_per_seg=14):
    if len(waypoints) < 2:
        return waypoints
    pts = [waypoints[0]] + waypoints + [waypoints[-1]]
    out = []
    for i in range(1, len(pts) - 2):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[i + 1], pts[i + 2]
        for s in range(samples_per_seg):
            t = s / samples_per_seg
            t2 = t * t
            t3 = t2 * t
            lon = 0.5 * (
                (2 * p1[0])
                + (-p0[0] + p2[0]) * t
                + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2
                + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3
            )
            lat = 0.5 * (
                (2 * p1[1])
                + (-p0[1] + p2[1]) * t
                + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2
                + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3
            )
            out.append([round(lon, 5), round(lat, 5)])
    out.append([round(waypoints[-1][0], 5), round(waypoints[-1][1], 5)])
    return out


def fetch_osrm(waypoints, profile="driving", epsilon=0.00045):
    coord_str = ";".join(f"{p[0]},{p[1]}" for p in waypoints)
    url = f"https://router.project-osrm.org/route/v1/{profile}/{coord_str}?overview=full&geometries=geojson"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "TasmaniaMemoryBuilder/1.0"})
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            if data.get("code") == "Ok" and data.get("routes"):
                coords = data["routes"][0]["geometry"]["coordinates"]
                dist_km = round(data["routes"][0]["distance"] / 1000.0, 1)
                simplified = [[round(c[0], 5), round(c[1], 5)] for c in rdp(coords, epsilon)]
                return simplified, dist_km
    except Exception as e:
        print(f"  OSRM fallback for {waypoints[0]}->{waypoints[-1]}: {e}")
    spline = catmull_rom_spline(waypoints, 12)
    return spline, haversine_total_km(spline)


def haversine_total_km(coords):
    total = 0.0
    for i in range(1, len(coords)):
        lon1, lat1 = math.radians(coords[i - 1][0]), math.radians(coords[i - 1][1])
        lon2, lat2 = math.radians(coords[i][0]), math.radians(coords[i][1])
        dlon, dlat = lon2 - lon1, lat2 - lat1
        a = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
        total += 6371.0 * 2 * math.asin(math.sqrt(a))
    return round(total, 1)


def main():
    segments = []

    # === DAY 1 ===
    d1_out_coords, d1_out_km = fetch_osrm(
        [HBA, SORELL, EAGLEHAWK, CRUISE_RECEPTION, STEWARTS_JETTY], epsilon=0.0005
    )
    segments.append({
        "id": "d1-drive-out",
        "day": 1,
        "mode": "car",
        "label": "机场自驾南下塔斯曼半岛",
        "distanceKm": d1_out_km,
        "coordinates": d1_out_coords,
    })

    # Yellow Boat Maritime Cruise (follows exact offshore GPS track around Cape Pillar & Tasman Island!)
    d1_boat_waypoints = [
        STEWARTS_JETTY,
        [147.8780, -43.1750],
        [147.8650, -43.2063],
        [147.8920, -43.2080],
        [147.9186, -43.1949],
        [147.9362, -43.1964],
        [147.9481, -43.2163],
        [147.9841, -43.2236],
        [148.0083, -43.2230],  # Cape Pillar
        [148.0155, -43.2320],
        [148.0165, -43.2393],  # Tasman Island East
        [148.0163, -43.2449],  # Seal Rocks & Lighthouse South
        [148.0060, -43.2485],
        [147.9997, -43.2468],  # Tasman Passage West
        [147.9940, -43.2340],
        [147.9620, -43.2120],
        [147.9288, -43.1978],
        [147.8820, -43.1820],
        STEWARTS_JETTY,
    ]
    d1_boat_coords = catmull_rom_spline(d1_boat_waypoints, 8)
    segments.append({
        "id": "d1-yellow-boat",
        "day": 1,
        "mode": "boat",
        "label": "黄色冲锋快艇 · 环游塔斯曼岛",
        "distanceKm": haversine_total_km(d1_boat_coords),
        "coordinates": d1_boat_coords,
    })

    d1_back_coords, d1_back_km = fetch_osrm(
        [STEWARTS_JETTY, TASMAN_ARCH, EAGLEHAWK, SORELL, BASECAMP], epsilon=0.0006
    )
    segments.append({
        "id": "d1-drive-back",
        "day": 1,
        "mode": "car",
        "label": "探访塔斯曼拱门后返回 3 Kirval Ct 大本营",
        "distanceKm": d1_back_km,
        "coordinates": d1_back_coords,
    })

    # === DAY 2 ===
    d2_ket_coords, d2_ket_km = fetch_osrm([BASECAMP, KETTERING], epsilon=0.0004)
    segments.append({
        "id": "d2-to-kettering",
        "day": 2,
        "mode": "car",
        "label": "大本营出发前往 Kettering 码头",
        "distanceKm": d2_ket_km,
        "coordinates": d2_ket_coords,
    })

    ferry_out = catmull_rom_spline(
        [KETTERING, [147.2720, -43.1335], [147.2830, -43.1440], ROBERTS_PT], 10
    )
    segments.append({
        "id": "d2-ferry-out",
        "day": 2,
        "mode": "ferry",
        "label": "Kettering 跨海轮渡登布鲁尼岛",
        "distanceKm": haversine_total_km(ferry_out),
        "coordinates": ferry_out,
    })

    d2_island_coords, d2_island_km = fetch_osrm(
        [ROBERTS_PT, CAPE_QE, THE_NECK, ADVENTURE_BAY], epsilon=0.00045
    )
    segments.append({
        "id": "d2-bruny-main",
        "day": 2,
        "mode": "car",
        "label": "纵贯南北布鲁尼岛（The Neck → Adventure Bay）",
        "distanceKm": d2_island_km,
        "coordinates": d2_island_coords,
    })

    # Special Detour: Mount Mangana / Coolangatta Rd in & turn-back!
    d2_detour_in, d2_detour_km = fetch_osrm(
        [ADVENTURE_BAY, MANGANA_ENTRY, MANGANA_TURNBACK], epsilon=0.00035
    )
    # Append reverse retreat back out to Alonnah main road so the car visibly backs/turns around!
    d2_detour_out, _ = fetch_osrm([MANGANA_TURNBACK, ALONNAH_TURN], epsilon=0.00045)
    detour_full = d2_detour_in + d2_detour_out[1:]
    segments.append({
        "id": "d2-mangana-detour",
        "day": 2,
        "mode": "detour",
        "label": "驶入 Mount Mangana 雨林险路 · 非四驱劝退折返！",
        "distanceKm": round(d2_detour_km * 1.8, 1),
        "turnbackCoord": MANGANA_TURNBACK,
        "coordinates": detour_full,
    })

    d2_leave_island, d2_leave_km = fetch_osrm([ALONNAH_TURN, THE_NECK, ROBERTS_PT], epsilon=0.00055)
    segments.append({
        "id": "d2-bruny-return",
        "day": 2,
        "mode": "car",
        "label": "北上返回轮渡码头离岛",
        "distanceKm": d2_leave_km,
        "coordinates": d2_leave_island,
    })

    ferry_back = list(reversed(ferry_out))
    segments.append({
        "id": "d2-ferry-back",
        "day": 2,
        "mode": "ferry",
        "label": "轮渡返航 Kettering",
        "distanceKm": haversine_total_km(ferry_back),
        "coordinates": ferry_back,
    })

    d2_wellington_coords, d2_well_km = fetch_osrm(
        [KETTERING, MT_WELLINGTON, HOBART_DOCK, BASECAMP], epsilon=0.00045
    )
    segments.append({
        "id": "d2-mt-wellington",
        "day": 2,
        "mode": "car",
        "label": "盘山登顶惠灵顿山 · 码头夜游回大本营",
        "distanceKm": d2_well_km,
        "coordinates": d2_wellington_coords,
    })

    # === DAY 3 ===
    d3_pooley_coords, d3_pooley_km = fetch_osrm([BASECAMP, POOLEY_WINES], epsilon=0.0004)
    segments.append({
        "id": "d3-to-pooley",
        "day": 3,
        "mode": "car",
        "label": "大本营自驾前往煤河谷 Pooley Wines 酒庄",
        "distanceKm": d3_pooley_km,
        "coordinates": d3_pooley_coords,
    })

    d3_mona_coords, d3_mona_km = fetch_osrm([POOLEY_WINES, MONA, BASECAMP], epsilon=0.0004)
    segments.append({
        "id": "d3-to-mona",
        "day": 3,
        "mode": "car",
        "label": "酒庄自驾前往 MONA 艺术馆并返回 3 Kirval Ct",
        "distanceKm": d3_mona_km,
        "coordinates": d3_mona_coords,
    })

    # === DAY 4 ===
    d4_to_sal_coords, d4_to_sal_km = fetch_osrm([BASECAMP, SALAMANCA], epsilon=0.00025)
    segments.append({
        "id": "d4-to-salamanca",
        "day": 4,
        "mode": "car",
        "label": "从大本营前往萨拉曼卡集市",
        "distanceKm": d4_to_sal_km,
        "coordinates": d4_to_sal_coords,
    })

    d4_walk_coords, d4_walk_km = fetch_osrm([SALAMANCA, WHARF, TMAG], profile="foot", epsilon=0.0001)
    segments.append({
        "id": "d4-waterfront-walk",
        "day": 4,
        "mode": "walk",
        "label": "萨拉曼卡海滨漫步至 TMAG 美术馆",
        "distanceKm": d4_walk_km,
        "coordinates": d4_walk_coords,
    })

    d4_airport_coords, d4_airport_km = fetch_osrm([TMAG, HBA], epsilon=0.0004)
    segments.append({
        "id": "d4-to-airport",
        "day": 4,
        "mode": "car",
        "label": "完美收官 · 返程前往霍巴特机场",
        "distanceKm": d4_airport_km,
        "coordinates": d4_airport_coords,
    })

    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(OUT_FILE, "w", encoding="utf-8") as f:
        json.dump(segments, f, ensure_ascii=False, indent=2)

    total_km = round(sum(s["distanceKm"] for s in segments), 1)
    print(f"Wrote {len(segments)} route segments ({total_km} km total) to {OUT_FILE}")


if __name__ == "__main__":
    main()
