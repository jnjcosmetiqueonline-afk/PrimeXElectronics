"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Sparkles, ShoppingCart, Star } from "lucide-react";
import { ProductCard } from "@/components/shared/ProductCard";
import type { Product } from "@/types";
import { cn, formatPrice, getImageUrl, calculateDiscount } from "@/lib/utils";
import { useCartStore } from "@/hooks/useCartStore";
import { toast } from "sonner";

interface FeaturedProductsProps {
  products: Product[];
}

export function FeaturedProducts({ products }: FeaturedProductsProps) {
  const ref      = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const addToCart = useCartStore((s) => s.addItem);

  if (!products.length) return null;

  const [featured, ...rest] = products;
  const discount = featured?.sale_price ? calculateDiscount(featured.price, featured.sale_price) : 0;

  const handleAddFeatured = () => {
    if (!featured || featured.stock === 0) return;
    addToCart(featured);
    toast.success("Added to cart", { description: featured.name });
  };

  return (
    <section ref={ref} className="py-20 container-custom">
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6 }}
        className="flex items-end justify-between mb-12"
      >
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-brand-red" />
            <span className="text-sm font-bold text-brand-red uppercase tracking-widest">
              Featured
            </span>
          </div>
          <h2 className="section-heading">
            Editor&apos;s{" "}
            <span className="gradient-text">Picks</span>
          </h2>
          <p className="text-muted-foreground mt-2 max-w-md text-sm">
            Hand-picked by our team for the ultimate tech experience
          </p>
        </div>
        <Link
          href="/shop?filter=featured"
          className="hidden md:flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-brand-red transition-colors group"
        >
          View all
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-5">
        {/* ── Big Featured Hero Card ── */}
        {featured && (
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.65, delay: 0.1 }}
          >
            <Link
              href={`/product/${featured.slug}`}
              className="group relative flex flex-col sm:flex-row lg:flex-col overflow-hidden rounded-3xl border border-border/60 bg-card hover:border-brand-red/25 hover:shadow-premium-red transition-all duration-500 h-full"
            >
              {/* Image */}
              <div className="relative aspect-[4/3] sm:aspect-square sm:w-64 lg:w-full lg:aspect-[16/10] overflow-hidden bg-muted/40 flex-shrink-0">
                <Image
                  src={getImageUrl(featured.thumbnail_url)}
                  alt={featured.name}
                  fill
                  priority
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 1024px) 100vw, 60vw"
                />
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

                {/* Badges */}
                <div className="absolute top-4 left-4 flex gap-2">
                  {featured.is_new_arrival && (
                    <span className="px-3 py-1 rounded-full bg-blue-500 text-white text-xs font-bold uppercase tracking-wider">
                      New
                    </span>
                  )}
                  {discount > 0 && (
                    <span className="px-3 py-1 rounded-full bg-brand-red text-white text-xs font-bold uppercase tracking-wider">
                      -{discount}%
                    </span>
                  )}
                </div>

                {/* Quick Buy on image hover */}
                <motion.button
                  initial={{ y: 20, opacity: 0 }}
                  whileHover="hover"
                  onClick={(e) => { e.preventDefault(); handleAddFeatured(); }}
                  className="absolute bottom-4 left-4 right-4 py-3 rounded-2xl bg-brand-red/90 backdrop-blur-sm text-white font-bold text-sm flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300"
                  disabled={featured.stock === 0}
                  aria-label="Add to cart"
                >
                  <ShoppingCart className="w-4 h-4" />
                  {featured.stock === 0 ? "Out of Stock" : "Add to Cart"}
                </motion.button>
              </div>

              {/* Info */}
              <div className="p-5 flex-1 flex flex-col">
                {/* Rating */}
                <div className="flex items-center gap-1 mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={cn("w-3.5 h-3.5", i < Math.floor(featured.average_rating) ? "text-amber-400 fill-amber-400" : "text-muted-foreground/30")}
                    />
                  ))}
                  <span className="text-xs text-muted-foreground ml-1.5">({featured.review_count})</span>
                </div>

                <h3 className="font-black text-lg leading-tight mb-2 group-hover:text-brand-red transition-colors line-clamp-2">
                  {featured.name}
                </h3>

                {featured.short_description && (
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-2 flex-1">
                    {featured.short_description}
                  </p>
                )}

                <div className="flex items-baseline gap-3 mt-auto">
                  <span className="font-black text-2xl">
                    {formatPrice(featured.sale_price ?? featured.price)}
                  </span>
                  {featured.sale_price && (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatPrice(featured.price)}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          </motion.div>
        )}

        {/* ── 4-card grid ── */}
        <div className="grid grid-cols-2 gap-3.5">
          {rest.slice(0, 4).map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.25 + i * 0.08 }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
