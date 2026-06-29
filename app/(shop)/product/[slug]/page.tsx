"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart, Heart, Star, Share2, Minus, Plus, ZoomIn, X,
  Shield, Truck, RefreshCw, ChevronLeft, ChevronRight, Check,
  Package, Award, MessageSquare, ThumbsUp, Camera, Send
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ProductCard } from "@/components/shared/ProductCard";
import type { Product, Review } from "@/types";
import { formatPrice, getImageUrl, calculateDiscount, formatDate } from "@/lib/utils";
import { useCartStore } from "@/hooks/useCartStore";
import { useWishlistStore } from "@/hooks/useWishlistStore";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const supabase = createClient();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("description");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewContent, setReviewContent] = useState("");
  const [reviewName, setReviewName] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const addToCart = useCartStore((s) => s.addItem);
  const { toggleItem, isInWishlist } = useWishlistStore();

  useEffect(() => {
    async function load() {
      setLoading(true);
      const { data: p } = await supabase.from("products").select("*").eq("slug", slug).eq("status", "published").single();
      if (!p) { router.push("/shop"); return; }
      setProduct(p);

      const { data: r } = await supabase.from("reviews").select("*").eq("product_id", p.id).eq("is_approved", true).eq("is_hidden", false).order("created_at", { ascending: false }).limit(20);
      setReviews(r || []);

      const { data: rel } = await supabase.from("products").select("*").eq("status", "published").eq("category_id", p.category_id ?? "").neq("id", p.id).limit(5);
      setRelated(rel || []);

      const recent = JSON.parse(localStorage.getItem("primex-recent") || "[]");
      const updated = [p.id, ...recent.filter((id: string) => id !== p.id)].slice(0, 10);
      localStorage.setItem("primex-recent", JSON.stringify(updated));

      setLoading(false);
    }
    load();
  }, [slug, supabase, router]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity);
    toast.success(`${product.name} added to cart!`);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, quantity);
    router.push("/checkout");
  };

  const handleShare = async () => {
    try {
      await navigator.share({ title: product?.name, url: window.location.href });
    } catch {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied!");
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setSubmittingReview(true);
    const { error } = await supabase.from("reviews").insert({
      product_id: product.id,
      reviewer_name: reviewName,
      rating: reviewRating,
      title: reviewTitle,
      content: reviewContent,
      images: [],
      is_verified_purchase: false,
      is_approved: false,
      is_hidden: false,
    });
    if (error) {
      toast.error("Failed to submit review");
    } else {
      toast.success("Review submitted for approval!");
      setReviewTitle(""); setReviewContent(""); setReviewName(""); setReviewRating(5);
    }
    setSubmittingReview(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 container-custom">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-4">
            <div className="aspect-square skeleton rounded-2xl" />
            <div className="grid grid-cols-4 gap-2">
              {[1,2,3,4].map(i => <div key={i} className="aspect-square skeleton rounded-xl" />)}
            </div>
          </div>
          <div className="space-y-4">
            <div className="h-8 skeleton rounded w-3/4" />
            <div className="h-6 skeleton rounded w-1/3" />
            <div className="h-4 skeleton rounded w-full" />
            <div className="h-4 skeleton rounded w-2/3" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const images = [product.thumbnail_url, ...(product.images || [])].filter(Boolean) as string[];
  const discount = product.sale_price ? calculateDiscount(product.price, product.sale_price) : 0;
  const specs = product.specifications as Record<string, string> | null;

  return (
    <div className="min-h-screen pt-20">
      {/* Breadcrumb */}
      <div className="container-custom py-4">
        <nav className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-foreground transition-colors">Shop</Link>
          <span>/</span>
          <span className="text-foreground font-medium truncate max-w-xs">{product.name}</span>
        </nav>
      </div>

      <div className="container-custom pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted group cursor-zoom-in" onClick={() => setLightboxOpen(true)}>
              <AnimatePresence mode="wait">
                <motion.div key={activeImage} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="absolute inset-0">
                  <Image src={getImageUrl(images[activeImage] || null)} alt={product.name} fill className="object-contain p-4" priority />
                </motion.div>
              </AnimatePresence>
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-8 h-8 rounded-lg bg-white/80 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center">
                  <ZoomIn className="w-4 h-4" />
                </div>
              </div>
              {discount > 0 && (
                <div className="absolute top-4 left-4 px-2 py-1 rounded-md bg-brand-red text-white text-sm font-bold">
                  -{discount}%
                </div>
              )}
              {images.length > 1 && (
                <>
                  <button onClick={(e) => { e.stopPropagation(); setActiveImage((a) => (a - 1 + images.length) % images.length); }} className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-xl bg-white/80 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white dark:hover:bg-black">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); setActiveImage((a) => (a + 1) % images.length); }} className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-xl bg-white/80 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white dark:hover:bg-black">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImage(i)} className={cn("aspect-square rounded-xl overflow-hidden border-2 transition-all", activeImage === i ? "border-brand-red" : "border-border hover:border-brand-red/50")}>
                    <Image src={getImageUrl(img)} alt={`${product.name} ${i + 1}`} width={80} height={80} className="w-full h-full object-contain p-1" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                {product.is_new_arrival && <span className="px-2 py-0.5 rounded-md bg-blue-500 text-white text-xs font-bold">NEW</span>}
                {product.is_trending && <span className="px-2 py-0.5 rounded-md bg-orange-500 text-white text-xs font-bold">🔥 TRENDING</span>}
                {product.stock === 0 && <span className="px-2 py-0.5 rounded-md bg-gray-500 text-white text-xs font-bold">SOLD OUT</span>}
              </div>
              <h1 className="text-2xl md:text-3xl font-black leading-tight mb-3">{product.name}</h1>

              {/* Rating */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={cn("w-4 h-4", i < Math.floor(product.average_rating) ? "text-amber-400 fill-amber-400" : "text-muted-foreground")} />
                  ))}
                </div>
                <span className="text-sm font-medium">{product.average_rating.toFixed(1)}</span>
                <span className="text-sm text-muted-foreground">({product.review_count} reviews)</span>
                <span className="text-sm text-muted-foreground">• {product.sold_count} sold</span>
              </div>

              {/* Price */}
              <div className="flex items-center gap-4 mb-6">
                <span className="text-3xl font-black">{formatPrice(product.sale_price ?? product.price)}</span>
                {product.sale_price && (
                  <>
                    <span className="text-xl text-muted-foreground line-through">{formatPrice(product.price)}</span>
                    <span className="px-2 py-1 rounded-lg bg-brand-red/10 text-brand-red text-sm font-bold">Save {formatPrice(product.price - product.sale_price)}</span>
                  </>
                )}
              </div>
            </div>

            {product.short_description && (
              <p className="text-muted-foreground leading-relaxed">{product.short_description}</p>
            )}

            {/* Features */}
            {product.features && product.features.length > 0 && (
              <div className="space-y-2">
                {product.features.map((f, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-brand-red flex-shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Stock */}
            <div className="flex items-center gap-2">
              <div className={cn("w-2 h-2 rounded-full", product.stock > 0 ? "bg-green-500" : "bg-red-500")} />
              <span className={cn("text-sm font-medium", product.stock > 0 ? "text-green-600 dark:text-green-400" : "text-red-500")}>
                {product.stock > 0 ? (product.stock <= 5 ? `Only ${product.stock} left in stock!` : "In Stock") : "Out of Stock"}
              </span>
              {product.sku && <span className="text-xs text-muted-foreground ml-auto">SKU: {product.sku}</span>}
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">Quantity</span>
              <div className="flex items-center gap-0 border border-border rounded-xl overflow-hidden">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 flex items-center justify-center hover:bg-muted transition-colors disabled:opacity-40" disabled={quantity <= 1}>
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-semibold">{quantity}</span>
                <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="w-10 h-10 flex items-center justify-center hover:bg-muted transition-colors disabled:opacity-40" disabled={quantity >= product.stock}>
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Actions — mobile: 2-row grid; desktop: single row */}
            {/* Mobile layout */}
            <div className="sm:hidden space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <button onClick={handleAddToCart} disabled={product.stock === 0} className={cn("flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm transition-all", product.stock === 0 ? "bg-muted text-muted-foreground cursor-not-allowed" : "bg-brand-red text-white hover:bg-brand-red-dark hover:shadow-brand-glow")}>
                  <ShoppingCart className="w-4 h-4 flex-shrink-0" />
                  {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
                </button>
                <button onClick={handleBuyNow} disabled={product.stock === 0} className="flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm border-2 border-brand-red text-brand-red hover:bg-brand-red hover:text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                  Buy Now
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => toggleItem(product)} className={cn("h-12 rounded-2xl border-2 flex items-center justify-center gap-2 text-sm font-medium transition-all", isInWishlist(product.id) ? "border-brand-red bg-brand-red/10 text-brand-red" : "border-border hover:border-brand-red/50 hover:text-brand-red")}>
                  <Heart className={cn("w-4 h-4", isInWishlist(product.id) && "fill-current")} />
                  Wishlist
                </button>
                <button onClick={handleShare} className="h-12 rounded-2xl border-2 border-border hover:border-brand-red/50 hover:text-brand-red flex items-center justify-center gap-2 text-sm font-medium transition-all">
                  <Share2 className="w-4 h-4" />
                  Share
                </button>
              </div>
            </div>
            {/* Desktop layout — unchanged */}
            <div className="hidden sm:flex gap-3">
              <button onClick={handleAddToCart} disabled={product.stock === 0} className={cn("flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-base transition-all", product.stock === 0 ? "bg-muted text-muted-foreground cursor-not-allowed" : "bg-brand-red text-white hover:bg-brand-red-dark hover:shadow-brand-glow")}>
                <ShoppingCart className="w-5 h-5" />
                {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
              </button>
              <button onClick={handleBuyNow} disabled={product.stock === 0} className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-base border-2 border-brand-red text-brand-red hover:bg-brand-red hover:text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                Buy Now
              </button>
              <button onClick={() => toggleItem(product)} className={cn("w-14 h-14 rounded-2xl border-2 flex items-center justify-center transition-all", isInWishlist(product.id) ? "border-brand-red bg-brand-red/10 text-brand-red" : "border-border hover:border-brand-red/50 hover:text-brand-red")}>
                <Heart className={cn("w-5 h-5", isInWishlist(product.id) && "fill-current")} />
              </button>
              <button onClick={handleShare} className="w-14 h-14 rounded-2xl border-2 border-border hover:border-brand-red/50 hover:text-brand-red flex items-center justify-center transition-all">
                <Share2 className="w-5 h-5" />
              </button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-border">
              {[
                { icon: Truck, title: "Free Shipping", sub: "Orders over Rs 2,000" },
                { icon: RefreshCw, title: "30-Day Returns", sub: "Hassle free" },
                { icon: Shield, title: "2-Year Warranty", sub: "Manufacturer" },
              ].map(({ icon: Icon, title, sub }) => (
                <div key={title} className="flex flex-col items-center text-center p-3 rounded-xl bg-muted/50">
                  <Icon className="w-5 h-5 text-brand-red mb-1" />
                  <p className="text-xs font-semibold">{title}</p>
                  <p className="text-xs text-muted-foreground">{sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-12">
          <div className="flex gap-1 border-b border-border mb-8 overflow-x-auto no-scrollbar">
            {["description", "specifications", "reviews", "shipping"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn("px-5 py-3 text-sm font-medium capitalize whitespace-nowrap border-b-2 transition-all", activeTab === tab ? "border-brand-red text-brand-red" : "border-transparent text-muted-foreground hover:text-foreground")}
              >
                {tab === "reviews" ? `Reviews (${reviews.length})` : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              {activeTab === "description" && (
                <div className="prose dark:prose-invert max-w-none">
                  <p className="text-muted-foreground leading-relaxed">{product.description || "No description available."}</p>
                  {product.features && product.features.length > 0 && (
                    <div className="mt-6">
                      <h3 className="font-bold text-lg mb-4">Key Features</h3>
                      <ul className="space-y-2">
                        {product.features.map((f, i) => (
                          <li key={i} className="flex items-center gap-3 text-sm">
                            <div className="w-5 h-5 rounded-full bg-brand-red/10 flex items-center justify-center flex-shrink-0">
                              <Check className="w-3 h-3 text-brand-red" />
                            </div>
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "specifications" && (
                <div className="glass-card rounded-2xl overflow-hidden">
                  {specs ? (
                    <table className="w-full text-sm">
                      <tbody>
                        {Object.entries(specs).map(([key, val], i) => (
                          <tr key={key} className={cn("border-b border-border last:border-0", i % 2 === 0 ? "bg-muted/30" : "")}>
                            <td className="px-5 py-3 font-semibold text-foreground w-1/3">{key}</td>
                            <td className="px-5 py-3 text-muted-foreground">{String(val)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="p-6 text-muted-foreground text-sm">No specifications available.</p>
                  )}
                </div>
              )}

              {activeTab === "reviews" && (
                <div className="space-y-8">
                  {/* Rating Summary */}
                  <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row gap-8">
                    <div className="text-center">
                      <div className="text-6xl font-black gradient-text">{product.average_rating.toFixed(1)}</div>
                      <div className="flex items-center justify-center gap-1 my-2">
                        {[...Array(5)].map((_, i) => <Star key={i} className={cn("w-5 h-5", i < Math.floor(product.average_rating) ? "text-amber-400 fill-amber-400" : "text-muted-foreground")} />)}
                      </div>
                      <p className="text-sm text-muted-foreground">{product.review_count} reviews</p>
                    </div>
                    <div className="flex-1 space-y-2">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = reviews.filter((r) => Math.floor(r.rating) === star).length;
                        const pct = reviews.length ? (count / reviews.length) * 100 : 0;
                        return (
                          <div key={star} className="flex items-center gap-3 text-sm">
                            <span className="w-4 text-muted-foreground">{star}</span>
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                            <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
                              <div className="h-full bg-amber-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="w-8 text-muted-foreground text-right">{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Reviews List */}
                  <div className="space-y-4">
                    {reviews.length === 0 ? (
                      <p className="text-muted-foreground text-center py-8">No reviews yet. Be the first to review!</p>
                    ) : (
                      reviews.map((review) => (
                        <div key={review.id} className="glass-card rounded-2xl p-5">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-brand-red/20 flex items-center justify-center text-brand-red font-bold text-sm">
                                {review.reviewer_name[0]}
                              </div>
                              <div>
                                <p className="font-semibold text-sm">{review.reviewer_name}</p>
                                <p className="text-xs text-muted-foreground">{formatDate(review.created_at)}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {review.is_verified_purchase && <span className="text-xs text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full font-medium">✓ Verified</span>}
                              <div className="flex">
                                {[...Array(5)].map((_, i) => <Star key={i} className={cn("w-3.5 h-3.5", i < review.rating ? "text-amber-400 fill-amber-400" : "text-muted-foreground")} />)}
                              </div>
                            </div>
                          </div>
                          {review.title && <p className="font-semibold mb-1 text-sm">{review.title}</p>}
                          <p className="text-sm text-muted-foreground leading-relaxed">{review.content}</p>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Write Review */}
                  <div className="glass-card rounded-2xl p-6">
                    <h3 className="font-bold text-lg mb-5 flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-brand-red" />
                      Write a Review
                    </h3>
                    <form onSubmit={handleReviewSubmit} className="space-y-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">Your Rating</label>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button key={s} type="button" onClick={() => setReviewRating(s)}>
                              <Star className={cn("w-7 h-7 transition-colors", s <= reviewRating ? "text-amber-400 fill-amber-400" : "text-muted-foreground hover:text-amber-300")} />
                            </button>
                          ))}
                        </div>
                      </div>
                      <input value={reviewName} onChange={(e) => setReviewName(e.target.value)} placeholder="Your name" required className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-brand-red/30" />
                      <input value={reviewTitle} onChange={(e) => setReviewTitle(e.target.value)} placeholder="Review title (optional)" className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-brand-red/30" />
                      <textarea value={reviewContent} onChange={(e) => setReviewContent(e.target.value)} placeholder="Share your experience..." required rows={4} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-brand-red/30 resize-none" />
                      <button type="submit" disabled={submittingReview} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-red text-white text-sm font-semibold hover:bg-brand-red-dark disabled:opacity-60 transition-all">
                        <Send className="w-4 h-4" />
                        {submittingReview ? "Submitting..." : "Submit Review"}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {activeTab === "shipping" && (
                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    { icon: Truck, title: "Shipping", items: ["Next day: Karachi, Lahore, Islamabad", "2-3 days: Other major cities", "Free on orders over Rs 2,000", "Same-day available in Karachi"] },
                    { icon: RefreshCw, title: "Returns", items: ["7-day return window", "Original condition required", "Free return pickup", "Replacement within 3-5 days"] },
                    { icon: Shield, title: "Warranty", items: [product.warranty || "Manufacturer warranty included", "Extended warranty available", "Covers manufacturing defects", "Online warranty registration"] },
                    { icon: Package, title: "Packaging", items: ["Premium packaging included", "Eco-friendly materials", "Gift wrap available", "Discreet shipping option"] },
                  ].map(({ icon: Icon, title, items }) => (
                    <div key={title} className="glass-card rounded-2xl p-5">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-9 h-9 rounded-xl bg-brand-red/10 flex items-center justify-center">
                          <Icon className="w-4 h-4 text-brand-red" />
                        </div>
                        <h4 className="font-bold">{title}</h4>
                      </div>
                      <ul className="space-y-2">
                        {items.map((item) => (
                          <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Check className="w-3.5 h-3.5 text-brand-red flex-shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Related Products</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center" onClick={() => setLightboxOpen(false)}>
            <button className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-all">
              <X className="w-5 h-5" />
            </button>
            <button onClick={(e) => { e.stopPropagation(); setActiveImage((a) => (a - 1 + images.length) % images.length); }} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="relative w-full max-w-2xl aspect-square" onClick={(e) => e.stopPropagation()}>
              <Image src={getImageUrl(images[activeImage] || null)} alt={product.name} fill className="object-contain" />
            </div>
            <button onClick={(e) => { e.stopPropagation(); setActiveImage((a) => (a + 1) % images.length); }} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white">
              <ChevronRight className="w-5 h-5" />
            </button>
            <div className="absolute bottom-4 flex gap-2">
              {images.map((_, i) => <button key={i} onClick={(e) => { e.stopPropagation(); setActiveImage(i); }} className={cn("w-2 h-2 rounded-full transition-all", activeImage === i ? "bg-white w-4" : "bg-white/40")} />)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky Purchase Bar (mobile) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 px-4 py-3 bg-background/90 backdrop-blur-xl border-t border-border lg:hidden">
        <div className="grid grid-cols-2 gap-3 max-w-lg mx-auto">
          <button onClick={handleAddToCart} disabled={product.stock === 0} className="flex items-center justify-center gap-2 py-3 rounded-xl bg-brand-red text-white font-bold text-sm disabled:opacity-50">
            <ShoppingCart className="w-4 h-4 flex-shrink-0" />
            Add to Cart
          </button>
          <button onClick={handleBuyNow} disabled={product.stock === 0} className="flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-brand-red text-brand-red font-bold text-sm hover:bg-brand-red hover:text-white transition-all disabled:opacity-40">
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}
