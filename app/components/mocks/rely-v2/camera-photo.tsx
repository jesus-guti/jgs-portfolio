import type { JSX } from "react";

import type { CameraView } from "./data";

export function CameraPhoto({
  view,
  alt,
  sizes,
  priority = false,
  lazy = false,
}: {
  readonly view: CameraView;
  readonly alt: string;
  readonly sizes: string;
  readonly priority?: boolean;
  readonly lazy?: boolean;
}): JSX.Element {
  const { src, srcSet } = cameraPhotoSources(view);
  return (
    // These optimized images already have a fixed set of responsive variants.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={alt}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      height={view.height}
      loading={lazy ? "lazy" : "eager"}
      sizes={sizes}
      src={src}
      srcSet={srcSet}
      width={480}
    />
  );
}

export function cameraPhotoSources(view: CameraView): { src: string; srcSet: string } {
  const collection = view.name.startsWith("ok-") ? "buenas" : "piezas";
  const base = `/projects/rely-v2/${collection}/${view.name}`;
  const widths = view.maxWidth === 800 ? [480, 800] : [480, 800, 1200];
  return {
    src: `${base}-480.webp`,
    srcSet: widths.map((width) => `${base}-${width}.webp ${width}w`).join(", "),
  };
}
