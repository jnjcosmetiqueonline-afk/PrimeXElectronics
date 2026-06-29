"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { CheckCircle, Package, Truck, MapPin, ArrowRight, ShoppingBag } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice, formatDate, getImageUrl } from "@/lib/utils";
import type { Order, OrderItem } from "@/types";

export default function OrderConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const supabase = createClient();
  const [order, setOrder] = useState<Order | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: o } = await supabase.from("orders").select("*").eq("id", id).single();
      const { data: i } = await supabase.from("order_items").select("*").eq("order_id", id);
      setOrder(o);
      setItems(i || []);
      setLoading(false);
    }
    load();
  }, [id, supabase]);

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-brand-red border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center text-center">
        <div>
          <h2 className="text-2xl font-bold mb-4">Order not found</h2>
          <Link href="/shop" className="btn-primary">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  const address = order.shipping_address as Record<string, string>;

  return (
    <div className="min-h-screen pt-20 pb-10">
      <div className="container-custom py-10 max-w-3xl">
        {/* Success Animation */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-green-500/10 border-4 border-green-500/20 mb-6"
          >
            <CheckCircle className="w-12 h-12 text-green-500" />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h1 className="text-3xl font-black mb-2">Order Confirmed!</h1>
            <p className="text-muted-foreground">Thank you for your purchase. We&apos;ll send you updates via email.</p>
          </motion.div>
        </div>

        {/* Order Details */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="space-y-4">
          {/* Order Header */}
          <div className="glass-card rounded-2xl p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Order Number</p>
                <p className="font-bold text-brand-red">{order.order_number}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Date</p>
                <p className="font-semibold text-sm">{formatDate(order.created_at)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Status</p>
                <span className="px-2 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold capitalize">{order.status}</span>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Total</p>
                <p className="font-black gradient-text">{formatPrice(order.total)}</p>
              </div>
            </div>
          </div>

          {/* Tracking Steps */}
          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-bold mb-5 flex items-center gap-2">
              <Truck className="w-4 h-4 text-brand-red" /> Order Tracking
            </h3>
            <div className="flex items-center justify-between relative">
              <div className="absolute top-5 left-0 right-0 h-0.5 bg-border" />
              <div className="absolute top-5 left-0 h-0.5 bg-brand-red transition-all" style={{ width: order.status === "delivered" ? "100%" : order.status === "shipped" ? "66%" : order.status === "processing" || order.status === "packed" ? "33%" : "5%" }} />
              {["Placed", "Processing", "Shipped", "Delivered"].map((s, i) => (
                <div key={s} className="relative flex flex-col items-center z-10">
                  <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center bg-background ${i === 0 ? "border-brand-red bg-brand-red text-white" : "border-border"}`}>
                    {i === 0 ? <CheckCircle className="w-5 h-5" /> : <span className="text-xs font-bold">{i + 1}</span>}
                  </div>
                  <span className="text-xs mt-2 text-muted-foreground font-medium">{s}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Items */}
          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Package className="w-4 h-4 text-brand-red" /> Items Ordered
            </h3>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                    {item.product_image ? (
                      <Image src={getImageUrl(item.product_image)} alt={item.product_name} width={48} height={48} className="w-full h-full object-contain p-1" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><Package className="w-5 h-5 text-muted-foreground" /></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium line-clamp-1">{item.product_name}</p>
                    <p className="text-xs text-muted-foreground">Qty: {item.quantity} · {item.product_sku && `SKU: ${item.product_sku}`}</p>
                  </div>
                  <p className="text-sm font-bold">{formatPrice(item.total_price)}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-border space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>Shipping</span><span>{order.shipping_cost === 0 ? "FREE" : formatPrice(order.shipping_cost)}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>Tax</span><span>{formatPrice(order.tax)}</span></div>
              <div className="flex justify-between font-black text-base pt-1 border-t border-border"><span>Total</span><span className="gradient-text">{formatPrice(order.total)}</span></div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-brand-red" /> Shipping To
            </h3>
            <div className="text-sm text-muted-foreground space-y-1">
              <p className="font-semibold text-foreground">{address.firstName} {address.lastName}</p>
              <p>{address.address1}{address.address2 && `, ${address.address2}`}</p>
              <p>{address.city}, {address.state} {address.postalCode}</p>
              <p>{address.country}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/account/orders" className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-border font-semibold hover:bg-muted transition-all text-sm">
              <Package className="w-4 h-4" /> View All Orders
            </Link>
            <Link href="/shop" className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-brand-red text-white font-bold hover:bg-brand-red-dark transition-all text-sm">
              <ShoppingBag className="w-4 h-4" /> Continue Shopping
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
