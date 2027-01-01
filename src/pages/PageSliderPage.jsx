import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MoveHorizontal } from 'lucide-react';
import { Footer } from '../components/layout/Footer.jsx';
import { HomePage } from './HomePage.jsx';
import { AboutPage } from './AboutPage.jsx';
import { ServicesPage } from './ServicesPage.jsx';
import { PlansPage } from './PlansPage.jsx';
import { TrainersPage } from './TrainersPage.jsx';
import { GalleryPage } from './GalleryPage.jsx';
import { ContactPage } from './ContactPage.jsx';

const SLIDES = [
  { id: 'home', label: 'Home', Component: HomePage },
  { id: 'about', label: 'About', Component: AboutPage },
  { id: 'services', label: 'Programs', Component: ServicesPage },
  { id: 'plans', label: 'Plans', Component: PlansPage },
  { id: 'trainers', label: 'Trainers', Component: TrainersPage },
  { id: 'gallery', label: 'Gallery', Component: GalleryPage },
  { id: 'contact', label: 'Contact', Component: ContactPage },
];

const TRANSITION_MS = 460;
const SWIPE_THRESHOLD_PX = 60;
const SWIPE_MIN_FLICK_PX = 30;
const SWIPE_VELOCITY_THRESHOLD = 0.35;
const WHEEL_THRESHOLD_PX = 45;
const WHEEL_COOLDOWN_MS = 650;

function isInsideScrollableX(el, boundary) {
  let node = el;
  while (node && node !== boundary) {
    if (node instanceof HTMLElement && node.scrollWidth > node.clientWidth + 1) {
      const overflowX = window.getComputedStyle(node).overflowX;
      if (overflowX === 'auto' || overflowX === 'scroll') return true;
    }
    node = node.parentElement;
  }
  return false;
}

export function PageSliderPage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(null);
  const [direction, setDirection] = useState('next');
  const [dragOffset, setDragOffset] = useState(0);
  const [mountedIndices, setMountedIndices] = useState(() => new Set([0]));
  const exitTimerRef = useRef(null);
  const activeIndexRef = useRef(0);
  const lastWheelTimeRef = useRef(0);
  const suppressClickRef = useRef(false);
  const swipeRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    startTime: 0,
    dx: 0,
    locked: null,
  });

  activeIndexRef.current = activeIndex;

  const ensureMounted = useCallback((indices) => {
    setMountedIndices((prev) => {
      let changed = false;
      const next = new Set(prev);
      for (const idx of indices) {
        if (!next.has(idx)) {
          next.add(idx);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, []);

  const goToSlide = useCallback(
    (targetIndex, dir = 'next', scrollTop = true) => {
      const current = activeIndexRef.current;
      if (targetIndex === current) return;
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      setPrevIndex(current);
      setDirection(dir);
      setActiveIndex(targetIndex);
      activeIndexRef.current = targetIndex;
      exitTimerRef.current = setTimeout(() => {
        setPrevIndex(null);
      }, TRANSITION_MS);
      ensureMounted([targetIndex]);
      if (scrollTop) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [ensureMounted]
  );

  // Preload adjacent slides so swiping left or right feels instant
  useEffect(() => {
    const nextIdx = (activeIndex + 1) % SLIDES.length;
    const prevIdx = (activeIndex - 1 + SLIDES.length) % SLIDES.length;
    if (mountedIndices.has(nextIdx) && mountedIndices.has(prevIdx)) return;
    const timer = setTimeout(() => ensureMounted([nextIdx, prevIdx]), 250);
    return () => clearTimeout(timer);
  }, [activeIndex, mountedIndices, ensureMounted]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    };
  }, []);

  // Keyboard arrow navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const target = e.target;
      if (
        target instanceof Element &&
        target.closest('input, textarea, select, [contenteditable="true"], [role="dialog"], [aria-modal="true"]')
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        const nextIdx = (activeIndexRef.current + 1) % SLIDES.length;
        goToSlide(nextIdx, 'next', true);
      } else {
        const prevIdx = (activeIndexRef.current - 1 + SLIDES.length) % SLIDES.length;
        goToSlide(prevIdx, 'prev', true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goToSlide]);

  const handlePointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const target = e.target;
    if (!(target instanceof Element)) return;
    if (
      target.closest('input, textarea, select, option, [role="dialog"], [aria-modal="true"], [data-no-swipe]')
    ) {
      return;
    }
    if (e.pointerType === 'mouse' && target.closest('button, a, [role="button"]')) {
      return;
    }
    if (isInsideScrollableX(target, e.currentTarget)) return;

    swipeRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTime: performance.now(),
      dx: 0,
      locked: null,
    };
  };

  const handlePointerMove = (e) => {
    const s = swipeRef.current;
    if (!s.active || e.pointerId !== s.pointerId) return;

    const dx = e.clientX - s.startX;
    const dy = e.clientY - s.startY;

    if (!s.locked) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.15) {
        s.locked = 'x';
        suppressClickRef.current = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore browsers/elements that disallow capture
        }
      } else {
        s.locked = 'y';
        s.active = false;
        return;
      }
    }

    if (s.locked === 'x') {
      s.dx = dx;
      setDragOffset(dx * 0.65);
    }
  };

  const finishSwipe = (e, cancelled = false) => {
    const s = swipeRef.current;
    if (!s.active || (e.pointerId !== undefined && e.pointerId !== s.pointerId)) return;

    const { dx, locked, startTime } = s;
    s.active = false;
    s.pointerId = null;
    s.locked = null;
    s.dx = 0;

    setDragOffset(0);

    if (locked === 'x') {
      setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);

      if (!cancelled) {
        const dt = Math.max(1, performance.now() - startTime);
        const velocity = Math.abs(dx) / dt;
        const shouldSlide =
          Math.abs(dx) >= SWIPE_THRESHOLD_PX ||
          (Math.abs(dx) >= SWIPE_MIN_FLICK_PX && velocity >= SWIPE_VELOCITY_THRESHOLD);

        if (shouldSlide) {
          if (dx < 0) {
            const target = (activeIndexRef.current + 1) % SLIDES.length;
            goToSlide(target, 'next', true);
          } else {
            const target = (activeIndexRef.current - 1 + SLIDES.length) % SLIDES.length;
            goToSlide(target, 'prev', true);
          }
        }
      }
    }
  };

  const handleClickCapture = (e) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClickRef.current = false;
    }
  };

  const handleWheel = (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;
    if (
      target.closest('input, textarea, select, [role="dialog"], [aria-modal="true"], [data-no-swipe]')
    ) {
      return;
    }
    if (isInsideScrollableX(target, e.currentTarget)) return;

    if (
      Math.abs(e.deltaX) < WHEEL_THRESHOLD_PX ||
      Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.4
    ) {
      return;
    }

    const now = performance.now();
    if (now - lastWheelTimeRef.current < WHEEL_COOLDOWN_MS) return;
    lastWheelTimeRef.current = now;

    if (e.deltaX > 0) {
      const targetIdx = (activeIndexRef.current + 1) % SLIDES.length;
      goToSlide(targetIdx, 'next', true);
    } else {
      const targetIdx = (activeIndexRef.current - 1 + SLIDES.length) % SLIDES.length;
      goToSlide(targetIdx, 'prev', true);
    }
  };

  const handlePrev = () => {
    const target = (activeIndex - 1 + SLIDES.length) % SLIDES.length;
    goToSlide(target, 'prev', true);
  };

  const handleNext = () => {
    const target = (activeIndex + 1) % SLIDES.length;
    goToSlide(target, 'next', true);
  };

  const handleDotClick = (idx) => {
    if (idx === activeIndex) return;
    goToSlide(idx, idx > activeIndex ? 'next' : 'prev', true);
  };

  const activeSlide = SLIDES[activeIndex];
  const isDragging = dragOffset !== 0;

  return (
    <div
      className={`relative w-full touch-pan-y overflow-x-clip bg-[#000000] ${
        isDragging ? 'cursor-grabbing select-none' : ''
      }`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishSwipe(e, false)}
      onPointerCancel={(e) => finishSwipe(e, true)}
      onClickCapture={handleClickCapture}
      onDragStart={(e) => {
        if (swipeRef.current.active) e.preventDefault();
      }}
      onWheel={handleWheel}
    >
      {SLIDES.map((slide, idx) => {
        if (!mountedIndices.has(idx)) return null;

        const isActive = idx === activeIndex;
        const isExiting = idx === prevIndex;
        const PageComponent = slide.Component;

        let slideClass = 'hidden';
        if (isActive) {
          const enterAnim =
            !isDragging && prevIndex !== null
              ? direction === 'next'
                ? 'animate-slide-in-right'
                : 'animate-slide-in-left'
              : '';
          slideClass = `relative z-10 flex min-h-screen w-full flex-col bg-[#000000] ${enterAnim}`;
        } else if (isExiting) {
          const exitAnim =
            direction === 'next' ? 'animate-slide-out-left' : 'animate-slide-out-right';
          slideClass = `pointer-events-none absolute inset-x-0 top-0 z-0 flex min-h-screen w-full flex-col bg-[#000000] ${exitAnim}`;
        }

        const dragStyle =
          isActive && isDragging
            ? { transform: `translate3d(${dragOffset}px, 0, 0)`, transition: 'none' }
            : undefined;

        return (
          <div
            key={slide.id}
            data-slide={slide.id}
            aria-hidden={!isActive}
            className={slideClass}
            style={dragStyle}
          >
            <div className="flex-1">
              <PageComponent />
            </div>
            <Footer />
          </div>
        );
      })}

      {/* Floating Swipe Controls */}
      <div
        data-no-swipe
        className="no-print fixed bottom-3 left-1/2 z-40 max-w-[calc(100vw-1rem)] -translate-x-1/2 sm:bottom-4"
      >
        <div className="arena-glass relative overflow-hidden rounded-full border border-white/12 px-2.5 py-1.5 shadow-[0_14px_40px_-10px_rgba(0,0,0,0.9)] sm:px-3 sm:py-2">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous page slide"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#D4D4D8] transition hover:bg-white/10 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="hidden items-center gap-1.5 sm:flex">
              {SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => handleDotClick(idx)}
                  aria-label={`Go to ${slide.label} slide`}
                  title={slide.label}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === activeIndex
                      ? 'w-6 bg-[#E50914]'
                      : 'w-2 bg-white/25 hover:bg-white/50'
                  }`}
                />
              ))}
            </div>

            <span className="min-w-[78px] text-center text-[10px] font-bold uppercase tracking-[0.14em] text-[#FFFFFF]">
              {activeIndex + 1}/{SLIDES.length} · {activeSlide.label}
            </span>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next page slide"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#D4D4D8] transition hover:bg-white/10 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <span
              className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/[0.05] px-2 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#A1A1AA]"
              title="Swipe left or right to change pages"
            >
              <MoveHorizontal className="h-3 w-3 text-[#FF5C64]" />
              <span className="hidden sm:inline">Swipe</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
