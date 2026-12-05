"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface ProductVisualProps {
  imageUrl?: string | null;
  name: string;
  categoryName?: string;
  aspect?: "card" | "detail";
  priority?: boolean;
}

export function ProductVisual({
  imageUrl,
  name,
  categoryName,
  aspect = "card",
  priority = false,
}: ProductVisualProps) {
  const heightClass = aspect === "detail" ? "aspect-[4/5]" : "aspect-square";
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const syncImageElement = useCallback((el: HTMLImageElement | null) => {
    imgRef.current = el;
    if (!el) return;
    if (el.complete) {
      if (el.naturalWidth > 0) {
        setLoaded(true);
      } else {
        setFailed(true);
      }
    }
  }, []);

  useEffect(() => {
    setFailed(false);
    const el = imgRef.current;
    if (el && el.complete) {
      if (el.naturalWidth > 0) {
        setLoaded(true);
      } else {
        setFailed(true);
      }
    } else {
      setLoaded(false);
    }
  }, [imageUrl]);

  const validSrc =
    imageUrl &&
    (imageUrl.startsWith("https://") ||
      imageUrl.startsWith("http://") ||
      imageUrl.startsWith("/"));

  if (validSrc && !failed) {
    return (
      <div
        className={`photo-ring relative ${heightClass} flex w-full items-center justify-center overflow-hidden rounded-card bg-photo-plate p-4`}
      >
        {!loaded && (
          <div aria-hidden="true" className="skeleton absolute inset-0" />
        )}
        <img
          ref={syncImageElement}
          src={imageUrl}
          alt={name}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`relative z-10 h-full w-full rounded-card object-contain transition-opacity duration-200 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      </div>
    );
  }

  return (
    <div
      className={`photo-ring grained ${heightClass} flex w-full flex-col justify-between overflow-hidden rounded-card bg-paper-3 p-6 text-left`}
      aria-label={`Nhãn kệ hầm rượu cho ${name}`}
    >
      <span className="text-xs font-medium text-muted">
        {categoryName ?? "Hầm rượu Wineline"}
      </span>
      <p className="font-display text-xl leading-snug text-ink-2">{name}</p>
    </div>
  );
}
