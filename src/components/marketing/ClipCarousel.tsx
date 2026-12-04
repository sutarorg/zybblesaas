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
import { ChevronLeft, ChevronRight, Play } from "@/components/ui/Icons";

/**
 * Horizontal sample-clip carousel that loops.
 *
 * Behaviour notes:
 *  - Scrolling is native with CSS scroll-snap, so the keyboard, trackpad,
 *    touch and assistive tech all keep working (no scroll-jacking).
 *  - Pointer dragging is an enhancement on top of that. Previous/Next buttons
 *    provide the non-dragging alternative required by WCAG 2.2 SC 2.5.7.
 *  - The row never ends: the first clips are repeated after the last one, and
 *    once the track has settled inside that repeat it is moved back to the
 *    identical position among the real clips. After clip 10 comes clip 1,
 *    then 2, then 3, and so on, in both directions.
 *  - Video bytes are never fetched until a clip is actually played: the poster
 *    frame is a lazy <Image> and the <video> element is only mounted on first
 *    activation, with preload="none".
 *  - Exactly one clip plays at a time, and a playing clip is paused as soon as
 *    it scrolls out of the visible area.
 */

const DRAG_THRESHOLD = 6;

/**
 * How many clips are repeated after the last one. Must be at least the number
 * of cards that can be visible at once, so the repeat always reaches past the
 * right edge of the track. Six is the widest layout's count plus one.
 */
const REPEAT = 6;

/** How long the track must be still before a loop correction is applied. */
const SETTLE_MS = 120;

type Item = { clip: SampleClip; index: number; repeat: boolean };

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

  const [mounted, setMounted] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [firstVisible, setFirstVisible] = useState(0);
  const [lastVisible, setLastVisible] = useState(0);

  const labelId = useId();

  const items = useMemo<Item[]>(
    () => [
      ...clips.map((clip, index) => ({ clip, index, repeat: false })),
      ...clips
        .slice(0, Math.min(REPEAT, clips.length))
        .map((clip, index) => ({ clip, index, repeat: true })),
    ],
    [clips],
  );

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

  /* ---------------- geometry + looping ---------------- */

  /** Left edge of a card relative to the first card's. */
  const leftOf = useCallback((position: number): number | null => {
    const track = trackRef.current;
    if (!track) return null;
    const first = track.children[0] as HTMLElement | undefined;
    const target = track.children[position] as HTMLElement | undefined;
    if (!first || !target) return null;
    return target.offsetLeft - first.offsetLeft;
  }, []);

  /** Width of one card plus the gap after it. */
  const stride = useCallback((): number => {
    const track = trackRef.current;
    if (!track || track.children.length < 2) return 0;
    const first = track.children[0] as HTMLElement;
    const second = track.children[1] as HTMLElement;
    return second.offsetLeft - first.offsetLeft;
  }, []);

  /**
   * The clip currently at the track's left edge, counting the repeat as a
   * continuation of the row (so position 10 is clip 1 again).
   */
  const positionAt = useCallback((): number => {
    const track = trackRef.current;
    const step = stride();
    if (!track || step <= 0) return 0;
    return Math.max(0, Math.round(track.scrollLeft / step));
  }, [stride]);

  /** Moves the track without animating, whatever the CSS says. */
  const jumpTo = useCallback((left: number) => {
    const track = trackRef.current;
    if (!track) return;
    // A correction has to be a jump. With smooth scrolling left on, the row
    // would visibly rewind through every clip on the way to the same picture.
    const behaviour = track.style.scrollBehavior;
    track.style.scrollBehavior = "auto";
    track.scrollLeft = left;
    track.style.scrollBehavior = behaviour;
  }, []);

  /**
   * Moves the track back into the real clips once it has come to rest inside
   * the repeat. The two positions look the same, so the correction is
   * invisible; it only keeps the row endless rather than merely long.
   */
  const loop = useCallback(() => {
    const track = trackRef.current;
    const end = leftOf(clips.length);
    if (!track || end === null || end <= 0) return;
    if (track.scrollLeft >= end - 1) jumpTo(track.scrollLeft - end);
  }, [clips.length, jumpTo, leftOf]);

  /**
   * Which of the real clips are in view, and what to do about the ones that
   * are not: a clip that has scrolled away stops playing.
   */
  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const box = track.getBoundingClientRect();
    let first = -1;
    let last = -1;

    for (let index = 0; index < clips.length; index++) {
      const child = track.children[index] as HTMLElement | undefined;
      if (!child) continue;
      const rect = child.getBoundingClientRect();
      const shown =
        Math.min(rect.right, box.right) - Math.max(rect.left, box.left);

      if (rect.width > 0 && shown / rect.width >= 0.6) {
        if (first === -1) first = index;
        last = index;
        continue;
      }
      const id = child.dataset.clipId;
      const video = id ? videoRefs.current.get(id) : undefined;
      if (video && !video.paused) video.pause();
    }

    if (first !== -1) {
      setFirstVisible(first);
      setLastVisible(last);
    }
  }, [clips.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const settle = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        loop();
        measure();
      }, SETTLE_MS);
    };

    measure();
    track.addEventListener("scroll", settle, { passive: true });
    window.addEventListener("resize", settle);
    return () => {
      if (timer) clearTimeout(timer);
      track.removeEventListener("scroll", settle);
      window.removeEventListener("resize", settle);
    };
  }, [loop, measure]);

  /* ---------------- prev / next ---------------- */

  const scrollToPosition = useCallback(
    (position: number) => {
      const track = trackRef.current;
      const left = leftOf(position);
      if (!track || left === null) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
        .matches;
      track.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
    },
    [leftOf],
  );

  /** One card forward. After the last clip the row continues with the first. */
  const next = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const last = track.children.length - 1;
    scrollToPosition(Math.min(positionAt() + 1, last));
  }, [positionAt, scrollToPosition]);

  /** One card back. Before the first clip the row continues with the last. */
  const previous = useCallback(() => {
    const current = positionAt();
    scrollToPosition(current <= 0 ? clips.length - 1 : current - 1);
  }, [clips.length, positionAt, scrollToPosition]);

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

  /**
   * A trackpad or wheel gesture at the very start has nowhere left to go, so
   * it continues from the end of the row instead of stopping.
   */
  const onWheel = (event: React.WheelEvent<HTMLUListElement>) => {
    const track = trackRef.current;
    if (!track || track.scrollLeft > 1) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.shiftKey ? event.deltaY : 0;
    if (delta >= 0) return;
    const left = leftOf(clips.length - 1);
    if (left === null) return;
    jumpTo(left);
  };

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
          onClick={previous}
          className="flex size-10 items-center justify-center rounded-control border border-line bg-white text-ink transition-colors duration-150 hover:bg-surface"
        >
          <span className="sr-only">Previous clips</span>
          <ChevronLeft className="size-4" />
        </button>
        <button
          type="button"
          onClick={next}
          className="flex size-10 items-center justify-center rounded-control border border-line bg-white text-ink transition-colors duration-150 hover:bg-surface"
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
          onWheel={onWheel}
        >
          {items.map(({ clip, index, repeat }) => {
            const isMounted = !repeat && mounted.includes(clip.id);
            const isActive = !repeat && activeId === clip.id;

            return (
              <li
                key={repeat ? `repeat-${clip.id}` : clip.id}
                data-index={index}
                data-clip-id={repeat ? undefined : clip.id}
                aria-hidden={repeat ? true : undefined}
                className={cn(
                  "shrink-0 snap-start",
                  // ~1.2 cards at 360–430px, 2 at 768px, 3 at 1024px, 4 at 1280px+
                  "w-[min(74vw,268px)] sm:w-[14rem] lg:w-[15.5rem] xl:w-[16.75rem]",
                  // A repeat is a stand-in for a clip that is already in the
                  // row; it is never the thing a pointer should act on.
                  repeat && "pointer-events-none",
                )}
              >
                <article
                  className="group relative overflow-hidden rounded-photo bg-surface"
                  aria-roledescription={repeat ? undefined : "slide"}
                  aria-label={
                    repeat ? undefined : `${clip.category}: ${clip.title}`
                  }
                >
                  <div className="relative aspect-[9/16] w-full">
                    <Image
                      src={clip.poster}
                      alt={repeat ? "" : clip.alt}
                      fill
                      sizes="(max-width: 640px) 74vw, (max-width: 1024px) 224px, 268px"
                      priority={eagerFirstPoster && index === 0 && !repeat}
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

                        {repeat ? (
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 flex items-center justify-center"
                          >
                            <span className="flex size-14 items-center justify-center rounded-pill bg-white/95 text-ink shadow-float">
                              <Play className="ml-0.5 size-5" />
                            </span>
                          </span>
                        ) : (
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
                        )}
                      </>
                    ) : null}
                  </div>
                </article>

                {/* Title sits under the frame: the source clips already carry
                    burned-in captions, so an overlaid title would collide. */}
                <p className="text-copy mt-3 min-h-[2.75rem] font-medium leading-snug text-ink">
                  {clip.title}
                </p>
              </li>
            );
          })}
        </ul>
      </div>

      <p aria-live="polite" className="sr-only">
        {status}
      </p>
    </div>
  );
}
