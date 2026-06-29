"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Package, ChevronRight, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Order } from "@/types";
import { formatPrice, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  paid: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  processing: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  packed: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
  shipped: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  delivered: "bg-green-500/10 text-green-600 dark:text-green-400",
  cancelled: "bg-red-500/10 text-red-600 dark:text-red-400",
  refunded: "bg-gray-500/10 text-gray-600 dark:text-gray-400",
};

export default function OrdersPage() {
  const supabase = createClient();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      setOrders(data || []);
      setLoading(false);
    }
    load();
  }, [supabase]);

  const filtered = orders.filter((o) =>
    o.order_number.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black mb-1">My Orders</h2>
          <p className="text-muted-foreground text-sm">{orders.length} orders placed</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search orders..." className="pl-9 pr-4 py-2 rounded-xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-brand-red/30" />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="h-24 skeleton rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-bold text-lg mb-2">{search ? "No orders found" : "No orders yet"}</h3>
          <p className="text-muted-foreground text-sm mb-6">
            {search ? "Try a different search term" : "Start shopping to see your orders here."}
          </p>
          {!search && <Link href="/shop" className="btn-primary">Start Shopping</Link>}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order, i) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link href={`/account/orders/${order.id}`} className="glass-card rounded-2xl p-5 flex items-center gap-4 hover:border-brand-red/20 transition-all group block">
                <div className="w-12 h-12 rounded-xl bg-brand-red/10 flex items-center justify-center flex-shrink-0">
                  <Package className="w-6 h-6 text-brand-red" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1 flex-wrap">
                    <span className="font-bold text-sm">{order.order_number}</span>
                    <span className={cn("px-2 py-0.5 rounded-full text-xs font-bold capitalize", STATUS_STYLES[order.status] || STATUS_STYLES.pending)}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{formatDate(order.created_at)}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-black text-sm gradient-text">{formatPrice(order.total)}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-brand-red group-hover:translate-x-1 transition-all" />
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
