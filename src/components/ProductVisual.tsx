interface ProductVisualProps {
  imageUrl?: string | null;
  name: string;
  categoryName?: string;
  aspect?: "card" | "detail";
}

export function ProductVisual({
  imageUrl,
  name,
  categoryName,
  aspect = "card",
}: ProductVisualProps) {
  const heightClass = aspect === "detail" ? "aspect-[4/5]" : "aspect-[4/4]";

  if (imageUrl) {
    return (
      <div
        className={`group ${heightClass} flex w-full items-center justify-center overflow-hidden border-b border-stone-200/70 bg-white p-4`}
      >
        <img
          src={imageUrl}
          alt={name}
          className="h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-105"
          loading="lazy"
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
        className="transition-transform duration-300 ease-out group-hover:scale-105"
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
