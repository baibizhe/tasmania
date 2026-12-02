import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Compass,
  Maximize2,
  MoveHorizontal,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import {
  CHECKPOINTS,
  DAY_CHAPTERS,
  MEDIA_BY_ID,
  type Checkpoint,
  type MediaItem,
} from '../data/tripData';
import { HandDrawnLandmarkIcon } from './HandDrawnIcons';

interface CheckpointDrawerProps {
  checkpoint: Checkpoint | null;
  onClose: () => void;
  onSelectCheckpoint: (cp: Checkpoint) => void;
}

function formatTasmaniaTime(isoLocal: string): string {
  if (!isoLocal) return '';
  const [d, t] = isoLocal.split('T');
  if (!t) return d;
  return `${d.replace(/-/g, '.')} ${t.slice(0, 5)} AEDT`;
}

export const CheckpointDrawer: React.FC<CheckpointDrawerProps> = ({
  checkpoint,
  onClose,
  onSelectCheckpoint,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxItem, setLightboxItem] = useState<MediaItem | null>(null);

  useEffect(() => {
    setActiveIndex(0);
    setLightboxItem(null);
  }, [checkpoint?.id]);

  useEffect(() => {
    if (!checkpoint) return;
    const items = checkpoint.mediaIds.map((id) => MEDIA_BY_ID[id]).filter(Boolean);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxItem) setLightboxItem(null);
        else onClose();
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((i) => (i + 1) % items.length);
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((i) => (i - 1 + items.length) % items.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [checkpoint, lightboxItem, onClose]);

  if (!checkpoint) return null;

  const mediaList = checkpoint.mediaIds
    .map((id) => MEDIA_BY_ID[id])
    .filter((m): m is MediaItem => Boolean(m));
  const currentMedia = mediaList[activeIndex] ?? mediaList[0];
  const dayChapter = DAY_CHAPTERS.find((d) => d.day === checkpoint.day);

  const cpIndex = CHECKPOINTS.findIndex((c) => c.id === checkpoint.id);
  const prevCp = cpIndex > 0 ? CHECKPOINTS[cpIndex - 1] : null;
  const nextCp = cpIndex < CHECKPOINTS.length - 1 ? CHECKPOINTS[cpIndex + 1] : null;

  return (
    <>
      <AnimatePresence>
        <motion.aside
          key={checkpoint.id}
          initial={{ x: 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 40, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          className="fixed z-30 bottom-0 left-0 right-0 md:top-20 md:bottom-24 md:left-auto md:right-5 w-full md:w-[420px] lg:w-[450px] max-h-[78vh] md:max-h-none bg-[#faf4e6]/97 border-t-4 md:border-2 border-[#6e5236] md:rounded-2xl shadow-[0_18px_50px_rgba(32,22,12,0.45)] flex flex-col overflow-hidden backdrop-blur-md"
        >
          {/* Drawer Header */}
          <div className="px-4 pt-3.5 pb-3 bg-[#efe2c4]/85 border-b border-[#cbb692] flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <div
                className={`mt-0.5 w-10 h-10 rounded-xl border-2 border-[#2c2117] shadow-xs flex items-center justify-center shrink-0 ${
                  checkpoint.isEasterEgg ? 'bg-[#ffcf33]' : 'bg-[#faf5e8]'
                }`}
              >
                <HandDrawnLandmarkIcon kind={checkpoint.icon} className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-bold text-[#faf5e8]"
                    style={{ backgroundColor: dayChapter?.accentColor ?? '#c2512d' }}
                  >
                    DAY {checkpoint.day} · 站点 #{String(checkpoint.order).padStart(2, '0')}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#dfd0af] text-[#4a3725]">
                    {checkpoint.highlightTag}
                  </span>
                </div>
                <h3 className="mt-1 text-base sm:text-lg font-display-zh font-bold text-[#2c2117] leading-snug">
                  {checkpoint.title}
                </h3>
                <p className="text-[11px] text-[#6d563f] truncate">{checkpoint.subtitle}</p>
              </div>
            </div>

            <button
              onClick={onClose}
              aria-label="关闭抽屉"
              className="w-8 h-8 rounded-full bg-[#faf5e8] hover:bg-[#e5d4b3] border border-[#8c6d46] flex items-center justify-center text-[#4a3725] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Polaroid & Travel Story Body */}
          <div className="flex-1 min-h-0 overflow-y-auto journal-scroll p-4 pb-5 space-y-4">
            {/* Main Polaroid Media Stage */}
            {currentMedia && (
              <div className="relative bg-[#fffdf8] p-2.5 pb-3.5 rounded-md border border-[#cbb692] shadow-[0_8px_24px_rgba(44,33,23,0.16)]">
                {/* Media Viewport */}
                <div className="relative w-full rounded-[3px] overflow-hidden bg-[#231b14]">
                  {currentMedia.type === 'video' && currentMedia.videoSrc ? (
                    <div className="relative flex justify-center bg-[#18120d]">
                      <video
                        key={currentMedia.id}
                        src={currentMedia.videoSrc}
                        poster={currentMedia.src}
                        controls
                        muted
                        playsInline
                        preload="metadata"
                        className="max-h-[340px] w-auto object-contain"
                      />
                      <span className="pointer-events-none absolute top-2 left-2 px-2 py-0.5 rounded bg-[#2c2117]/80 text-[#ffdf6e] text-[11px] font-semibold flex items-center gap-1">
                        <Video className="w-3.5 h-3.5" />
                        海上实况视频
                      </span>
                    </div>
                  ) : currentMedia.type === 'pano' ? (
                    <div className="relative">
                      <div className="overflow-x-auto journal-scroll">
                        <img
                          src={currentMedia.src}
                          alt={checkpoint.title}
                          className="h-[230px] sm:h-[260px] max-w-none w-auto object-cover cursor-grab active:cursor-grabbing"
                          onClick={() => setLightboxItem(currentMedia)}
                        />
                      </div>
                      <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-[#2c2117]/75 text-[#faf5e8] text-[11px] flex items-center gap-1.5 whitespace-nowrap">
                        <MoveHorizontal className="w-3.5 h-3.5 text-[#ffcf33]" />
                        左右滑动浏览 360° 双海湾全景 · 点击放大
                      </div>
                    </div>
                  ) : (
                    <div className="relative flex justify-center bg-[#1d1610]">
                      <img
                        src={currentMedia.src}
                        alt={checkpoint.title}
                        onClick={() => setLightboxItem(currentMedia)}
                        className="max-h-[330px] w-auto object-contain cursor-zoom-in transition-opacity duration-200"
                      />
                      <button
                        type="button"
                        onClick={() => setLightboxItem(currentMedia)}
                        title="全屏查看高清原画"
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-[#2c2117]/70 hover:bg-[#2c2117] text-[#faf5e8] cursor-pointer"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Prev / Next Photo Arrows inside Stage */}
                  {mediaList.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveIndex((i) => (i - 1 + mediaList.length) % mediaList.length)
                        }
                        className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#faf5e8]/88 hover:bg-[#faf5e8] border border-[#6e5236] text-[#2c2117] shadow flex items-center justify-center cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveIndex((i) => (i + 1) % mediaList.length)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#faf5e8]/88 hover:bg-[#faf5e8] border border-[#6e5236] text-[#2c2117] shadow flex items-center justify-center cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>

                {/* Polaroid Bottom Handwritten Metadata */}
                <div className="mt-2.5 px-1 flex items-center justify-between text-[11px] text-[#5c4938]">
                  <span className="flex items-center gap-1 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-[#c2512d]" />
                    {formatTasmaniaTime(currentMedia.localTime)}
                  </span>
                  <span className="font-mono text-[10px] opacity-80 flex items-center gap-1">
                    <Compass className="w-3 h-3 text-[#2a7886]" />
                    {currentMedia.lat
                      ? `${Math.abs(currentMedia.lat).toFixed(4)}°S, ${currentMedia.lon?.toFixed(4)}°E`
                      : ''}
                  </span>
                  <span className="font-bold text-[#2c2117]">
                    {activeIndex + 1} / {mediaList.length}
                  </span>
                </div>
              </div>
            )}

            {/* Thumbnail Strip */}
            {mediaList.length > 1 && (
              <div className="flex gap-2 overflow-x-auto journal-scroll pb-1">
                {mediaList.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`relative w-14 h-14 rounded-md overflow-hidden shrink-0 border-2 cursor-pointer transition-all ${
                      idx === activeIndex
                        ? 'border-[#c2512d] scale-105 shadow-md'
                        : 'border-[#cbb692] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={item.thumb}
                      alt={item.id}
                      className="w-full h-full object-cover"
                    />
                    {item.type === 'video' && (
                      <span className="absolute inset-0 flex items-center justify-center bg-black/30 text-white text-xs">
                        ▶
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Easter Egg Special Badge Card */}
            {checkpoint.isEasterEgg && (
              <div className="p-3 rounded-xl bg-gradient-to-r from-[#fff3cf] to-[#ffe4a3] border-2 border-[#d9381e] flex items-start gap-2.5 shadow-xs">
                <Sparkles className="w-5 h-5 text-[#c23b1e] shrink-0 mt-0.5" />
                <div className="text-xs text-[#591c0e]">
                  <p className="font-bold text-sm">🏆 隐藏旅途成就：明智的两驱车船长</p>
                  <p className="mt-0.5 leading-relaxed">
                    勇闯南布鲁尼 Coolangatta 雨林砂石坡，在陷入险境前精准判断路况果断折返！这才是自由行最难忘的真实插曲。
                  </p>
                </div>
              </div>
            )}

            {/* Travel Journal Story Note + Vintage Ink Stamp */}
            <div className="relative p-3.5 rounded-xl bg-[#f3e7cb]/80 border border-[#cbb692]">
              <div className="pointer-events-none select-none absolute -top-2.5 right-3 rotate-6 px-2 py-0.5 border-2 border-[#c2512d]/75 rounded text-[10px] font-bold tracking-widest text-[#c2512d]/85 bg-[#faf4e6]">
                STAMPED · 已打卡
              </div>
              <p className="text-sm leading-relaxed text-[#33261a] font-serif">
                {checkpoint.story}
              </p>
            </div>
          </div>

          {/* Drawer Footer: Sequential Checkpoint Navigation */}
          <div className="px-4 py-2.5 bg-[#efe2c4]/90 border-t border-[#cbb692] flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              disabled={!prevCp}
              onClick={() => prevCp && onSelectCheckpoint(prevCp)}
              className="px-3 py-1.5 rounded-lg border border-[#8c6d46] bg-[#faf5e8] hover:bg-[#fffdf9] disabled:opacity-35 disabled:pointer-events-none font-semibold text-[#3b2a1a] flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              上一站
            </button>
            <span className="text-[11px] text-[#6d563f] font-medium truncate">
              {dayChapter?.shortTitle}
            </span>
            <button
              type="button"
              disabled={!nextCp}
              onClick={() => nextCp && onSelectCheckpoint(nextCp)}
              className="px-3 py-1.5 rounded-lg border border-[#8c6d46] bg-[#c2512d] hover:bg-[#a94221] disabled:opacity-35 disabled:pointer-events-none font-semibold text-[#faf5e8] flex items-center gap-1 cursor-pointer"
            >
              下一站
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.aside>
      </AnimatePresence>

      {/* Fullscreen HD / Panorama Lightbox */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-[95vw] max-h-[86vh] overflow-auto journal-scroll rounded-lg"
            >
              <img
                src={lightboxItem.src}
                alt={lightboxItem.id}
                className={
                  lightboxItem.type === 'pano'
                    ? 'h-[76vh] max-w-none w-auto object-contain'
                    : 'max-h-[84vh] max-w-[92vw] object-contain mx-auto'
                }
              />
            </div>

            <p className="mt-3 text-xs text-white/80">
              {checkpoint.title} · {formatTasmaniaTime(lightboxItem.localTime)}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
