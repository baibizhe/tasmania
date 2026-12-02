import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Delete, HelpCircle, KeyRound, Unlock } from 'lucide-react';
import { TRIP_CONFIG } from '../config';
import { oceanAudio } from '../utils/ambientOcean';

interface PasscodeModalProps {
  isOpen: boolean;
  onUnlock: () => void;
}

export const PasscodeModal: React.FC<PasscodeModalProps> = ({ isOpen, onUnlock }) => {
  const [digits, setDigits] = useState<string>('');
  const [errorShake, setErrorShake] = useState(false);
  const [unlockedAnim, setUnlockedAnim] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setDigits('');
      setUnlockedAnim(false);
      setErrorShake(false);
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (unlockedAnim) return;
      if (/^[0-9]$/.test(e.key)) {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        setDigits((prev) => prev.slice(0, -1));
      } else if (e.key === 'Escape') {
        setDigits('');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, digits, unlockedAnim]);

  const handleDigit = (d: string) => {
    if (unlockedAnim || digits.length >= 4) return;
    oceanAudio.playStampClick();
    const next = digits + d;
    setDigits(next);

    if (next.length === 4) {
      if (next === TRIP_CONFIG.passcode) {
        setUnlockedAnim(true);
        setTimeout(() => {
          onUnlock();
        }, 680);
      } else {
        setErrorShake(true);
        setTimeout(() => {
          setErrorShake(false);
          setDigits('');
        }, 520);
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45 } }}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#1f1710]/70 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.92, y: 18, opacity: 0 }}
            animate={
              errorShake
                ? { x: [-12, 12, -10, 10, -5, 5, 0], scale: 1, y: 0, opacity: 1 }
                : unlockedAnim
                ? { scale: 1.04, y: -10, opacity: 0 }
                : { scale: 1, y: 0, opacity: 1 }
            }
            transition={{ duration: 0.4 }}
            className="relative w-full max-w-sm rounded-2xl bg-gradient-to-b from-[#faf4e4] to-[#ead9b7] border-4 border-[#6b4c2b] shadow-[0_24px_60px_rgba(0,0,0,0.55)] p-6 text-center overflow-hidden"
          >
            {/* Decorative Brass Corner Rivets */}
            <span className="absolute top-3 left-3 w-3 h-3 rounded-full bg-[#c99738] border border-[#4a3219] shadow-inner" />
            <span className="absolute top-3 right-3 w-3 h-3 rounded-full bg-[#c99738] border border-[#4a3219] shadow-inner" />
            <span className="absolute bottom-3 left-3 w-3 h-3 rounded-full bg-[#c99738] border border-[#4a3219] shadow-inner" />
            <span className="absolute bottom-3 right-3 w-3 h-3 rounded-full bg-[#c99738] border border-[#4a3219] shadow-inner" />

            {/* Brass Padlock Shackle Icon */}
            <div className="mx-auto mb-3 w-16 h-16 rounded-full bg-gradient-to-br from-[#e7ba59] to-[#a87422] border-2 border-[#4a3219] shadow-md flex items-center justify-center text-[#2c2117]">
              {unlockedAnim ? (
                <Unlock className="w-8 h-8 text-[#1f5129]" />
              ) : (
                <KeyRound className="w-8 h-8" />
              )}
            </div>

            <p className="text-[11px] tracking-[0.22em] uppercase text-[#7a5a38] font-semibold">
              PRIVATE VOYAGE LOGBOOK
            </p>
            <h2 className="mt-1 text-2xl font-display-zh font-bold text-[#2c2117]">
              {TRIP_CONFIG.title}
            </h2>
            <p className="mt-1 text-xs text-[#5c4938]">
              请输入 4 位航海密令，揭开塔州四日寻宝海图
            </p>

            {/* 4 Brass Combination Slots */}
            <div className="mt-5 flex justify-center gap-3">
              {[0, 1, 2, 3].map((idx) => {
                const val = digits[idx];
                return (
                  <div
                    key={idx}
                    className={`w-13 h-15 rounded-xl border-2 flex items-center justify-center text-2xl font-bold shadow-inner transition-all ${
                      errorShake
                        ? 'bg-[#fde2dc] border-[#c23b1e] text-[#9e230b]'
                        : unlockedAnim
                        ? 'bg-[#dfeed8] border-[#3e6b48] text-[#234d2c]'
                        : val
                        ? 'bg-[#fffdf7] border-[#b6822b] text-[#2c2117] scale-105'
                        : 'bg-[#e3d2b0]/75 border-[#8c6d46] text-[#8c6d46]'
                    }`}
                  >
                    {val ? val : '•'}
                  </div>
                );
              })}
            </div>

            {/* Tactile Brass Keypad */}
            <div className="mt-5 grid grid-cols-3 gap-2.5 max-w-[252px] mx-auto">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => handleDigit(n)}
                  className="h-11 rounded-xl bg-[#faf5e8] hover:bg-[#fffdf9] active:scale-95 border-2 border-[#8c6d46] shadow-[0_2px_0_#6b4c2b] text-lg font-bold text-[#2c2117] cursor-pointer transition-all"
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                title="查看密令提示"
                className="h-11 rounded-xl bg-[#efe3c6] hover:bg-[#f6ecd4] active:scale-95 border-2 border-[#8c6d46] shadow-[0_2px_0_#6b4c2b] flex items-center justify-center text-[#6b4c2b] cursor-pointer"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => handleDigit('0')}
                className="h-11 rounded-xl bg-[#faf5e8] hover:bg-[#fffdf9] active:scale-95 border-2 border-[#8c6d46] shadow-[0_2px_0_#6b4c2b] text-lg font-bold text-[#2c2117] cursor-pointer transition-all"
              >
                0
              </button>
              <button
                type="button"
                onClick={() => setDigits((prev) => prev.slice(0, -1))}
                title="退格"
                className="h-11 rounded-xl bg-[#efe3c6] hover:bg-[#f6ecd4] active:scale-95 border-2 border-[#8c6d46] shadow-[0_2px_0_#6b4c2b] flex items-center justify-center text-[#6b4c2b] cursor-pointer"
              >
                <Delete className="w-5 h-5" />
              </button>
            </div>

            {showHint && (
              <p className="mt-3 text-xs text-[#8f381d] bg-[#fff5de] border border-[#d6b272] rounded-lg px-3 py-1.5">
                {TRIP_CONFIG.passcodeHint}
              </p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
