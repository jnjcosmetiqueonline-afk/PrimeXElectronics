"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/shared/ProductCard";
import type { Product } from "@/types";

interface ProductSectionProps {
  title: string;
  subtitle?: string;
  tag: string;
  icon: React.ReactNode;
  products: Product[];
  viewAllHref: string;
}

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const item = {
  hidden: { opacity: 0, y: 24 },
  show:  { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" as const } },
};

export function ProductSection({
  title,
  subtitle,
  tag,
  icon,
  products,
  viewAllHref,
}: ProductSectionProps) {
  const ref      = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  if (!products.length) return null;

  return (
    <section ref={ref} className="py-20 container-custom">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.55 }}
        className="flex items-end justify-between mb-10"
      >
        <div>
          <div className="flex items-center gap-2 mb-3">
            {icon}
            <span className="text-xs font-bold text-brand-red uppercase tracking-[0.18em]">
              {tag}
            </span>
          </div>
          <h2 className="section-heading">{title}</h2>
          {subtitle && (
            <p className="text-muted-foreground mt-2 text-sm">{subtitle}</p>
          )}
        </div>
        <Link
          href={viewAllHref}
          className="hidden md:flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-brand-red transition-colors group flex-shrink-0"
        >
          View all
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </motion.div>

      {/* Product grid — 5 columns on XL, 4 on LG, 3 on SM, 2 on mobile */}
      <motion.div
        variants={container}
        initial="hidden"
        animate={isInView ? "show" : "hidden"}
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
      >
        {products.slice(0, 5).map((product) => (
          <motion.div key={product.id} variants={item}>
            <ProductCard product={product} />
          </motion.div>
        ))}
      </motion.div>

      {/* Mobile "View all" */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : {}}
        transition={{ delay: 0.55 }}
        className="mt-8 flex justify-center md:hidden"
      >
        <Link
          href={viewAllHref}
          className="flex items-center gap-2 px-6 py-3 rounded-xl border border-border text-sm font-semibold hover:bg-muted hover:border-brand-red/30 transition-all"
        >
          View all {title}
          <ArrowRight className="w-4 h-4" />
        </Link>
      </motion.div>
    </section>
  );
}
