"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Minus, Plus, Trash2, Heart, ShoppingBag, ArrowRight, Tag, Truck, X } from "lucide-react";
import { useCartStore } from "@/hooks/useCartStore";
import { useWishlistStore } from "@/hooks/useWishlistStore";
import { formatPrice, getImageUrl } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const SHIPPING_COST = 150;
const FREE_SHIPPING_THRESHOLD = 2000;

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, getSubtotal, savedItems, saveForLater, moveToCart } = useCartStore();
  const { toggleItem } = useWishlistStore();
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponLoading, setCouponLoading] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const supabase = createClient();

  const subtotal = getSubtotal();
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const total = subtotal - discount + shipping;

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    const { data } = await supabase.from("coupons").select("*").eq("code", couponCode.toUpperCase()).eq("is_active", true).single();
    if (!data) {
      toast.error("Invalid or expired coupon code");
    } else if (data.min_order_amount && subtotal < data.min_order_amount) {
      toast.error(`Minimum order of ${formatPrice(data.min_order_amount)} required`);
    } else {
      const discountAmount = data.type === "percentage" ? (subtotal * data.value) / 100 : data.value;
      setDiscount(discountAmount);
      setAppliedCoupon(couponCode.toUpperCase());
      toast.success(`Coupon applied! You saved ${formatPrice(discountAmount)}`);
    }
    setCouponLoading(false);
  };

  if (items.length === 0 && savedItems.length === 0) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300 }} className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-10 h-10 text-muted-foreground" />
          </motion.div>
          <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-2xl font-bold mb-3">Your cart is empty</motion.h2>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-muted-foreground mb-8">Discover amazing products and start adding them to your cart.</motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Link href="/shop" className="btn-primary">Start Shopping</Link>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-10">
      <div className="container-custom py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-black">Shopping Cart <span className="text-muted-foreground text-xl font-normal">({items.length})</span></h1>
          {items.length > 0 && (
            <button onClick={clearCart} className="text-sm text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1">
              <Trash2 className="w-4 h-4" /> Clear cart
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.product.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="glass-card rounded-2xl p-4 flex gap-4"
                >
                  <Link href={`/product/${item.product.slug}`} className="w-24 h-24 rounded-xl overflow-hidden bg-muted flex-shrink-0 block">
                    <Image src={getImageUrl(item.product.thumbnail_url)} alt={item.product.name} width={96} height={96} className="w-full h-full object-contain p-2" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/product/${item.product.slug}`} className="font-semibold text-sm hover:text-brand-red transition-colors line-clamp-2 block mb-1">
                      {item.product.name}
                    </Link>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="font-bold text-brand-red">{formatPrice(item.product.sale_price ?? item.product.price)}</span>
                      {item.product.sale_price && <span className="text-xs text-muted-foreground line-through">{formatPrice(item.product.price)}</span>}
                    </div>
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-0 border border-border rounded-xl overflow-hidden">
                        <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="w-8 h-8 flex items-center justify-center hover:bg-muted transition-colors text-sm">
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-10 text-center text-sm font-semibold">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} disabled={item.quantity >= item.product.stock} className="w-8 h-8 flex items-center justify-center hover:bg-muted transition-colors text-sm disabled:opacity-40">
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => saveForLater(item.product.id)} className="p-1.5 rounded-lg text-muted-foreground hover:text-brand-red hover:bg-brand-red/5 transition-all" title="Save for later">
                          <Heart className="w-4 h-4" />
                        </button>
                        <button onClick={() => removeItem(item.product.id)} className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-all" title="Remove">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold">{formatPrice((item.product.sale_price ?? item.product.price) * item.quantity)}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Saved for later */}
            {savedItems.length > 0 && (
              <div className="mt-6">
                <h3 className="font-semibold text-lg mb-4 text-muted-foreground">Saved for Later ({savedItems.length})</h3>
                <div className="space-y-3">
                  {savedItems.map((item) => (
                    <div key={item.product.id} className="glass-card rounded-2xl p-4 flex gap-4 opacity-75">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-muted flex-shrink-0">
                        <Image src={getImageUrl(item.product.thumbnail_url)} alt={item.product.name} width={64} height={64} className="w-full h-full object-contain p-1" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm line-clamp-1 mb-1">{item.product.name}</p>
                        <p className="text-sm font-bold text-brand-red mb-2">{formatPrice(item.product.sale_price ?? item.product.price)}</p>
                        <button onClick={() => moveToCart(item.product.id)} className="text-xs text-brand-red hover:underline font-medium">Move to cart</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="space-y-4">
            {/* Coupon */}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Tag className="w-4 h-4 text-brand-red" />
                Coupon Code
              </h3>
              {appliedCoupon ? (
                <div className="flex items-center justify-between p-3 rounded-xl bg-green-500/10 border border-green-500/20">
                  <div>
                    <p className="text-sm font-bold text-green-600 dark:text-green-400">{appliedCoupon}</p>
                    <p className="text-xs text-muted-foreground">Saving {formatPrice(discount)}</p>
                  </div>
                  <button onClick={() => { setAppliedCoupon(null); setDiscount(0); setCouponCode(""); }} className="text-muted-foreground hover:text-destructive">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === "Enter" && applyCoupon()}
                    placeholder="Enter coupon code"
                    className="flex-1 px-3 py-2 rounded-xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-brand-red/30 uppercase"
                  />
                  <button onClick={applyCoupon} disabled={couponLoading || !couponCode} className="px-4 py-2 rounded-xl bg-brand-red text-white text-sm font-semibold hover:bg-brand-red-dark disabled:opacity-50 transition-all">
                    {couponLoading ? "..." : "Apply"}
                  </button>
                </div>
              )}
            </div>

            {/* Summary */}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="font-bold mb-5">Order Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                  <span className="font-medium">{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600 dark:text-green-400">
                    <span>Discount ({appliedCoupon})</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  {shipping === 0 ? (
                    <span className="text-green-600 dark:text-green-400 font-medium">FREE</span>
                  ) : (
                    <span className="font-medium">{formatPrice(shipping)}</span>
                  )}
                </div>
                {shipping > 0 && (
                  <div className="p-3 rounded-xl bg-brand-red/5 border border-brand-red/10 text-xs">
                    <div className="flex items-center gap-2 text-brand-red mb-1">
                      <Truck className="w-3.5 h-3.5" />
                      <span className="font-semibold">Add {formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} more for free shipping!</span>
                    </div>
                    <div className="w-full bg-brand-red/10 rounded-full h-1.5">
                      <div className="bg-brand-red rounded-full h-1.5 transition-all" style={{ width: `${Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100)}%` }} />
                    </div>
                  </div>
                )}
                <div className="border-t border-border pt-3 flex justify-between">
                  <span className="font-bold text-base">Total</span>
                  <span className="font-black text-xl gradient-text">{formatPrice(total)}</span>
                </div>
              </div>

              <Link href="/checkout" className="mt-5 w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-brand-red text-white font-bold text-base hover:bg-brand-red-dark hover:shadow-brand-glow transition-all">
                Proceed to Checkout
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="/shop" className="mt-3 w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-border text-sm font-medium hover:bg-muted transition-all">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
