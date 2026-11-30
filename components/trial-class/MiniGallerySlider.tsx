"use client";

import React, { useEffect, useState } from "react";

export interface GallerySlideItem {
  id: string;
  imageUrl: string;
  caption: string;
}

export default function MiniGallerySlider() {
  const [slides, setSlides] = useState<GallerySlideItem[]>([]);

  useEffect(() => {
    const loadSlides = async () => {
      try {
        const res = await fetch("/api/site-settings", { cache: "no-store" });
        const data = await res.json();
        if (data.ok && Array.isArray(data.settings?.galleryImages)) {
          setSlides(data.settings.galleryImages.slice(0, 5));
        }
      } catch {
        setSlides([]);
      }
    };
    loadSlides();
  }, []);

  if (slides.length === 0) {
    return null;
  }

  const loopSlides = slides.length > 1 ? [...slides, ...slides] : slides;
  const durationSeconds = Math.max(slides.length * 7, 12);
  const displayCaption = "dokumentasi kegiatan";

  return (
    <section className="w-full py-6 bg-white">
      <style>{`
        @keyframes jraPartnerMarquee {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .jra-partner-track {
          display: flex;
          align-items: center;
          width: max-content;
          animation: jraPartnerMarquee ${durationSeconds}s linear infinite;
        }
        .jra-partner-wrapper:hover .jra-partner-track {
          animation-play-state: paused;
        }
      `}</style>

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="jra-partner-wrapper relative w-full overflow-hidden py-1">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-16 bg-gradient-to-r from-white to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-16 bg-gradient-to-l from-white to-transparent z-10" />

          <div
            className={
              slides.length > 1
                ? "jra-partner-track"
                : "flex items-center justify-center gap-6"
            }
          >
            {loopSlides.map((slide, idx) => (
              <div
                key={`${slide.id}-${idx}`}
                className="mx-3 sm:mx-4 shrink-0 flex flex-col items-center justify-center group select-none"
              >
                <div className="h-20 sm:h-24 w-36 sm:w-44 flex items-center justify-center overflow-hidden rounded-xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={slide.imageUrl}
                    alt={displayCaption}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <span className="mt-1.5 text-[11px] font-medium text-slate-500 max-w-[160px] truncate">
                  {displayCaption}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}