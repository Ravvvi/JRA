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
  const durationSeconds = Math.max(slides.length * 8, 14);

  return (
    <section className="w-full py-10 bg-white border-b border-slate-200/70">
      <style>{`
        @keyframes jrcPartnerMarquee {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .jrc-partner-track {
          display: flex;
          align-items: stretch;
          width: max-content;
          animation: jrcPartnerMarquee ${durationSeconds}s linear infinite;
        }
        .jrc-partner-wrapper:hover .jrc-partner-track {
          animation-play-state: paused;
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-5">
        <div className="text-center max-w-xl mx-auto">
          <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
            Dokumentasi Kegiatan
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
            Aktivitas Belajar & Praktik JavaRobotik
          </h2>
        </div>

        <div className="jrc-partner-wrapper relative w-full overflow-hidden py-2">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-16 bg-gradient-to-r from-white to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-16 bg-gradient-to-l from-white to-transparent z-10" />

          <div
            className={
              slides.length > 1
                ? "jrc-partner-track"
                : "flex items-stretch justify-center gap-6"
            }
          >
            {loopSlides.map((slide, idx) => {
              const captionText =
                slide.caption?.trim() || "Dokumentasi kegiatan JavaRobotik Community";
              return (
                <div
                  key={`${slide.id}-${idx}`}
                  className="mx-3 sm:mx-4 shrink-0 w-64 sm:w-72 rounded-2xl border border-slate-200 bg-slate-50/80 overflow-hidden flex flex-col group select-none shadow-2xs"
                >
                  <div className="h-36 sm:h-40 w-full flex items-center justify-center overflow-hidden bg-slate-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={slide.imageUrl}
                      alt={captionText}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3.5 flex-1 flex items-start">
                    <p className="text-xs font-medium text-slate-700 leading-relaxed line-clamp-3">
                      {captionText}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}