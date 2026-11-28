import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Check, Send, Settings, Terminal } from 'lucide-react';

export type TourStep = 1 | 2 | 3 | null;

interface OnboardingTourProps {
  step: TourStep;
  onNext: () => void;
  onFinish: () => void;
}

interface BoxRect {
  left: number;
  top: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
}

export function playTourSound(type: 'tap' | 'next' | 'finish') {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;

    const playTone = (
      freqStart: number,
      freqEnd: number,
      startOffset: number,
      duration: number,
      gainPeak: number
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqStart, now + startOffset);
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + startOffset + duration);

      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.linearRampToValueAtTime(gainPeak, now + startOffset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (type === 'tap') {
      playTone(460, 680, 0, 0.09, 0.14);
    } else if (type === 'next') {
      playTone(523.25, 659.25, 0, 0.1, 0.16);
      playTone(659.25, 880, 0.08, 0.14, 0.16);
    } else {
      playTone(523.25, 523.25, 0, 0.09, 0.14);
      playTone(659.25, 659.25, 0.07, 0.1, 0.15);
      playTone(783.99, 1046.5, 0.14, 0.22, 0.17);
    }

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 600);
  } catch {
    // Ignore audio context restrictions if unavailable
  }
}

const STEP_COPY: Record<
  Exclude<TourStep, null>,
  { title: string; description: string; buttonLabel: string; icon: 'gear' | 'console' | 'send' }
> = {
  1: {
    title: 'Open Your Admin Panel',
    description: 'Click this to open your admin panel.',
    buttonLabel: 'Next',
    icon: 'gear',
  },
  2: {
    title: 'You can find it here',
    description: 'You can click this to open the Admin Console',
    buttonLabel: 'Next',
    icon: 'console',
  },
  3: {
    title: 'Click this to send robux',
    description: 'click this to get started and be ready to send your first amount.',
    buttonLabel: 'Finish',
    icon: 'send',
  },
};

export function OnboardingTour({ step, onNext, onFinish }: OnboardingTourProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [targetRect, setTargetRect] = useState<BoxRect | null>(null);
  const [cardRect, setCardRect] = useState<BoxRect | null>(null);

  const measurePositions = useCallback(() => {
    if (!step) return;
    const selector =
      step === 1
        ? '[data-tour="gear-button"]'
        : step === 2
          ? '[data-tour="admin-panel-button"]'
          : '[data-tour="send-robux-button"]';
    const targetEl = document.querySelector(selector);

    if (targetEl) {
      const r = targetEl.getBoundingClientRect();
      setTargetRect({
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
        right: r.right,
        bottom: r.bottom,
      });
    } else {
      setTargetRect(null);
    }

    if (cardRef.current) {
      const c = cardRef.current.getBoundingClientRect();
      setCardRect({
        left: c.left,
        top: c.top,
        width: c.width,
        height: c.height,
        right: c.right,
        bottom: c.bottom,
      });
    }
  }, [step]);

  useLayoutEffect(() => {
    if (!step) return;
    measurePositions();
    const raf = requestAnimationFrame(measurePositions);
    const timer = window.setTimeout(measurePositions, 45);

    window.addEventListener('resize', measurePositions);
    window.addEventListener('scroll', measurePositions, true);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener('resize', measurePositions);
      window.removeEventListener('scroll', measurePositions, true);
    };
  }, [step, measurePositions]);

  useEffect(() => {
    if (!step) return;
    const id = window.setTimeout(measurePositions, 120);
    return () => window.clearTimeout(id);
  }, [step, measurePositions]);

  if (!step) return null;

  const content = STEP_COPY[step];

  const circleRx =
    targetRect === null
      ? 24
      : step === 1
        ? Math.max(targetRect.width, targetRect.height) / 2 + 10
        : step === 3
          ? Math.max(targetRect.width, targetRect.height) / 2 + 9
          : targetRect.width / 2 + 14;

  const circleRy =
    targetRect === null
      ? 24
      : step === 1
        ? Math.max(targetRect.width, targetRect.height) / 2 + 10
        : step === 3
          ? Math.max(targetRect.width, targetRect.height) / 2 + 9
          : targetRect.height / 2 + 7;

  const targetCx = targetRect ? targetRect.left + targetRect.width / 2 : 0;
  const targetCy = targetRect ? targetRect.top + targetRect.height / 2 : 0;

  let arrowStart = { x: 0, y: 0 };
  let arrowEnd = { x: 0, y: 0 };
  let arrowCtrl = { x: 0, y: 0 };
  let hasArrow = false;

  if (targetRect && cardRect) {
    hasArrow = true;
    const sx = cardRect.right - 26;
    const sy = cardRect.top + 8;

    const angle = Math.atan2(targetCy - sy, targetCx - sx);
    const padX = circleRx + 10;
    const padY = circleRy + 10;

    const ex = targetCx - Math.cos(angle) * padX;
    const ey = targetCy - Math.sin(angle) * padY;

    arrowStart = { x: sx, y: sy };
    arrowEnd = { x: ex, y: ey };
    arrowCtrl = {
      x: sx + (ex - sx) * 0.42,
      y: sy - Math.max(46, Math.abs(sy - ey) * 0.36),
    };
  }

  const handleCardSurfaceClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (!target.closest('button')) {
      playTourSound('tap');
    }
  };

  const renderStepIcon = () => {
    const cls = 'w-[20px] h-[20px] text-[#789BFF]';
    if (content.icon === 'gear') return <Settings className={cls} strokeWidth={2} />;
    if (content.icon === 'console') return <Terminal className={cls} strokeWidth={2} />;
    return <Send className={cls} strokeWidth={2} />;
  };

  return (
    <>
      {/* Atmospheric dark backdrop behind highlighted targets */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        aria-hidden="true"
        onClick={() => playTourSound('tap')}
        className="fixed inset-0 bg-[#03050B]/45 backdrop-blur-[1.5px] z-[45]"
      />

      {/* Holographic Dual-Ring Blue Spotlight Circle around Target */}
      {targetRect && (
        <motion.div
          key={`ring-${step}`}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 360, damping: 26 }}
          aria-hidden="true"
          style={{
            left: targetCx - circleRx,
            top: targetCy - circleRy,
            width: circleRx * 2,
            height: circleRy * 2,
          }}
          className="fixed z-[62] pointer-events-none"
        >
          {/* Expanding pulse wave */}
          <span className="absolute inset-[-8px] rounded-full border border-[#4D77FF]/55 animate-ping" />
          {/* Rotating dashed orbital reticle */}
          <span
            className="absolute inset-[-5px] rounded-full border border-dashed border-[#85A6FF]/75 animate-spin"
            style={{ animationDuration: '9s' }}
          />
          {/* Core glowing blue ring */}
          <span className="absolute inset-0 rounded-full border-[3px] border-[#3B68FF] shadow-[0_0_28px_rgba(59,104,255,0.95),0_0_10px_rgba(120,162,255,0.8),inset_0_0_16px_rgba(59,104,255,0.45)]" />
        </motion.div>
      )}

      {/* Dual-Layer Glowing Energy Beam Arrow pointing toward the Blue Circle */}
      {hasArrow && (
        <svg
          aria-hidden="true"
          className="fixed inset-0 w-screen h-screen pointer-events-none z-[61]"
        >
          <defs>
            <linearGradient id="beamGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#335FFF" />
              <stop offset="55%" stopColor="#608AFF" />
              <stop offset="100%" stopColor="#A6C0FF" />
            </linearGradient>
            <filter id="beamBloom" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <marker
              id="cyberArrowHead"
              markerWidth="14"
              markerHeight="14"
              refX="10"
              refY="7"
              orient="auto"
            >
              <path d="M 1 2 L 11.5 7 L 1 12 L 4 7 Z" fill="#9BB8FF" />
            </marker>
          </defs>

          {/* Outer soft glow beam */}
          <path
            d={`M ${arrowStart.x} ${arrowStart.y} Q ${arrowCtrl.x} ${arrowCtrl.y} ${arrowEnd.x} ${arrowEnd.y}`}
            fill="none"
            stroke="#335FFF"
            strokeOpacity="0.45"
            strokeWidth="7"
            strokeLinecap="round"
            filter="url(#beamBloom)"
          />

          {/* Crisp animated energy dash core */}
          <motion.path
            key={`arrow-${step}`}
            d={`M ${arrowStart.x} ${arrowStart.y} Q ${arrowCtrl.x} ${arrowCtrl.y} ${arrowEnd.x} ${arrowEnd.y}`}
            fill="none"
            stroke="url(#beamGrad)"
            strokeWidth="2.75"
            strokeLinecap="round"
            strokeDasharray="8 6"
            markerEnd="url(#cyberArrowHead)"
            initial={{ strokeDashoffset: 0, opacity: 0.4 }}
            animate={{ strokeDashoffset: -56, opacity: 1 }}
            transition={{
              strokeDashoffset: { repeat: Infinity, duration: 1.6, ease: 'linear' },
              opacity: { duration: 0.25 },
            }}
          />

          {/* Glowing origin node anchored on card */}
          <circle
            cx={arrowStart.x}
            cy={arrowStart.y}
            r="4.5"
            fill="#8FB0FF"
            filter="url(#beamBloom)"
          />
        </svg>
      )}

      {/* Centered Obsidian & Electric-Blue Glow Card */}
      <div className="fixed inset-0 z-[63] flex items-center justify-center pointer-events-none px-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            ref={cardRef}
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -8 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            onClick={handleCardSurfaceClick}
            role="dialog"
            aria-modal="true"
            aria-label={content.title}
            className="pointer-events-auto relative w-[372px] max-w-full cursor-pointer select-none group"
          >
            {/* Outer ambient blue aura */}
            <div
              aria-hidden="true"
              className="absolute -inset-[2px] rounded-[20px] bg-gradient-to-br from-[#5B86FF] via-[#2B54F5] to-[#112A8F] opacity-80 blur-[14px] group-hover:opacity-100 transition-opacity"
            />

            {/* Sharp electric border shell */}
            <div className="relative rounded-[18px] p-[1.5px] bg-gradient-to-b from-[#6B93FF] via-[#335FFF] to-[#1D3BB8] shadow-[0_24px_60px_rgba(0,0,0,0.7)]">
              {/* Deep Obsidian Interior */}
              <div className="relative rounded-[16.5px] bg-[#06080F] px-6 pt-5 pb-6 overflow-hidden">
                {/* Subtle top cobalt radial spotlight inside card */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-[260px] h-[120px] bg-[#335FFF]/25 blur-2xl rounded-full"
                />

                {/* Top row: Icon socket + segmented 3-step bar */}
                <div className="relative flex items-center justify-between mb-4">
                  <div className="w-[40px] h-[40px] rounded-[11px] bg-[#0C1429] border border-[#3B66FF]/55 shadow-[0_0_18px_rgba(51,95,255,0.45),inset_0_1px_0_rgba(255,255,255,0.12)] flex items-center justify-center">
                    {renderStepIcon()}
                  </div>

                  {/* Clean segmented step bar */}
                  <div className="flex items-center gap-1.5" aria-label={`Step ${step} of 3`}>
                    {[1, 2, 3].map((idx) => (
                      <span
                        key={idx}
                        className={`h-[4px] rounded-full transition-all duration-300 ${
                          idx === step
                            ? 'w-7 bg-[#4D77FF] shadow-[0_0_10px_rgba(77,119,255,0.9)]'
                            : idx < step
                              ? 'w-3.5 bg-[#335FFF]/70'
                              : 'w-3.5 bg-white/15'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Title & Description */}
                <h2 className="relative text-[21px] font-extrabold tracking-[-0.02em] text-white leading-snug">
                  {content.title}
                </h2>
                <p className="relative mt-2 text-[14px] leading-[1.55] text-[#A9B8DA]">
                  {content.description}
                </p>

                {/* Luminous Action Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (step < 3) {
                      playTourSound('next');
                      onNext();
                    } else {
                      playTourSound('finish');
                      onFinish();
                    }
                  }}
                  className="relative mt-6 w-full h-[44px] rounded-[11px] bg-gradient-to-r from-[#456FFF] via-[#335FFF] to-[#274DE0] hover:from-[#577FFF] hover:to-[#355CFF] active:scale-[0.985] text-white text-[14.5px] font-bold tracking-[0.01em] shadow-[0_0_24px_rgba(51,95,255,0.65),inset_0_1px_0_rgba(255,255,255,0.3)] transition-all cursor-pointer flex items-center justify-center gap-2 overflow-hidden"
                >
                  <span>{content.buttonLabel}</span>
                  {step < 3 ? (
                    <ArrowRight className="w-4 h-4" strokeWidth={2.4} />
                  ) : (
                    <Check className="w-4 h-4" strokeWidth={2.6} />
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
}
