import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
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

const SLIDE_INTERVAL_MS = 2000;
const TRANSITION_MS = 460;

export function PageSliderPage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(null);
  const [direction, setDirection] = useState('next');
  const [isPlaying, setIsPlaying] = useState(true);
  const [tick, setTick] = useState(0);
  const [mountedIndices, setMountedIndices] = useState(() => new Set([0]));
  const exitTimerRef = useRef(null);
  const activeIndexRef = useRef(0);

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
    (targetIndex, dir = 'next', scrollTop = false) => {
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
      setTick((t) => t + 1);
      if (scrollTop) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [ensureMounted]
  );

  // Preload upcoming slide shortly after active slide renders so it slides in ready without refetching on loops
  useEffect(() => {
    const nextIdx = (activeIndex + 1) % SLIDES.length;
    if (mountedIndices.has(nextIdx)) return;
    const timer = setTimeout(() => ensureMounted([nextIdx]), 250);
    return () => clearTimeout(timer);
  }, [activeIndex, mountedIndices, ensureMounted]);

  // Auto-slide every 2 seconds
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      const nextIdx = (activeIndex + 1) % SLIDES.length;
      goToSlide(nextIdx, 'next', false);
    }, SLIDE_INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [isPlaying, activeIndex, tick, goToSlide]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    };
  }, []);

  const handlePageInteraction = useCallback((e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;
    if (target.closest('button, a, input, select, textarea, [role="button"]')) {
      setIsPlaying(false);
    }
  }, []);

  const handlePrev = () => {
    setIsPlaying(false);
    const target = (activeIndex - 1 + SLIDES.length) % SLIDES.length;
    goToSlide(target, 'prev', true);
  };

  const handleNext = () => {
    setIsPlaying(false);
    const target = (activeIndex + 1) % SLIDES.length;
    goToSlide(target, 'next', true);
  };

  const handleDotClick = (idx) => {
    setIsPlaying(false);
    if (idx === activeIndex) return;
    goToSlide(idx, idx > activeIndex ? 'next' : 'prev', true);
  };

  const activeSlide = SLIDES[activeIndex];

  return (
    <div className="relative w-full overflow-x-clip bg-[#000000]">
      {SLIDES.map((slide, idx) => {
        if (!mountedIndices.has(idx)) return null;

        const isActive = idx === activeIndex;
        const isExiting = idx === prevIndex;
        const PageComponent = slide.Component;

        let slideClass = 'hidden';
        if (isActive) {
          const enterAnim =
            prevIndex !== null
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

        return (
          <div
            key={slide.id}
            data-slide={slide.id}
            aria-hidden={!isActive}
            onClickCapture={isActive ? handlePageInteraction : undefined}
            onFocusCapture={isActive ? handlePageInteraction : undefined}
            className={slideClass}
          >
            <div className="flex-1">
              <PageComponent />
            </div>
            <Footer />
          </div>
        );
      })}

      {/* Floating Slide Controls */}
      <div className="no-print fixed bottom-3 left-1/2 z-40 max-w-[calc(100vw-1rem)] -translate-x-1/2 sm:bottom-4">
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

            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? 'Pause auto-slide' : 'Resume auto-slide'}
              title={isPlaying ? 'Pause auto-slide' : 'Resume auto-slide'}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E50914]/40 bg-[#E50914]/15 text-[#FF5C64] transition hover:bg-[#E50914] hover:text-white"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
          </div>

          {/* 2-second auto-slide progress bar */}
          {isPlaying && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/10">
              <div
                key={`${activeIndex}-${tick}`}
                className="animate-slide-progress h-full bg-gradient-to-r from-[#FF3B45] to-[#E50914]"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
