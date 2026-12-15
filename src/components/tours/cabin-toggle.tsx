"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, Plane } from "lucide-react";
import { useTranslations } from "next-intl";
import { CABIN_LABEL_KEYS, useTourRequest } from "@/components/tours/tour-request";
import { formatUsd } from "@/components/tours/format";
import { TOUR_CABINS, type Tour } from "@/shared/tours";
import { cn } from "@/shared/utils";
import { TourPhoto } from "@/components/tours/tour-photo";

/** The line under "Contact me" for each cabin that is quoted by hand. */
const QUOTED_LINE_KEYS = {
  PREMIUM_ECONOMY: "premiumEconomyLine",
  BUSINESS: "businessLine"
} as const;

/**
 * Economy, Premium Economy or Business, shown rather than described: the
 * choice crossfades the photograph and the line under it, and carries into the
 * request form so the agency is asked to quote the cabin the customer was
 * looking at. It follows straight on from the journey's last scene, full
 * screen and dark, so the two read as one evening rather than as a panel
 * dropped onto the page.
 */
export function CabinToggle({ tour }: { tour: Tour }) {
  const t = useTranslations("Tours");
  const { cabin, setCabin, open } = useTourRequest();
  const segmentRef = useRef<HTMLDivElement>(null);
  // Two cabins may share a photograph; each one is drawn once.
  const photos = [...new Set(Object.values(tour.cabinImages))];

  /*
   * The cabin names are different lengths and may wrap on a phone, so the gold
   * rule is placed under the chosen one by measuring it, and again whenever
   * the row or any name changes size (a font arriving late, a name wrapping).
   * The rule only starts to slide once it has been placed the first time, so
   * it does not grow in from nothing on every visit.
   */
  useEffect(() => {
    const segment = segmentRef.current;
    if (!segment) return;
    let live = true;
    const place = () => {
      if (!live) return;
      const chosen = segment.querySelector<HTMLElement>('button[aria-pressed="true"]');
      if (!chosen) return;
      segment.style.setProperty("--pill-x", `${chosen.offsetLeft}px`);
      segment.style.setProperty("--pill-w", `${chosen.offsetWidth}px`);
      if (segment.dataset.placed === undefined) {
        // Read layout once so the first place is drawn before sliding is on.
        void segment.offsetWidth;
        segment.dataset.placed = "";
      }
    };
    place();
    void document.fonts.ready.then(place);
    const observer = new ResizeObserver(place);
    observer.observe(segment);
    for (const button of segment.querySelectorAll("button")) observer.observe(button);
    return () => {
      live = false;
      observer.disconnect();
    };
  }, [cabin]);

  return (
    <section className="tour-cabin relative isolate flex min-h-[calc(100svh-4rem)] items-center overflow-hidden bg-[var(--tour-night)] text-white">
      {photos.map((src) => (
        <TourPhoto
          className={cn("tour-cabin-photo -z-20", tour.cabinImages[cabin] !== src && "is-off")}
          key={src}
          sizes="100vw"
          src={src}
        />
      ))}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(8_12_22/90%)_0%,rgb(8_12_22/55%)_50%,rgb(8_12_22/15%)_100%)]"
      />
      <div className="shell tour-reveal py-24">
        <p className="tour-eyebrow on-dark">{t("upgradeEyebrow")}</p>
        <h2 className="font-display mt-6 text-[clamp(2.8rem,6vw,5rem)] leading-[0.98]">
          {t("upgradeTitle")}
        </h2>
        <p className="font-display mt-4 text-xl italic text-white/85 sm:text-2xl">
          {t("upgradeSubtitle")}
        </p>
        <p className="tour-flight mt-6">
          <Plane aria-hidden="true" size={16} strokeWidth={1.6} />
          <span>{t(`${tour.key}.flight`)}</span>
        </p>

        {/* Pressed-or-not buttons rather than a radio group: each is an
            ordinary tab stop, so the control works from a keyboard without
            reimplementing arrow-key roving. */}
        <div
          aria-label={t("cabinLabel")}
          className="tour-segment mt-12"
          ref={segmentRef}
          role="group"
        >
          <span aria-hidden="true" className="tour-segment-pill" />
          {TOUR_CABINS.map((option) => (
            <button
              aria-pressed={cabin === option}
              key={option}
              onClick={() => setCabin(option)}
              type="button"
            >
              {t(CABIN_LABEL_KEYS[option])}
            </button>
          ))}
        </div>

        {/* Every line stays in the DOM so they can crossfade; the hidden ones
            are inert, so only one is ever read and none can be tabbed into
            while it fades out. */}
        <div className="relative mt-8 h-24">
          <p
            className={cn("tour-swap", cabin !== "ECONOMY" && "is-off")}
            inert={cabin !== "ECONOMY"}
          >
            <span className="font-display block text-[2.6rem] leading-tight">
              {formatUsd(tour.priceUsd)}
            </span>
            <span className="mt-1 block text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-white/70">
              {t("economyLine")}
            </span>
          </p>
          {(["PREMIUM_ECONOMY", "BUSINESS"] as const).map((quoted) => (
            <p
              className={cn("tour-swap", cabin !== quoted && "is-off")}
              inert={cabin !== quoted}
              key={quoted}
            >
              {/* Opens the request form, where this cabin is already chosen
                  because it is chosen here. */}
              <button
                className="tour-contact font-display inline-flex items-center gap-4 text-[2.6rem] leading-tight"
                onClick={open}
                type="button"
              >
                {t("contactTitle")}
                <ArrowRight aria-hidden="true" className="tour-arrow" size={26} strokeWidth={1.4} />
              </button>
              <span className="mt-1 block text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-white/70">
                {t(QUOTED_LINE_KEYS[quoted])}
              </span>
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
