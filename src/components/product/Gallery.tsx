"use client";

import Image from "next/image";
import { useState } from "react";

import { cn } from "@/lib/utils";

export function Gallery({ images, name }: { images: { id: number; url: string; alt: string }[]; name: string }) {
  const [active, setActive] = useState(0);
  if (!images.length) return <div className="aspect-square rounded-[2rem] bg-zinc-100" />;
  return (
    <div className="flex flex-col-reverse gap-4 lg:flex-row">
      {images.length > 1 && (
        <ul className="no-scrollbar flex gap-3 overflow-x-auto lg:flex-col" aria-label="Product images">
          {images.map((img, i) => (
            <li key={img.id}>
              <button
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1} of ${images.length}`}
                aria-current={i === active}
                className={cn("relative block size-20 overflow-hidden rounded-2xl bg-zinc-100 ring-2 transition", i === active ? "ring-zinc-900" : "ring-transparent opacity-70 hover:opacity-100")}
              >
                <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="relative aspect-square flex-1 overflow-hidden rounded-[2rem] bg-zinc-100">
        {images.map((img, i) => (
          <Image
            key={img.id}
            src={img.url}
            alt={img.alt || name}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            preload={i === 0}
            className={cn("object-cover transition-opacity duration-500", i === active ? "opacity-100" : "opacity-0")}
          />
        ))}
      </div>
    </div>
  );
}
