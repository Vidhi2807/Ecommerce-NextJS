"use client";

import { useEffect, useState } from "react";
import Image, { type ImageProps } from "next/image";

const FALLBACK_SRC = "/images/product-placeholder.svg";

export function SafeImage({
  src,
  alt,
  fallbackSrc = FALLBACK_SRC,
  ...props
}: ImageProps & { fallbackSrc?: string }) {
  const [imgSrc, setImgSrc] = useState(src || fallbackSrc);

  useEffect(() => {
    setImgSrc(src || fallbackSrc);
  }, [src, fallbackSrc]);

  return (
    <Image
      {...props}
      src={imgSrc}
      alt={alt}
      onError={() => {
        if (imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        }
      }}
    />
  );
}
