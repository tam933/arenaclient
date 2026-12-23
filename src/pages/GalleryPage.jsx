import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Expand, RefreshCw, X } from 'lucide-react';
import { api, API_UNAVAILABLE_MESSAGE } from '../api/client.js';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { LoadingState } from '../components/ui/LoadingState.jsx';
import { SafeImage } from '../components/ui/SafeImage.jsx';
import { SectionHeader } from '../components/ui/SectionHeader.jsx';

export function GalleryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [category, setCategory] = useState('All');
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const loadGallery = () => {
    setLoading(true);
    setError(false);
    api
      .get('/gallery')
      .then((res) => {
        const list = res.data?.data || [];
        setItems(list);
        const requestedPhoto = searchParams.get('photo');
        if (requestedPhoto) {
          const foundIdx = list.findIndex((i) => i.id === requestedPhoto);
          if (foundIdx !== -1) setLightboxIdx(foundIdx);
        }
      })
      .catch(() => {
        setItems([]);
        setError(true);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadGallery();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const closeLightbox = () => {
    setLightboxIdx(null);
    if (searchParams.has('photo')) {
      const next = new URLSearchParams(searchParams);
      next.delete('photo');
      setSearchParams(next, { replace: true });
    }
  };

  const categories = useMemo(() => ['All', ...new Set(items.map((i) => i.category))], [items]);
  const filtered = useMemo(
    () => (category === 'All' ? items : items.filter((i) => i.category === category)),
    [items, category]
  );

  useEffect(() => {
    if (lightboxIdx === null || filtered.length === 0) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i + 1) % filtered.length);
      if (e.key === 'ArrowLeft') setLightboxIdx((i) => (i - 1 + filtered.length) % filtered.length);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxIdx, filtered.length]);

  const activeItem = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <div className="bg-[#06070A] pb-24 pt-24">
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <SectionHeader
          as="h1"
          eyebrow="Arena Gallery"
          title="Inside The Sweat & Steel"
          subtitle="Snapshots from the strength floor, group conditioning rounds, quarterly lift-offs, and our recovery studio."
        />
        <div className="mt-10 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setLightboxIdx(null);
              }}
              className={`rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-wider transition ${
                category === cat
                  ? 'bg-[#FF5420] text-white shadow-lg shadow-[#FF5420]/25'
                  : 'border border-white/[0.08] bg-[#10131A] text-[#B4BCC8] hover:border-white/25 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="mt-10">
          {loading ? (
            <LoadingState label="Loading gallery..." />
          ) : error ? (
            <EmptyState
              title="Could not load gallery photos"
              description={API_UNAVAILABLE_MESSAGE}
              action={
                <button type="button" onClick={loadGallery} className="btn-primary px-5 py-2.5 text-xs">
                  <RefreshCw className="h-4 w-4" /> Retry
                </button>
              }
            />
          ) : filtered.length === 0 ? (
            <EmptyState title="No gallery photos yet" description="Check back soon for new shots." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="arena-card group relative aspect-[4/3] overflow-hidden rounded-2xl text-left focus:outline-none focus:ring-2 focus:ring-[#FF5420]"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.title}
                    loading={idx < 3 ? 'eager' : 'lazy'}
                    fetchPriority={idx === 0 ? 'high' : undefined}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent opacity-80 transition group-hover:opacity-100" />
                  <div className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                    <Expand className="h-4 w-4" />
                  </div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF8252]">
                      {item.category}
                    </span>
                    <h3 className="font-display text-xl font-bold uppercase text-white">{item.title}</h3>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-md"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close lightbox"
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#FF5420]"
          >
            <X className="h-5 w-5" />
          </button>
          {filtered.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((i) => (i - 1 + filtered.length) % filtered.length);
                }}
                className="absolute left-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#FF5420] sm:left-8"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((i) => (i + 1) % filtered.length);
                }}
                className="absolute right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#FF5420] sm:right-8"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
          <div className="max-w-4xl space-y-4 text-center" onClick={(e) => e.stopPropagation()}>
            <SafeImage
              src={activeItem.image}
              alt={activeItem.title}
              className="mx-auto max-h-[74vh] w-auto rounded-2xl border border-white/12 object-contain shadow-2xl"
            />
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF8252]">
                {activeItem.category} · {lightboxIdx + 1} / {filtered.length}
              </span>
              <h3 className="mt-1 font-display text-2xl font-bold uppercase text-white">
                {activeItem.title}
              </h3>
              {activeItem.caption && (
                <p className="mx-auto mt-1 max-w-xl text-sm text-[#848E9E]">{activeItem.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
