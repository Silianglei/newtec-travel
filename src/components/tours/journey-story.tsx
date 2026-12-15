"use client";

import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import type { Tour } from "@/shared/tours";
import { TourPhoto } from "@/components/tours/tour-photo";

type DayLine = { day: string; text: string };

/** One experience at a place, said the way it will feel: a name and a few short lines. */
type Highlight = { title: string; lines: string[] };

/*
 * The width, and the height of the page's own box, which stays put while a
 * phone's address bar shows and hides (unlike `innerHeight`).
 */
function screenSize(): string {
  return `${window.innerWidth}x${document.documentElement.clientHeight}`;
}

/**
 * The itinerary as a sequence of full-screen scenes, one per place. Each scene
 * is pinned under the header and the next slides up over it, so the journey
 * plays like a film: the photograph settles in, then the number, the place and
 * its days rise into view line by line. Nothing needs a click.
 *
 * Motion is added, never required: the words are in the page from the first
 * render, and only once this component has mounted, and the reader has not
 * asked for less motion, are scenes that have not been reached held back.
 */
export function JourneyStory({ tour }: { tour: Tour }) {
  const t = useTranslations("Tours");
  const rootRef = useRef<HTMLDivElement>(null);
  const total = tour.chapters.length;

  /*
   * A scene is pinned only while all of its words fit on the screen: one with
   * more to say than a short phone can hold would otherwise lose its top under
   * the header, so it is marked to scroll instead. Measured again once the
   * fonts have loaded and whenever the screen really changes size.
   */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const scenes = [...root.querySelectorAll<HTMLElement>(".tour-scene")];
    let live = true;
    let measuredFor = "";
    const fit = () => {
      if (!live) return;
      measuredFor = screenSize();
      for (const scene of scenes) scene.classList.remove("is-tall");
      const tall = scenes.filter((scene) => {
        const body = scene.querySelector<HTMLElement>(".tour-scene-body");
        return body !== null && body.offsetHeight > scene.clientHeight;
      });
      for (const scene of tall) scene.classList.add("is-tall");
    };
    // A phone fires resize as its address bar slides in and out while the page
    // scrolls. That moves neither the width nor the small-screen height the
    // scenes are sized by, so it is not a reason to measure again mid-scroll.
    const onResize = () => {
      if (screenSize() !== measuredFor) fit();
    };
    fit();
    void document.fonts.ready.then(fit);
    window.addEventListener("resize", onResize);
    return () => {
      live = false;
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scenes = [...root.querySelectorAll<HTMLElement>(".tour-scene")];
    // A scene already on screen when the page loads is shown as it is; only
    // the ones still below wait to arrive.
    for (const scene of scenes) {
      if (scene.getBoundingClientRect().top < window.innerHeight * 0.6)
        scene.classList.add("is-in");
    }
    root.dataset.animate = "on";
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        }
      },
      // Triggered by position rather than by how much of the scene shows, so
      // it fires on any screen height, a phone on its side included.
      { threshold: 0, rootMargin: "0px 0px -25% 0px" }
    );
    for (const scene of scenes) if (!scene.classList.contains("is-in")) observer.observe(scene);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="tour-journey" ref={rootRef}>
      {tour.chapters.map((chapter, index) => {
        const days = t.raw(`${tour.key}.chapters.${chapter.key}.days`) as DayLine[];
        const highlights = t.raw(`${tour.key}.chapters.${chapter.key}.highlights`) as Highlight[];
        const range =
          chapter.firstDay === chapter.lastDay
            ? t("dayLabel", { day: chapter.firstDay })
            : t("daysRange", { first: chapter.firstDay, last: chapter.lastDay });
        // Each line arrives a beat after the one above it.
        let beat = 0;
        const line = (): CSSProperties => ({ "--i": beat++ }) as CSSProperties;
        return (
          <Fragment key={chapter.key}>
            <article className="tour-scene" style={{ zIndex: index + 1 }}>
              <div className="tour-scene-photo">
                <TourPhoto sizes="100vw" src={chapter.image} />
              </div>
              <div aria-hidden="true" className="tour-scene-shade" />
              <div className="tour-scene-body">
                <p aria-hidden="true" className="tour-scene-number tour-scene-line" style={line()}>
                  {String(index + 1).padStart(2, "0")}
                </p>
                <p className="tour-eyebrow on-dark tour-scene-line mt-4" style={line()}>
                  {range}
                </p>
                <h3 className="font-display tour-scene-title tour-scene-line mt-4" style={line()}>
                  {t(`${tour.key}.chapters.${chapter.key}.name`)}
                </h3>
                <p className="tour-scene-mood tour-scene-line mt-4" style={line()}>
                  {t(`${tour.key}.chapters.${chapter.key}.mood`)}
                </p>
                {highlights.length > 0 ? (
                  <div className="tour-scene-highlights">
                    {highlights.map((highlight) => (
                      <div
                        className="tour-scene-highlight tour-scene-line"
                        key={highlight.title}
                        style={line()}
                      >
                        <h4 className="font-display tour-scene-highlight-title">
                          {highlight.title}
                        </h4>
                        <ul>
                          {highlight.lines.map((text) => (
                            <li key={text}>{text}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : null}
                <ol className="tour-scene-days mt-7">
                  {days.map((day) => (
                    <li className="tour-scene-line" key={day.day} style={line()}>
                      <span>{t("dayLabel", { day: day.day })}</span>
                      <span>{day.text}</span>
                    </li>
                  ))}
                </ol>
                <p className="tour-scene-stay tour-scene-line mt-6" style={line()}>
                  {t("starsLabel", { count: chapter.stars })} ·{" "}
                  <b>{t(`${tour.key}.chapters.${chapter.key}.stay`)}</b>
                </p>
              </div>
              <ol aria-hidden="true" className="tour-scene-progress">
                {tour.chapters.map((other, otherIndex) => (
                  <li className={otherIndex === index ? "is-current" : undefined} key={other.key} />
                ))}
              </ol>
            </article>
            {index < total - 1 ? <div aria-hidden="true" className="tour-scene-pause" /> : null}
          </Fragment>
        );
      })}
    </div>
  );
}
