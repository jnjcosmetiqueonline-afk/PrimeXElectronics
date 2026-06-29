"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Heart, ShoppingCart, Star, Eye, Zap, Flame } from "lucide-react";
import { toast } from "sonner";
import { cn, formatPrice, getImageUrl, calculateDiscount } from "@/lib/utils";
import type { Product } from "@/types";
import { useCartStore } from "@/hooks/useCartStore";
import { useWishlistStore } from "@/hooks/useWishlistStore";

interface ProductCardProps {
  product: Product;
  className?: string;
  priority?: boolean;
}

export function ProductCard({ product, className, priority = false }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [imageError, setImageError] = useState(false);
  const router = useRouter();
  const addToCart   = useCartStore((s) => s.addItem);
  const { toggleItem, isInWishlist } = useWishlistStore();
  const inWishlist  = isInWishlist(product.id);
  const discount    = product.sale_price ? calculateDiscount(product.price, product.sale_price) : 0;
  const currentPrice = product.sale_price ?? product.price;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock === 0) return;
    addToCart(product);
    toast.success(`Added to cart`, {
      description: product.name,
      action: { label: "View Cart", onClick: () => (window.location.href = "/cart") },
    });
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleItem(product);
    toast(inWishlist ? "Removed from wishlist" : "Saved to wishlist");
  };

  return (
    <motion.div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border/60 bg-card",
        "transition-shadow duration-500 hover:shadow-premium-red hover:border-brand-red/20",
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
    >
      <Link href={`/product/${product.slug}`} className="block" tabIndex={0}>
        {/* ── Image ── */}
        <div className="relative aspect-square overflow-hidden bg-muted/40">
          <Image
            src={imageError ? "/placeholder-product.jpg" : getImageUrl(product.thumbnail_url)}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            priority={priority}
            onError={() => setImageError(true)}
          />

          {/* Subtle dark vignette on hover */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-500 pointer-events-none" />

          {/* ── Badges top-left ── */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
            {product.is_new_arrival && (
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500 text-white text-[10px] font-bold tracking-wider uppercase shadow">
                New
              </span>
            )}
            {discount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-brand-red text-white text-[10px] font-bold tracking-wider uppercase shadow">
                -{discount}%
              </span>
            )}
            {product.is_trending && !product.is_new_arrival && (
              <span className="px-2.5 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-bold tracking-wider uppercase shadow flex items-center gap-1">
                <Flame className="w-2.5 h-2.5" />
                Hot
              </span>
            )}
            {product.stock === 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-zinc-600 text-white text-[10px] font-bold tracking-wider uppercase shadow">
                Sold Out
              </span>
            )}
          </div>

          {/* ── Action buttons top-right ── */}
          <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
            <motion.button
              initial={{ x: 16, opacity: 0 }}
              animate={{ x: isHovered ? 0 : 16, opacity: isHovered ? 1 : 0 }}
              transition={{ duration: 0.2 }}
              onClick={handleWishlist}
              aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
              className={cn(
                "w-8 h-8 rounded-xl flex items-center justify-center shadow-premium backdrop-blur-sm transition-colors duration-200",
                inWishlist
                  ? "bg-brand-red text-white"
                  : "bg-white/90 dark:bg-zinc-900/80 text-foreground hover:bg-brand-red hover:text-white"
              )}
            >
              <Heart className={cn("w-3.5 h-3.5", inWishlist && "fill-current")} />
            </motion.button>

            <motion.div
              initial={{ x: 16, opacity: 0 }}
              animate={{ x: isHovered ? 0 : 16, opacity: isHovered ? 1 : 0 }}
              transition={{ duration: 0.2, delay: 0.05 }}
            >
              <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); router.push(`/product/${product.slug}`); }}
                aria-label="View product"
                className="w-8 h-8 rounded-xl flex items-center justify-center bg-white/90 dark:bg-zinc-900/80 backdrop-blur-sm text-foreground hover:bg-muted shadow-premium transition-colors duration-200"
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          </div>

          {/* ── Quick Add — slides up from bottom ── */}
          <motion.button
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: isHovered ? 0 : 40, opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            aria-label="Add to cart"
            className={cn(
              "absolute bottom-0 inset-x-0 py-3 flex items-center justify-center gap-2 text-xs font-bold tracking-wide uppercase transition-colors",
              product.stock === 0
                ? "bg-zinc-600/90 text-white/60 cursor-not-allowed"
                : "bg-brand-red/95 backdrop-blur-sm text-white hover:bg-brand-red"
            )}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            {product.stock === 0 ? "Out of Stock" : "Quick Add"}
          </motion.button>
        </div>

        {/* ── Content ── */}
        <div className="p-3.5 space-y-1.5">
          {/* Rating */}
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "w-3 h-3",
                  i < Math.floor(product.average_rating)
                    ? "text-amber-400 fill-amber-400"
                    : "text-muted-foreground/30"
                )}
              />
            ))}
            {product.review_count > 0 && (
              <span className="text-[10px] text-muted-foreground ml-1">
                ({product.review_count})
              </span>
            )}
          </div>

          {/* Name */}
          <h3 className="font-semibold text-sm leading-snug line-clamp-2 group-hover:text-brand-red transition-colors duration-200">
            {product.name}
          </h3>

          {/* Price row */}
          <div className="flex items-baseline gap-2 pt-0.5">
            <span className="font-black text-base text-foreground">
              {formatPrice(currentPrice)}
            </span>
            {product.sale_price && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          {/* Low stock urgency */}
          {product.stock > 0 && product.stock <= 5 && (
            <div className="flex items-center gap-1 pt-0.5">
              <Zap className="w-3 h-3 text-orange-500 fill-orange-500" />
              <span className="text-[11px] text-orange-500 font-semibold">
                Only {product.stock} left
              </span>
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
