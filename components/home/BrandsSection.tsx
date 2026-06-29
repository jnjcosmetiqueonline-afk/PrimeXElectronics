"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import type { Brand } from "@/types";
import Link from "next/link";

const BRAND_COLORS: Record<string, string> = {
  apple:   "from-slate-400 to-slate-600",
  samsung: "from-blue-500 to-blue-700",
  sony:    "from-red-500 to-rose-700",
  dell:    "from-blue-400 to-indigo-600",
  bose:    "from-purple-500 to-purple-700",
  google:  "from-orange-400 to-red-500",
  anker:   "from-green-500 to-emerald-700",
  lg:      "from-red-400 to-rose-600",
  microsoft: "from-cyan-500 to-blue-600",
};

const fallbackBrands = [
  { id: "1", name: "Apple",   slug: "apple",   sort_order: 1 },
  { id: "2", name: "Samsung", slug: "samsung", sort_order: 2 },
  { id: "3", name: "Sony",    slug: "sony",    sort_order: 3 },
  { id: "4", name: "Dell",    slug: "dell",    sort_order: 4 },
  { id: "5", name: "Bose",    slug: "bose",    sort_order: 5 },
  { id: "6", name: "Google",  slug: "google",  sort_order: 6 },
  { id: "7", name: "Anker",   slug: "anker",   sort_order: 7 },
];

interface BrandsSectionProps {
  brands?: Brand[];
}

// w-44 (176px) + gap-4 (16px) = 192px per card slot
const CARD_PX = 192;

export function BrandsSection({ brands }: BrandsSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });

  const displayBrands =
    brands && brands.length > 0
      ? brands
      : fallbackBrands.map((b) => ({
          ...b,
          logo_url: null,
          description: null,
          website: null,
          is_featured: true,
          created_at: new Date().toISOString(),
        }));

  const track = [...displayBrands, ...displayBrands];

  return (
    <section ref={ref} className="py-16 border-y border-border overflow-hidden">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            Trusted Brands
          </span>
          <h2 className="text-2xl font-bold mt-2">
            Shop Your <span className="gradient-text">Favorite Brands</span>
          </h2>
        </motion.div>

        <div className="relative">
          {/* Gradient fade masks */}
          <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

          <motion.div
            className="flex gap-4 w-max"
            animate={{ x: [0, -(displayBrands.length * CARD_PX)] }}
            transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
          >
            {track.map((brand, i) => {
              const gradient = BRAND_COLORS[brand.slug] ?? "from-brand-red to-rose-700";
              return (
                <Link
                  key={`${brand.id}-${i}`}
                  href={`/shop?brand=${brand.slug}`}
                  className="flex items-center gap-3 px-5 py-3 w-44 rounded-2xl border border-border bg-card hover:border-brand-red/40 hover:bg-brand-red/5 transition-all duration-300 group flex-shrink-0"
                >
                  <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center flex-shrink-0 shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                    <span className="text-white font-black text-base leading-none">
                      {brand.name[0]}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-muted-foreground group-hover:text-foreground transition-colors truncate">
                    {brand.name}
                  </span>
                </Link>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
