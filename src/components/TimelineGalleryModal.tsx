import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Video, X } from 'lucide-react';
import {
  CHECKPOINTS,
  DAY_CHAPTERS,
  MEDIA_BY_ID,
  type Checkpoint,
} from '../data/tripData';

interface TimelineGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJumpToCheckpoint: (cp: Checkpoint) => void;
}

export const TimelineGalleryModal: React.FC<TimelineGalleryModalProps> = ({
  isOpen,
  onClose,
  onJumpToCheckpoint,
}) => {
  const [filterDay, setFilterDay] = useState<number>(0);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[55] bg-[#1e160f]/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
        >
          <motion.div
            initial={{ scale: 0.95, y: 16 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 16 }}
            className="w-full max-w-5xl h-[88vh] rounded-2xl bg-[#faf4e6] border-2 border-[#6e5236] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-[#efe2c4] border-b border-[#cbb692] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-display-zh font-bold text-[#2c2117]">
                  塔州寻宝相册总览墙 · 全部 82 帧记忆
                </h2>
                <p className="text-xs text-[#6d563f]">
                  点击任意拍立得可直接飞往地图对应打卡点打开故事抽屉
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => setFilterDay(0)}
                  className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer border ${
                    filterDay === 0
                      ? 'bg-[#2c2117] text-[#faf5e8] border-[#2c2117]'
                      : 'bg-[#faf5e8] text-[#4a3725] border-[#8c6d46]'
                  }`}
                >
                  全部 4 天
                </button>
                {DAY_CHAPTERS.map((d) => (
                  <button
                    key={d.day}
                    onClick={() => setFilterDay(d.day)}
                    className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer border ${
                      filterDay === d.day
                        ? 'bg-[#c2512d] text-[#faf5e8] border-[#c2512d]'
                        : 'bg-[#faf5e8] text-[#4a3725] border-[#8c6d46]'
                    }`}
                  >
                    Day {d.day}
                  </button>
                ))}

                <button
                  onClick={onClose}
                  className="ml-2 w-8 h-8 rounded-full bg-[#faf5e8] hover:bg-[#e5d4b3] border border-[#8c6d46] flex items-center justify-center text-[#2c2117] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto journal-scroll p-5 space-y-8">
              {DAY_CHAPTERS.filter((d) => filterDay === 0 || d.day === filterDay).map(
                (chapter) => {
                  const dayCps = CHECKPOINTS.filter((c) => c.day === chapter.day);
                  return (
                    <section key={chapter.day} className="space-y-4">
                      <div className="border-b border-[#d5c3a1] pb-2 flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-lg font-display-zh font-bold text-[#2c2117]">
                          Day {chapter.day} · {chapter.title}
                        </h3>
                        <span className="text-xs text-[#6d563f]">{chapter.routeSummary}</span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
                        {dayCps.flatMap((cp) =>
                          cp.mediaIds.map((mid) => {
                            const item = MEDIA_BY_ID[mid];
                            if (!item) return null;
                            return (
                              <div
                                key={`${cp.id}-${mid}`}
                                onClick={() => {
                                  onClose();
                                  onJumpToCheckpoint(cp);
                                }}
                                className="group bg-[#fffdf8] p-2 pb-2.5 rounded shadow-sm hover:shadow-lg border border-[#d5c3a1] cursor-pointer transition-transform hover:-translate-y-1"
                              >
                                <div className="relative aspect-square rounded-[2px] overflow-hidden bg-[#dfd0af]">
                                  <img
                                    src={item.thumb}
                                    alt={cp.title}
                                    loading="lazy"
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  />
                                  {item.type === 'video' && (
                                    <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/70 text-[#ffdf6e] text-[10px] font-bold flex items-center gap-0.5">
                                      <Video className="w-3 h-3" /> 视频
                                    </span>
                                  )}
                                  {item.type === 'pano' && (
                                    <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-[#2a7886] text-white text-[10px] font-bold">
                                      全景
                                    </span>
                                  )}
                                </div>
                                <div className="mt-1.5 flex items-center gap-1 text-[11px] font-bold text-[#2c2117] truncate">
                                  <MapPin className="w-3 h-3 text-[#c2512d] shrink-0" />
                                  <span className="truncate">{cp.title.split(' · ')[0]}</span>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </section>
                  );
                }
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
