"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useState } from "react";

export function PublicPhoto({
  src,
  alt,
  width,
  height,
  className,
  manualRetry = false,
}: Pick<ImageProps, "alt" | "className"> & {
  src: string;
  width: number;
  height: number;
  manualRetry?: boolean;
}) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<"image" | "retrying" | "unavailable">(
    "image",
  );

  useEffect(() => {
    if (state !== "retrying") return;
    const timer = window.setTimeout(() => {
      setAttempt(1);
      setState("image");
    }, 600);
    return () => window.clearTimeout(timer);
  }, [state]);

  if (state !== "image") {
    return (
      <span className={`public-photo-status ${className ?? ""}`}>
        <span>
          {state === "retrying"
            ? "Завантажуємо фото…"
            : "Фото тимчасово недоступне"}
        </span>
        {manualRetry && state === "unavailable" && (
          <button
            type="button"
            className="site-text-link min-h-11"
            onClick={() => {
              setAttempt((current) => current + 1);
              setState("image");
            }}
          >
            Спробувати ще раз
          </button>
        )}
      </span>
    );
  }

  return (
    <Image
      src={
        attempt ? `${src}${src.includes("?") ? "&" : "?"}retry=${attempt}` : src
      }
      alt={alt}
      width={width}
      height={height}
      className={className}
      unoptimized
      onError={() => setState(attempt ? "unavailable" : "retrying")}
    />
  );
}
