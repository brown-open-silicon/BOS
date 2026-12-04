"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";

/** the bos logo, breathing in the middle of whatever is still loading */
export function LogoLoader({ size = 56, className = "" }: { size?: number; className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 flex items-center justify-center ${className}`} role="status" aria-label="loading">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo-bad-resolution-removebg-preview.png"
        alt=""
        width={size}
        height={size}
        className="bos-breathe select-none"
        style={{ width: size, height: "auto" }}
      />
    </div>
  );
}

/** next/image that shows the breathing logo until its pixels arrive */
export function LoadingImage({ wrapperClassName = "", loaderSize, onLoad, className = "", ...props }: ImageProps & { wrapperClassName?: string; loaderSize?: number }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={`relative ${wrapperClassName}`}>
      {!loaded && <LogoLoader size={loaderSize} />}
      <Image
        {...props}
        className={`${className} transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
        onLoad={(e) => {
          setLoaded(true);
          onLoad?.(e);
        }}
      />
    </div>
  );
}
