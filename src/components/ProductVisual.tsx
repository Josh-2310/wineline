"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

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
  const heightClass = aspect === "detail" ? "aspect-[4/5]" : "aspect-[4/4]";
  const sizes =
    aspect === "detail"
      ? "(max-width: 768px) 92vw, 480px"
      : "(max-width: 640px) 48vw, (max-width: 1280px) 31vw, 260px";

  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [imageUrl]);

  const validSrc =
    imageUrl &&
    (imageUrl.startsWith("https://") ||
      imageUrl.startsWith("http://") ||
      imageUrl.startsWith("/"));

  if (validSrc && !failed) {
    return (
      <div
        className={`group relative ${heightClass} flex w-full items-center justify-center overflow-hidden border-b border-stone-200/70 bg-white`}
      >
        {!loaded && (
          <div aria-hidden="true" className="skeleton absolute inset-0 z-10" />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(114,47,55,0.06)_0%,transparent_70%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
        <Image
          src={imageUrl}
          alt={name}
          fill
          sizes={sizes}
          priority={priority}
          quality={78}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`object-contain p-4 transition-all duration-500 ease-out group-hover:scale-105 ${
            loaded ? "scale-100 opacity-100" : "scale-[0.97] opacity-0"
          }`}
        />
      </div>
    );
  }

  return (
    <div
      className={`group ${heightClass} flex w-full flex-col items-center justify-center overflow-hidden border-b border-stone-200/70 bg-white px-4 text-center text-stone-400`}
      aria-label={`Ảnh minh họa cho ${name}`}
    >
      <svg
        width="36"
        height="72"
        viewBox="0 0 36 72"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
        className="transition-transform duration-300 ease-out group-hover:scale-105 group-hover:text-[#722F37]"
      >
        <path d="M14 4h8v12l6 10v38a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V26l6-10V4Z" />
        <line x1="14" y1="10" x2="22" y2="10" />
        <rect x="11" y="34" width="14" height="16" />
      </svg>
      <span className="mt-2 text-xs text-stone-500">
        {categoryName ?? "Chưa có ảnh"}
      </span>
    </div>
  );
}
