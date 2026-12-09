import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Lock, Play, Volume2, VolumeX } from 'lucide-react';
import { HERO_VIDEO } from '../data/courseData';
import { Language } from '../data/translations';

interface HeroVideoPlayerProps {
  language: Language;
  isUnlocked?: boolean;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export const HeroVideoPlayer: React.FC<HeroVideoPlayerProps> = memo(
  ({ language, isUnlocked = true }) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const audioCtxRef = useRef<AudioContext | null>(null);
    const toggleBtnRef = useRef<HTMLButtonElement | null>(null);
    const soundBoxRef = useRef<HTMLButtonElement | null>(null);
    const hasInteractedRef = useRef(false);
    const isInViewportRef = useRef(true);

    const [isMuted, setIsMuted] = useState(true);
    const [useCanvasVisual, setUseCanvasVisual] = useState(!HERO_VIDEO.mp4Src);

    const ensureAudioContextRunning = useCallback(() => {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;

        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx && ctx.state === 'suspended') {
          const resumePromise = ctx.resume();
          if (resumePromise && typeof resumePromise.catch === 'function') {
            resumePromise.catch(() => undefined);
          }
        }
      } catch {
        // Ignore blocked AudioContext initialization errors
      }
    }, []);

    const safePlayVideo = useCallback(() => {
      if (!isUnlocked) return;
      const video = videoRef.current;
      if (!video) return;
      try {
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => undefined);
        }
      } catch {
        // Ignore autoplay promise rejections
      }
    }, [isUnlocked]);

    const unlockAudio = useCallback(() => {
      if (!isUnlocked) return;
      setIsMuted(false);
      const video = videoRef.current;
      if (video) {
        try {
          video.muted = false;
        } catch {
          // Ignore muted property assignment issues
        }
        safePlayVideo();
      }
      if (!HERO_VIDEO.mp4Src) {
        ensureAudioContextRunning();
      }
    }, [ensureAudioContextRunning, isUnlocked, safePlayVideo]);

    // Sync muted property and trigger muted autoplay as soon as video unlocks & mounts
    useEffect(() => {
      if (!isUnlocked) return;
      const video = videoRef.current;
      if (!video) return;
      try {
        video.defaultMuted = true;
        video.muted = isMuted;
      } catch {
        // Ignore
      }
      safePlayVideo();
    }, [isMuted, isUnlocked, safePlayVideo]);

    // Pause procedural canvas work when off-screen
    useEffect(() => {
      const el = containerRef.current;
      if (!el || typeof IntersectionObserver === 'undefined') return;

      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            isInViewportRef.current = entry.isIntersecting;
          }
        },
        { threshold: 0.05 },
      );

      observer.observe(el);
      return () => observer.disconnect();
    }, []);

    // Listen for first user interaction ONLY after the video player is unlocked
    useEffect(() => {
      if (!isUnlocked || hasInteractedRef.current) return;

      const cleanup = () => {
        window.removeEventListener('click', handleFirstInteraction, true);
        window.removeEventListener('keydown', handleFirstInteraction, true);
      };

      const handleFirstInteraction = (event: Event) => {
        if (hasInteractedRef.current) {
          cleanup();
          return;
        }

        const target = event.target as Node | null;
        const targetEl = target instanceof Element ? target : null;
        if (targetEl?.closest('[role="dialog"]')) {
          return;
        }

        hasInteractedRef.current = true;
        cleanup();

        if (
          target &&
          ((toggleBtnRef.current && toggleBtnRef.current.contains(target)) ||
            (soundBoxRef.current && soundBoxRef.current.contains(target)))
        ) {
          return;
        }

        unlockAudio();
      };

      window.addEventListener('click', handleFirstInteraction, true);
      window.addEventListener('keydown', handleFirstInteraction, true);

      return cleanup;
    }, [isUnlocked, unlockAudio]);

    // Fallback canvas stream only when unlocked AND mp4Src is empty
    useEffect(() => {
      if (!isUnlocked) return;
      if (HERO_VIDEO.mp4Src) {
        setUseCanvasVisual(false);
        safePlayVideo();
        return;
      }

      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const width = 640;
      const height = 360;
      canvas.width = width;
      canvas.height = height;

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = HERO_VIDEO.posterSrc;

      let animId = 0;
      const startTime = performance.now();
      let streamAttached = false;
      let lastDrawTime = 0;

      const drawFrame = (now: number) => {
        animId = requestAnimationFrame(drawFrame);

        if ((!isInViewportRef.current || document.hidden) && streamAttached) {
          return;
        }
        if (now - lastDrawTime < 40 && streamAttached) {
          return;
        }
        lastDrawTime = now;

        const elapsed = (now - startTime) / 1000;
        const cycle = elapsed % 8;
        const progress = cycle / 8;

        ctx.fillStyle = '#52525B';
        ctx.fillRect(0, 0, width, height);

        if (img.complete && img.naturalWidth > 0) {
          const zoom = 1.04 + Math.sin(progress * Math.PI * 2) * 0.04;
          const panX = Math.cos(progress * Math.PI * 2) * 10;
          const panY = Math.sin(progress * Math.PI * 4) * 5;

          const scale =
            Math.max(width / img.naturalWidth, height / img.naturalHeight) * zoom;
          const drawW = img.naturalWidth * scale;
          const drawH = img.naturalHeight * scale;
          const dx = (width - drawW) / 2 + panX;
          const dy = (height - drawH) / 2 + panY;

          ctx.drawImage(img, dx, dy, drawW, drawH);
        } else {
          const grad = ctx.createLinearGradient(0, 0, width, height);
          grad.addColorStop(0, '#71717A');
          grad.addColorStop(1, '#3F3F46');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, width, height);
        }

        if (!streamAttached && video && typeof canvas.captureStream === 'function') {
          try {
            const stream = canvas.captureStream(24);
            video.srcObject = stream;
            const playPromise = video.play();
            if (playPromise && typeof playPromise.catch === 'function') {
              playPromise.catch(() => {
                setUseCanvasVisual(true);
              });
            }
            streamAttached = true;
            setUseCanvasVisual(false);
          } catch {
            setUseCanvasVisual(true);
          }
        }
      };

      animId = requestAnimationFrame(drawFrame);
      return () => {
        cancelAnimationFrame(animId);
      };
    }, [isUnlocked, safePlayVideo]);

    useEffect(() => {
      return () => {
        if (audioCtxRef.current) {
          audioCtxRef.current.close().catch(() => undefined);
        }
      };
    }, []);

    const handleToggleMute = useCallback(() => {
      if (!isUnlocked) return;
      hasInteractedRef.current = true;
      setIsMuted((prev) => {
        const nextMuted = !prev;
        const video = videoRef.current;
        if (video) {
          try {
            video.muted = nextMuted;
          } catch {
            // Ignore
          }
          safePlayVideo();
        }
        return nextMuted;
      });
    }, [isUnlocked, safePlayVideo]);

    if (!isUnlocked) {
      return (
        <>
          <div
            ref={containerRef}
            className="relative mt-5 flex aspect-video w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 px-6 text-center shadow-sm select-none"
            role="region"
            aria-label="Course preview locked until entry form submission"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-300 bg-white text-amber-600 shadow-xs">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-3 font-display text-base font-bold text-zinc-800 sm:text-lg">
              16:9 Course Demo Video Locked
            </p>
            <p className="mt-1 max-w-md text-xs text-zinc-500 sm:text-sm">
              Complete the quick entry form to unlock and watch the live viral AI video demo.
            </p>
          </div>

          <div className="mt-5 flex w-full justify-center">
            <div className="inline-flex min-h-[48px] w-full max-w-sm items-center justify-center gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-8 py-3 text-sm font-semibold text-amber-800 sm:w-auto sm:min-w-[300px]">
              <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">Submit Entry Form to Play Video</span>
            </div>
          </div>
        </>
      );
    }

    return (
      <>
        <motion.div
          ref={containerRef}
          initial={{ opacity: 0, scale: 0.985, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 2.0, ease: SMOOTH_EASE }}
          className="relative mt-5 aspect-video w-full overflow-hidden rounded-2xl border border-zinc-300 bg-zinc-100 shadow-lg shadow-zinc-200/70 select-none"
          role="region"
          aria-label={HERO_VIDEO.title[language]}
        >
          {/* Procedural animated backing canvas when mp4Src is empty */}
          <canvas
            ref={canvasRef}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
              useCanvasVisual ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            aria-hidden={!useCanvasVisual}
          />

          {/* Native HTML5 Video Player (mounts and plays only after entry form submission) */}
          <video
            ref={videoRef}
            src={HERO_VIDEO.mp4Src || undefined}
            poster={HERO_VIDEO.posterSrc}
            autoPlay
            loop
            muted={isMuted}
            playsInline
            preload="auto"
            onCanPlay={() => {
              if (videoRef.current?.paused) {
                safePlayVideo();
              }
            }}
            onError={() => setUseCanvasVisual(true)}
            className={`h-full w-full object-cover transition-opacity duration-300 ${
              useCanvasVisual ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          />

          {/* Compact 28px-32px Low-Opacity Glass Sound Toggle Button */}
          <button
            ref={toggleBtnRef}
            type="button"
            onClick={handleToggleMute}
            aria-pressed={!isMuted}
            aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
            className="smooth-control absolute right-2.5 top-2.5 z-10 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/35 bg-zinc-600/30 text-white backdrop-blur-sm hover:scale-105 hover:border-amber-300/60 hover:bg-zinc-600/45 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:h-8 sm:w-8"
          >
            {isMuted ? (
              <VolumeX className="h-3.5 w-3.5 text-yellow-200/95" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-green-200/95" />
            )}
          </button>
        </motion.div>

        {/* Centered Solid-Red Sound Toggle Box Synced with Top-Corner Control */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 2.0, delay: 0.2, ease: SMOOTH_EASE }}
          className="mt-5 flex w-full justify-center"
        >
          <button
            ref={soundBoxRef}
            type="button"
            onClick={handleToggleMute}
            aria-pressed={!isMuted}
            className="cta-glow-red animate-slow-float inline-flex min-h-[48px] w-full max-w-sm items-center justify-center gap-2.5 rounded-xl bg-red-600 px-8 py-3 text-sm font-semibold tracking-[0.015em] text-white hover:bg-red-700 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 sm:w-auto sm:min-w-[300px]"
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4 shrink-0 text-white" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4 shrink-0 text-white" aria-hidden="true" />
            )}
            <span className="whitespace-nowrap">
              {isMuted ? 'Turn On Video Sound' : 'Mute Video Sound'}
            </span>
          </button>
        </motion.div>
      </>
    );
  },
);

HeroVideoPlayer.displayName = 'HeroVideoPlayer';
