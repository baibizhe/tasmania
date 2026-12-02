import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  FastForward,
  Lock,
  Play,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { TRIP_CONFIG } from './config';
import {
  CHECKPOINTS,
  DAY_CHAPTERS,
  ROUTE_SEGMENTS,
  type Checkpoint,
} from './data/tripData';
import { TreasureMap } from './components/TreasureMap';
import { CheckpointDrawer } from './components/CheckpointDrawer';
import { PasscodeModal } from './components/PasscodeModal';
import { TimelineGalleryModal } from './components/TimelineGalleryModal';
import { oceanAudio } from './utils/ambientOcean';

const STORAGE_UNLOCKED_KEY = 'tasmania_unlocked_checkpoints_v1';
const SESSION_PASSCODE_KEY = 'tasmania_passcode_verified_v1';

export const App: React.FC = () => {
  const [isPasscodeVerified, setIsPasscodeVerified] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_PASSCODE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [selectedDay, setSelectedDay] = useState<number>(0); // 0 = All 4 days overview
  const [activeCheckpoint, setActiveCheckpoint] = useState<Checkpoint | null>(null);
  const [isCruising, setIsCruising] = useState<boolean>(false);
  const [cruiseSpeed, setCruiseSpeed] = useState<1 | 2>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [galleryOpen, setGalleryOpen] = useState<boolean>(false);

  const [unlockedIds, setUnlockedIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_UNLOCKED_KEY);
      if (raw) {
        return new Set(JSON.parse(raw) as string[]);
      }
    } catch {
      // ignore
    }
    return new Set<string>();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_UNLOCKED_KEY, JSON.stringify([...unlockedIds]));
    } catch {
      // ignore
    }
  }, [unlockedIds]);

  const handleUnlockPasscode = () => {
    setIsPasscodeVerified(true);
    try {
      sessionStorage.setItem(SESSION_PASSCODE_KEY, 'true');
    } catch {
      // ignore
    }
  };

  const handleRelock = () => {
    setIsCruising(false);
    setActiveCheckpoint(null);
    setIsPasscodeVerified(false);
    try {
      sessionStorage.removeItem(SESSION_PASSCODE_KEY);
    } catch {
      // ignore
    }
  };

  const handleUnlockCheckpoint = (cpId: string) => {
    setUnlockedIds((prev) => {
      if (prev.has(cpId)) return prev;
      const next = new Set(prev);
      next.add(cpId);
      return next;
    });
  };

  const handleSelectCheckpoint = (cp: Checkpoint) => {
    setIsCruising(false);
    setActiveCheckpoint(cp);
    handleUnlockCheckpoint(cp.id);
  };

  const handleSelectDay = (day: number) => {
    setIsCruising(false);
    setActiveCheckpoint(null);
    setSelectedDay(day);
  };

  const handleToggleCruise = () => {
    if (isCruising) {
      setIsCruising(false);
      return;
    }
    setActiveCheckpoint(null);
    if (selectedDay === 0) {
      setSelectedDay(1);
    }
    setIsCruising(true);
  };

  const handleToggleSound = () => {
    const active = oceanAudio.toggle();
    setSoundEnabled(active);
  };

  const displayedMileageKm = useMemo(() => {
    const segs =
      selectedDay === 0
        ? ROUTE_SEGMENTS
        : ROUTE_SEGMENTS.filter((s) => s.day === selectedDay);
    return Math.round(segs.reduce((acc, s) => acc + s.distanceKm, 0));
  }, [selectedDay]);

  const currentChapter = useMemo(
    () => DAY_CHAPTERS.find((d) => d.day === selectedDay) ?? null,
    [selectedDay]
  );

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#efe3c6]">
      {/* Interactive 2.5D Hand-Drawn Treasure Map */}
      <TreasureMap
        selectedDay={selectedDay}
        activeCheckpointId={activeCheckpoint?.id ?? null}
        unlockedIds={unlockedIds}
        isCruising={isCruising}
        cruiseSpeed={cruiseSpeed}
        onSelectCheckpoint={handleSelectCheckpoint}
        onUnlockCheckpoint={handleUnlockCheckpoint}
        onCruiseComplete={() => setIsCruising(false)}
        onStopCruise={() => setIsCruising(false)}
      />

      {/* Top Bar: Vintage Title Scroll (Left/Center) + Voyage Dashboard HUD (Right) */}
      <header className="pointer-events-none absolute top-3 sm:top-4 left-3 right-3 sm:left-5 sm:right-5 z-20 flex flex-wrap items-start justify-between gap-2.5">
        {/* Title Plaque */}
        <div
          onClick={() => handleSelectDay(0)}
          className="pointer-events-auto cursor-pointer group px-4 py-2 sm:px-5 sm:py-2.5 rounded-2xl bg-[#faf4e4]/92 border-2 border-[#6e5236] shadow-[0_8px_24px_rgba(44,33,23,0.22)] backdrop-blur-md transition-transform hover:scale-[1.01]"
        >
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-[#c2512d] shrink-0 group-hover:rotate-45 transition-transform duration-300" />
            <div>
              <h1 className="text-lg sm:text-2xl font-display-zh font-bold text-[#2c2117] tracking-wide leading-tight">
                {TRIP_CONFIG.title}
              </h1>
              <p className="text-[10px] sm:text-[11px] tracking-[0.14em] text-[#6d563f] font-semibold">
                {currentChapter
                  ? `DAY ${currentChapter.day} · ${currentChapter.title}`
                  : TRIP_CONFIG.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Right Gamified Voyage HUD */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 flex-wrap">
          {/* Mileage & Unlocked Checkpoints Pill */}
          <div className="px-3 py-1.5 sm:py-2 rounded-xl bg-[#faf4e4]/92 border-2 border-[#6e5236] shadow-md backdrop-blur-md flex items-center gap-3 text-xs">
            <div className="flex flex-col">
              <span className="text-[10px] text-[#7a5f43] leading-none">
                {selectedDay === 0 ? '总航程' : `D${selectedDay} 航程`}
              </span>
              <span className="font-bold text-[#2c2117] text-xs sm:text-sm">
                {displayedMileageKm} km
              </span>
            </div>

            <div className="w-[1px] h-6 bg-[#cbb692]" />

            <button
              type="button"
              onClick={() => {
                if (unlockedIds.size < CHECKPOINTS.length) {
                  setUnlockedIds(new Set(CHECKPOINTS.map((c) => c.id)));
                  oceanAudio.playStampClick();
                }
              }}
              title="点击可一键点亮全部路标邮戳"
              className="flex items-center gap-1.5 cursor-pointer text-left"
            >
              <CheckCircle2
                className={`w-4 h-4 ${
                  unlockedIds.size === CHECKPOINTS.length
                    ? 'text-[#3e6b48]'
                    : 'text-[#c2512d]'
                }`}
              />
              <div className="flex flex-col">
                <span className="text-[10px] text-[#7a5f43] leading-none">寻宝打卡</span>
                <span className="font-bold text-[#2c2117] text-xs sm:text-sm">
                  {unlockedIds.size}/{CHECKPOINTS.length}
                </span>
              </div>
            </button>
          </div>

          {/* All 82 Memories Wall Button */}
          <button
            type="button"
            onClick={() => {
              setIsCruising(false);
              setGalleryOpen(true);
            }}
            className="px-3 py-2 rounded-xl bg-[#faf4e4]/92 hover:bg-[#fffdf8] border-2 border-[#6e5236] shadow-md text-xs font-bold text-[#2c2117] flex items-center gap-1.5 cursor-pointer transition-transform hover:scale-105"
          >
            <BookOpen className="w-4 h-4 text-[#c2512d]" />
            <span className="hidden sm:inline">相册墙</span>
            <span className="px-1.5 py-0.2 rounded bg-[#dfd0af] text-[10px]">82</span>
          </button>

          {/* Ambient Ocean Surf Toggle */}
          <button
            type="button"
            onClick={handleToggleSound}
            title={soundEnabled ? '关闭塔斯曼海浪白噪音' : '开启塔斯曼海浪环境音效'}
            className={`p-2 sm:px-3 sm:py-2 rounded-xl border-2 shadow-md text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
              soundEnabled
                ? 'bg-[#2a7886] text-[#faf5e8] border-[#194f59]'
                : 'bg-[#faf4e4]/92 hover:bg-[#fffdf8] text-[#2c2117] border-[#6e5236]'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 animate-pulse" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#6d563f]" />
            )}
            <span className="hidden lg:inline">{soundEnabled ? '海浪开启' : '海浪音效'}</span>
          </button>

          {/* Lock Chest Button */}
          <button
            type="button"
            onClick={handleRelock}
            title="重新合上密码锁"
            className="p-2 rounded-xl bg-[#faf4e4]/92 hover:bg-[#fffdf8] border-2 border-[#6e5236] shadow-md text-[#5c4938] cursor-pointer"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Bottom Chapter & Auto-Cruise Control Dock */}
      <nav className="fixed bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 w-[95%] max-w-3xl">
        <div className="px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-2xl bg-[#faf4e4]/94 border-2 border-[#6e5236] shadow-[0_12px_36px_rgba(35,24,14,0.32)] backdrop-blur-md flex items-center justify-between gap-2 overflow-x-auto journal-scroll">
          {/* Day Chapters */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectDay(0)}
              className={`px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-bold cursor-pointer transition-all border ${
                selectedDay === 0
                  ? 'bg-[#2c2117] text-[#faf5e8] border-[#2c2117] shadow-sm'
                  : 'bg-[#efe2c4]/70 hover:bg-[#efe2c4] text-[#4a3725] border-[#bfa882]'
              }`}
            >
              全岛总览
            </button>

            {DAY_CHAPTERS.map((ch) => {
              const active = selectedDay === ch.day;
              return (
                <button
                  key={ch.day}
                  type="button"
                  onClick={() => handleSelectDay(ch.day)}
                  className={`px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs cursor-pointer transition-all border text-left flex flex-col ${
                    active
                      ? 'bg-[#c2512d] text-[#faf5e8] border-[#8f3114] shadow-sm scale-[1.02]'
                      : 'bg-[#faf5e8] hover:bg-[#efe2c4] text-[#2c2117] border-[#cbb692]'
                  }`}
                >
                  <span className="font-bold leading-tight">Day {ch.day}</span>
                  <span
                    className={`hidden sm:inline text-[10px] leading-tight ${
                      active ? 'text-[#ffebd6]' : 'text-[#6d563f]'
                    }`}
                  >
                    {ch.shortTitle}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Auto-Cruise Controls */}
          <div className="flex items-center gap-1.5 shrink-0 pl-1 border-l border-[#cbb692]">
            <button
              type="button"
              onClick={handleToggleCruise}
              className={`px-3 py-2 sm:px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border-2 transition-all shadow-xs ${
                isCruising
                  ? 'bg-[#8f2d1e] text-[#faf5e8] border-[#59180e]'
                  : 'bg-gradient-to-b from-[#f5c547] to-[#df9e21] hover:brightness-105 text-[#2c2117] border-[#6e4c13]'
              }`}
            >
              {isCruising ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>停止巡航</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{selectedDay === 0 ? '开启D1巡航' : `巡航D${selectedDay}`}</span>
                </>
              )}
            </button>

            {isCruising && (
              <button
                type="button"
                onClick={() => setCruiseSpeed((s) => (s === 1 ? 2 : 1))}
                title="切换巡航倍速"
                className="px-2.5 py-2 rounded-xl bg-[#efe2c4] border border-[#8c6d46] text-xs font-bold text-[#2c2117] flex items-center gap-0.5 cursor-pointer"
              >
                <FastForward className="w-3.5 h-3.5 text-[#c2512d]" />
                {cruiseSpeed}x
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Checkpoint Polaroid & Video/Panorama Drawer */}
      <CheckpointDrawer
        checkpoint={activeCheckpoint}
        onClose={() => setActiveCheckpoint(null)}
        onSelectCheckpoint={handleSelectCheckpoint}
      />

      {/* Full 82-Item Polaroid Timeline Gallery Modal */}
      <TimelineGalleryModal
        isOpen={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        onJumpToCheckpoint={(cp) => {
          setSelectedDay(cp.day);
          handleSelectCheckpoint(cp);
        }}
      />

      {/* Retro Brass 4-Digit Passcode Lock Modal */}
      <PasscodeModal isOpen={!isPasscodeVerified} onUnlock={handleUnlockPasscode} />
    </div>
  );
};

export default App;
