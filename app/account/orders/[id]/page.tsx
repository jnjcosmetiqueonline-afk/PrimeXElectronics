"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Package, ArrowLeft, MapPin, Truck, CheckCircle, Clock, XCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Order, OrderItem } from "@/types";
import { formatPrice, formatDate, getImageUrl } from "@/lib/utils";
import { cn } from "@/lib/utils";

const STATUS_CONFIG = [
  { key: "pending", label: "Order Placed", icon: Clock },
  { key: "processing", label: "Processing", icon: Package },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle },
];

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const supabase = createClient();
  const [order, setOrder] = useState<Order | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [{ data: o }, { data: i }] = await Promise.all([
        supabase.from("orders").select("*").eq("id", id).single(),
        supabase.from("order_items").select("*").eq("order_id", id),
      ]);
      setOrder(o); setItems(i || []);
      setLoading(false);
    }
    load();
  }, [id, supabase]);

  if (loading) return <div className="space-y-4">{[1,2,3].map(i=><div key={i} className="h-24 skeleton rounded-2xl"/>)}</div>;
  if (!order) return <div className="text-center py-16"><p>Order not found</p><Link href="/account/orders" className="btn-primary mt-4 inline-block">Back to Orders</Link></div>;

  const address = order.shipping_address as Record<string, string>;
  const statusIndex = STATUS_CONFIG.findIndex((s) => s.key === order.status);
  const adjustedIndex = ["cancelled", "refunded"].includes(order.status) ? -1 : statusIndex;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/account/orders" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to orders
        </Link>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-2xl font-black">Order {order.order_number}</h2>
            <p className="text-muted-foreground text-sm">{formatDate(order.created_at)}</p>
          </div>
          <div>
            <span className={cn("px-3 py-1.5 rounded-full text-sm font-bold capitalize",
              order.status === "delivered" ? "bg-green-500/10 text-green-600 dark:text-green-400" :
              order.status === "cancelled" ? "bg-red-500/10 text-red-500" :
              "bg-amber-500/10 text-amber-600 dark:text-amber-400"
            )}>
              {order.status}
            </span>
          </div>
        </div>
      </div>

      {/* Tracking */}
      {!["cancelled", "refunded"].includes(order.status) && (
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-bold mb-5">Order Tracking</h3>
          <div className="flex items-center justify-between relative">
            <div className="absolute top-5 left-0 right-0 h-0.5 bg-border" />
            <div className="absolute top-5 left-0 h-0.5 bg-brand-red transition-all" style={{ width: `${adjustedIndex >= 0 ? (adjustedIndex / (STATUS_CONFIG.length - 1)) * 100 : 0}%` }} />
            {STATUS_CONFIG.map(({ key, label, icon: Icon }, i) => (
              <div key={key} className="relative flex flex-col items-center z-10 flex-1">
                <div className={cn("w-10 h-10 rounded-full border-2 flex items-center justify-center bg-background transition-all",
                  i <= adjustedIndex ? "border-brand-red bg-brand-red text-white" : "border-border text-muted-foreground"
                )}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={cn("text-xs mt-2 font-medium text-center", i <= adjustedIndex ? "text-brand-red" : "text-muted-foreground")}>{label}</span>
              </div>
            ))}
          </div>
          {order.tracking_number && (
            <p className="mt-4 text-sm text-muted-foreground">Tracking: <span className="font-mono font-bold text-foreground">{order.tracking_number}</span></p>
          )}
        </div>
      )}

      {/* Items */}
      <div className="glass-card rounded-2xl p-6">
        <h3 className="font-bold mb-4">Items</h3>
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-xl bg-muted overflow-hidden flex-shrink-0">
                <Image src={getImageUrl(item.product_image)} alt={item.product_name} width={56} height={56} className="w-full h-full object-contain p-1" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm line-clamp-1">{item.product_name}</p>
                <p className="text-xs text-muted-foreground">Qty: {item.quantity} · {formatPrice(item.unit_price)} each</p>
              </div>
              <p className="font-bold text-sm">{formatPrice(item.total_price)}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-border space-y-1.5 text-sm">
          <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
          <div className="flex justify-between text-muted-foreground"><span>Shipping</span><span>{order.shipping_cost === 0 ? "FREE" : formatPrice(order.shipping_cost)}</span></div>
          <div className="flex justify-between text-muted-foreground"><span>Tax</span><span>{formatPrice(order.tax)}</span></div>
          {order.discount > 0 && <div className="flex justify-between text-green-500"><span>Discount</span><span>-{formatPrice(order.discount)}</span></div>}
          <div className="flex justify-between font-black text-base pt-1 border-t border-border"><span>Total</span><span className="gradient-text">{formatPrice(order.total)}</span></div>
        </div>
      </div>

      {/* Address */}
      <div className="glass-card rounded-2xl p-6">
        <h3 className="font-bold mb-3 flex items-center gap-2"><MapPin className="w-4 h-4 text-brand-red" />Shipping Address</h3>
        <div className="text-sm text-muted-foreground space-y-1">
          <p className="font-semibold text-foreground">{address.firstName} {address.lastName}</p>
          <p>{address.address1}{address.address2 && `, ${address.address2}`}</p>
          <p>{address.city}, {address.state} {address.postalCode}</p>
          <p>{address.country}</p>
        </div>
      </div>
    </div>
  );
}
