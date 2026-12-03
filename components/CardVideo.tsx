"use client";

import { useEffect, useRef, useState } from "react";
import { CASE_STUDY } from "@/lib/content";

const HOVER_QUERY = "(hover: hover) and (pointer: fine) and (min-width: 768px) and (prefers-reduced-motion: no-preference)";

/**
 * Calder card hover video (desktop pointer devices only).
 * The <video> is only mounted once the card is the centred card, with
 * preload="metadata". Hovering the card fades it in over the photo and plays
 * from the start; leaving fades back and pauses. Never plays on touch devices.
 */
export default function CardVideo({ active }: { active: boolean }) {
  const [canHover, setCanHover] = useState(false);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const mq = window.matchMedia(HOVER_QUERY);
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const armed = canHover && active && !failed;

  useEffect(() => {
    const video = ref.current;
    if (!armed || !video) return;
    const card = video.closest("[data-card]");
    if (!card) return;

    const enter = () => {
      video.currentTime = 0;
      setVisible(true);
      video.play().catch(() => setVisible(false));
    };
    const leave = () => {
      setVisible(false);
      video.pause();
    };
    // Pause whenever the card leaves the viewport.
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) leave();
    });
    io.observe(card);
    card.addEventListener("pointerenter", enter);
    card.addEventListener("pointerleave", leave);
    // The pointer may already be resting on the card when it scrolls into the centre.
    if (card.matches(":hover")) enter();
    return () => {
      io.disconnect();
      card.removeEventListener("pointerenter", enter);
      card.removeEventListener("pointerleave", leave);
      video.pause();
      setVisible(false);
    };
  }, [armed]);

  if (!armed) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 transition-opacity duration-400 ease-hs-out ${visible ? "opacity-100" : "opacity-0"}`}
    >
      <video
        ref={ref}
        src={CASE_STUDY.video}
        poster={CASE_STUDY.posterStart}
        muted
        playsInline
        preload="metadata"
        disablePictureInPicture
        tabIndex={-1}
        onError={() => setFailed(true)}
        className="absolute inset-0 h-full w-full object-cover"
      />
      {/* Warm dark wash: keeps the cool blue-grey grade inside the site's palette without re-grading the file. */}
      <div className="absolute inset-0 bg-bg/30" />
      <div className="absolute inset-0 bg-amber/10 mix-blend-soft-light" />
    </div>
  );
}
