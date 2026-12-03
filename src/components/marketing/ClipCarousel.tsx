"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { SAMPLE_CLIPS, clipDuration, type SampleClip } from "@/content/clips";
import { cn } from "@/lib/cn";
import { ChevronLeft, ChevronRight, Close, Play } from "@/components/ui/Icons";

/**
 * Horizontal sample-clip carousel.
 *
 * Behaviour notes:
 *  - Scrolling is native with CSS scroll-snap, so the keyboard, trackpad,
 *    touch and assistive tech all keep working (no scroll-jacking).
 *  - Pointer dragging is an enhancement on top of that. Previous/Next buttons
 *    provide the non-dragging alternative required by WCAG 2.2 SC 2.5.7.
 *  - Video bytes are never fetched until a clip is actually played: the poster
 *    frame is a lazy <Image> and the <video> element is only mounted on first
 *    activation, with preload="none".
 *  - Exactly one clip plays at a time, and a playing clip is paused as soon as
 *    it scrolls out of the visible area.
 */

const DRAG_THRESHOLD = 6;

export function ClipCarousel({
  clips = SAMPLE_CLIPS,
  className,
  /** Set when the carousel sits above the fold, so the first poster (the LCP
   *  candidate) is not lazy-loaded. */
  eagerFirstPoster = false,
}: {
  clips?: SampleClip[];
  className?: string;
  eagerFirstPoster?: boolean;
}) {
  const trackRef = useRef<HTMLUListElement>(null);
  const videoRefs = useRef(new Map<string, HTMLVideoElement>());
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [mounted, setMounted] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<SampleClip | null>(null);
  const [firstVisible, setFirstVisible] = useState(0);
  const [lastVisible, setLastVisible] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const labelId = useId();

  /* ---------------- playback ---------------- */

  const pauseAll = useCallback((except?: string) => {
    videoRefs.current.forEach((video, id) => {
      if (id === except) return;
      if (!video.paused) video.pause();
    });
  }, []);

  const playClip = useCallback(
    (clip: SampleClip) => {
      setMounted((current) =>
        current.includes(clip.id) ? current : [...current, clip.id],
      );
      setActiveId(clip.id);
      pauseAll(clip.id);

      // The element may mount on this same tick; retry on the next frame.
      requestAnimationFrame(() => {
        const video = videoRefs.current.get(clip.id);
        void video?.play().catch(() => {
          /* autoplay rejection is non-fatal — the controls stay available */
        });
      });
    },
    [pauseAll],
  );

  /* ---------------- scroll position + visibility ---------------- */

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setCanPrev(track.scrollLeft > 4);
    setCanNext(
      track.scrollLeft + track.clientWidth < track.scrollWidth - 4,
    );
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    measure();
    track.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      track.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const visible = new Set<number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const index = Number(
            (entry.target as HTMLElement).dataset.index ?? "0",
          );
          const id = (entry.target as HTMLElement).dataset.clipId;

          if (entry.isIntersecting) {
            visible.add(index);
          } else {
            visible.delete(index);
            // Pause anything that scrolls out of the visible area.
            if (id) {
              const video = videoRefs.current.get(id);
              if (video && !video.paused) video.pause();
            }
          }
        }

        if (visible.size > 0) {
          setFirstVisible(Math.min(...visible));
          setLastVisible(Math.max(...visible));
        }
      },
      { root: track, threshold: 0.6 },
    );

    for (const child of Array.from(track.children)) observer.observe(child);
    return () => observer.disconnect();
  }, [clips.length]);

  /* ---------------- prev / next ---------------- */

  const scrollToIndex = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const target = track.children[
      Math.max(0, Math.min(index, track.children.length - 1))
    ] as HTMLElement | undefined;
    if (!target) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({
      left: target.offsetLeft - (track.children[0] as HTMLElement).offsetLeft,
      behavior: reduce ? "auto" : "smooth",
    });
  }, []);

  /* ---------------- pointer dragging ---------------- */

  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: 0 });

  const onPointerDown = (event: React.PointerEvent<HTMLUListElement>) => {
    if (event.pointerType === "touch") return; // native touch scrolling is better
    const track = trackRef.current;
    if (!track) return;
    drag.current = {
      active: true,
      startX: event.clientX,
      startScroll: track.scrollLeft,
      moved: 0,
    };
    track.style.scrollSnapType = "none";
  };

  const onPointerMove = (event: React.PointerEvent<HTMLUListElement>) => {
    const track = trackRef.current;
    if (!drag.current.active || !track) return;
    const dx = event.clientX - drag.current.startX;
    drag.current.moved = Math.abs(dx);
    if (drag.current.moved > DRAG_THRESHOLD) {
      track.setPointerCapture?.(event.pointerId);
      track.scrollLeft = drag.current.startScroll - dx;
    }
  };

  const endDrag = (event: React.PointerEvent<HTMLUListElement>) => {
    const track = trackRef.current;
    if (!track || !drag.current.active) return;
    drag.current.active = false;
    track.releasePointerCapture?.(event.pointerId);
    track.style.scrollSnapType = "";
  };

  /** Suppress the click that follows a real drag. */
  const swallowClick = (event: React.MouseEvent) => {
    if (drag.current.moved > DRAG_THRESHOLD) {
      event.preventDefault();
      event.stopPropagation();
      drag.current.moved = 0;
    }
  };

  /* ---------------- lightbox ---------------- */

  const openLightbox = useCallback(
    (clip: SampleClip) => {
      pauseAll();
      setActiveId(null);
      setLightbox(clip);
    },
    [pauseAll],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (lightbox && !dialog.open) dialog.showModal();
    if (!lightbox && dialog.open) dialog.close();
  }, [lightbox]);

  const status = useMemo(() => {
    if (lastVisible > firstVisible) {
      return `Showing clips ${firstVisible + 1} to ${lastVisible + 1} of ${clips.length}`;
    }
    return `Showing clip ${firstVisible + 1} of ${clips.length}`;
  }, [firstVisible, lastVisible, clips.length]);

  return (
    <div className={cn("relative", className)}>
      {/* controls */}
      <div className="mb-4 flex items-center justify-end gap-2 px-5 sm:px-0">
        <button
          type="button"
          onClick={() => scrollToIndex(firstVisible - 1)}
          disabled={!canPrev}
          className="flex size-10 items-center justify-center rounded-control border border-line bg-white text-ink transition-colors duration-150 hover:bg-surface disabled:opacity-40 disabled:hover:bg-white"
        >
          <span className="sr-only">Previous clips</span>
          <ChevronLeft className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => scrollToIndex(firstVisible + 1)}
          disabled={!canNext}
          className="flex size-10 items-center justify-center rounded-control border border-line bg-white text-ink transition-colors duration-150 hover:bg-surface disabled:opacity-40 disabled:hover:bg-white"
        >
          <span className="sr-only">Next clips</span>
          <ChevronRight className="size-4" />
        </button>
      </div>

      <div
        role="group"
        aria-roledescription="carousel"
        aria-labelledby={labelId}
      >
        <p id={labelId} className="sr-only">
          Sample clips produced with Zybble
        </p>

        <ul
          ref={trackRef}
          tabIndex={0}
          className={cn(
            "no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-smooth",
            // The track is wider than the page. `contain: paint` keeps that
            // width out of the document's scrollable area, so the page itself
            // never reports a horizontal overflow (and full-page captures,
            // 100vw calculations and centring stay honest).
            "[contain:paint]",
            // Edge bleed on mobile communicates that the row scrolls. The
            // matching scroll-padding stops snap-align from eating the gutter.
            "px-5 pb-2 scroll-pl-5 sm:px-0 sm:scroll-pl-0",
          )}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={endDrag}
          onClickCapture={swallowClick}
        >
          {clips.map((clip, index) => {
            const isMounted = mounted.includes(clip.id);
            const isActive = activeId === clip.id;

            return (
              <li
                key={clip.id}
                data-index={index}
                data-clip-id={clip.id}
                className={cn(
                  "shrink-0 snap-start",
                  // ~1.2 cards at 360–430px, 2 at 768px, 3 at 1024px, 4 at 1280px+
                  "w-[min(74vw,268px)] sm:w-[14rem] lg:w-[15.5rem] xl:w-[16.75rem]",
                )}
              >
                <article
                  className="group relative overflow-hidden rounded-photo bg-surface"
                  aria-roledescription="slide"
                  aria-label={`${clip.category}: ${clip.title}`}
                >
                  <div className="relative aspect-[9/16] w-full">
                    <Image
                      src={clip.poster}
                      alt={clip.alt}
                      fill
                      sizes="(max-width: 640px) 74vw, (max-width: 1024px) 224px, 268px"
                      priority={eagerFirstPoster && index === 0}
                      className={cn(
                        "object-cover transition-opacity duration-200",
                        isActive && "opacity-0",
                      )}
                    />

                    {isMounted ? (
                      <video
                        ref={(node) => {
                          if (node) videoRefs.current.set(clip.id, node);
                          else videoRefs.current.delete(clip.id);
                        }}
                        src={clip.src}
                        preload="none"
                        playsInline
                        controls={isActive}
                        onPlay={() => {
                          setActiveId(clip.id);
                          pauseAll(clip.id);
                        }}
                        onPause={() =>
                          setActiveId((current) =>
                            current === clip.id ? null : current,
                          )
                        }
                        onEnded={() => setActiveId(null)}
                        className={cn(
                          "absolute inset-0 size-full bg-ink object-cover transition-opacity duration-200",
                          isActive
                            ? "opacity-100"
                            : "pointer-events-none opacity-0",
                        )}
                      />
                    ) : null}

                    {/* resting state: gradient, labels, play affordance */}
                    <div
                      className={cn(
                        "pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/5 to-ink/15 transition-opacity duration-200",
                        isActive && "opacity-0",
                      )}
                    />

                    {!isActive ? (
                      <>
                        <span className="pointer-events-none absolute left-3 top-3 rounded-pill bg-white/92 px-2.5 py-1 text-xs font-medium text-ink backdrop-blur-sm">
                          {clip.category}
                        </span>
                        <span className="pointer-events-none absolute right-3 top-3 rounded-pill bg-ink/70 px-2 py-1 text-xs font-medium tabular-nums text-white backdrop-blur-sm">
                          {clipDuration(clip.durationSeconds)}
                        </span>

                        <button
                          type="button"
                          onClick={() => playClip(clip)}
                          className="absolute inset-0 flex items-center justify-center"
                        >
                          <span className="sr-only">
                            Play {clip.category.toLowerCase()}: {clip.title}
                          </span>
                          <span
                            aria-hidden="true"
                            className="flex size-14 items-center justify-center rounded-pill bg-white/95 text-ink shadow-float transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                          >
                            <Play className="ml-0.5 size-5" />
                          </span>
                        </button>

                      </>
                    ) : null}
                  </div>
                </article>

                {/* Title sits under the frame: the source clips already carry
                    burned-in captions, so an overlaid title would collide. */}
                <p className="text-copy mt-3 min-h-[2.75rem] font-medium leading-snug text-ink">
                  {clip.title}
                </p>

                <button
                  type="button"
                  onClick={() => openLightbox(clip)}
                  className="mt-2.5 flex min-h-10 w-full items-center justify-center rounded-control bg-surface px-4 text-[1rem] font-medium text-body transition-colors duration-150 hover:bg-surface-2 hover:text-ink"
                >
                  Open larger preview
                  <span className="sr-only"> of {clip.title}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <p aria-live="polite" className="sr-only">
        {status}
      </p>

      {/* ---- larger preview ---- */}
      <dialog
        ref={dialogRef}
        onClose={() => setLightbox(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) setLightbox(null);
        }}
        aria-label="Clip preview"
        className="m-auto max-h-[92dvh] w-[min(92vw,420px)] rounded-tile bg-white p-0 shadow-float backdrop:bg-ink/55 backdrop:backdrop-blur-sm"
      >
        {lightbox ? (
          <div className="flex flex-col">
            <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-md font-semibold text-ink">
                  {lightbox.title}
                </p>
                <p className="mt-0.5 text-sm text-body">
                  {lightbox.category} · {clipDuration(lightbox.durationSeconds)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="flex size-9 shrink-0 items-center justify-center rounded-control border border-line text-body transition-colors duration-150 hover:bg-surface hover:text-ink"
              >
                <span className="sr-only">Close preview</span>
                <Close className="size-4" />
              </button>
            </div>

            <video
              key={lightbox.id}
              src={lightbox.src}
              poster={lightbox.poster}
              controls
              autoPlay
              playsInline
              preload="metadata"
              className="aspect-[9/16] w-full bg-ink object-contain"
            />
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
