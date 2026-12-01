"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export function HorizontalRail({
  children,
  label,
  previousLabel,
  nextLabel,
}: {
  children: ReactNode;
  label: string;
  previousLabel: string;
  nextLabel: string;
}) {
  const id = useId();
  const rail = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    function update() {
      if (!element) return;
      const { scrollLeft, clientWidth, scrollWidth } = element;
      const start = scrollLeft <= 1;
      const end = scrollLeft + clientWidth >= scrollWidth - 1;
      setEdges((current) =>
        current.start === start && current.end === end
          ? current
          : { start, end },
      );
    }
    const resize = new ResizeObserver(update);
    resize.observe(element);
    if (element.firstElementChild) resize.observe(element.firstElementChild);
    element.addEventListener("scroll", update, { passive: true });
    return () => {
      resize.disconnect();
      element.removeEventListener("scroll", update);
    };
  }, []);

  function move(direction: -1 | 1) {
    const element = rail.current;
    const cards = element?.querySelectorAll("li");
    if (!element || !cards?.length || cards.length < 2) return;
    const pitch =
      cards[1].getBoundingClientRect().left -
      cards[0].getBoundingClientRect().left;
    element.scrollBy({
      left: direction * pitch,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  const overflow = !edges.start || !edges.end;

  return (
    <div className="site-rail">
      <div
        id={id}
        ref={rail}
        tabIndex={overflow ? 0 : undefined}
        role="region"
        aria-label={label}
        className="site-rail__scroll"
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget || !overflow) return;
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }}
      >
        {children}
      </div>
      {overflow && (
        <div className="site-rail__controls">
          <button
            type="button"
            aria-label={previousLabel}
            aria-controls={id}
            aria-disabled={edges.start}
            onClick={() => {
              if (!edges.start) move(-1);
            }}
          >
            ‹
          </button>
          <button
            type="button"
            aria-label={nextLabel}
            aria-controls={id}
            aria-disabled={edges.end}
            onClick={() => {
              if (!edges.end) move(1);
            }}
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
}
