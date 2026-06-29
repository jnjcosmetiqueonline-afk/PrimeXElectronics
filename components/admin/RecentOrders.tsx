"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { formatPrice, formatDate } from "@/lib/utils";
import { ExternalLink } from "lucide-react";

interface Order {
  id: string;
  order_number: string;
  total: number;
  status: string;
  payment_status: string;
  created_at: string;
  profiles?: { full_name: string | null; email: string } | null;
}

interface RecentOrdersProps {
  orders: Order[];
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-500",
  paid: "bg-blue-500/10 text-blue-500",
  processing: "bg-purple-500/10 text-purple-500",
  packed: "bg-indigo-500/10 text-indigo-500",
  shipped: "bg-cyan-500/10 text-cyan-500",
  delivered: "bg-green-500/10 text-green-500",
  cancelled: "bg-red-500/10 text-red-500",
  refunded: "bg-orange-500/10 text-orange-500",
};

export function RecentOrders({ orders }: RecentOrdersProps) {
  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-bold">Recent Orders</h3>
          <p className="text-sm text-muted-foreground">Latest transactions</p>
        </div>
        <Link
          href="/admin/orders"
          className="text-sm text-brand-red hover:underline flex items-center gap-1"
        >
          View all
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>

      {/* Mobile list */}
      <div className="sm:hidden divide-y divide-border -mx-5">
        {orders.length === 0 ? (
          <p className="py-8 text-center text-muted-foreground text-sm">No orders yet</p>
        ) : (
          orders.slice(0, 8).map((order, i) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center justify-between gap-3 px-5 py-3"
            >
              <div className="min-w-0">
                <Link href={`/admin/orders/${order.id}`} className="font-mono text-xs font-bold text-brand-red">
                  #{order.order_number}
                </Link>
                <p className="text-sm truncate text-muted-foreground">
                  {order.profiles?.full_name || order.profiles?.email || "Guest"}
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-bold text-sm">{formatPrice(order.total)}</p>
                <span className={`text-[10px] font-medium capitalize px-1.5 py-0.5 rounded-full ${statusColors[order.status] || "bg-muted text-muted-foreground"}`}>
                  {order.status}
                </span>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left pb-3 font-medium text-muted-foreground">Order</th>
              <th className="text-left pb-3 font-medium text-muted-foreground">Customer</th>
              <th className="text-left pb-3 font-medium text-muted-foreground">Status</th>
              <th className="text-right pb-3 font-medium text-muted-foreground">Total</th>
              <th className="text-right pb-3 font-medium text-muted-foreground">Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-muted-foreground">
                  No orders yet
                </td>
              </tr>
            ) : (
              orders.map((order, i) => (
                <motion.tr
                  key={order.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b border-border/50 hover:bg-muted/50 transition-colors"
                >
                  <td className="py-3">
                    <Link href={`/admin/orders/${order.id}`} className="font-mono font-medium text-xs hover:text-brand-red transition-colors">
                      #{order.order_number}
                    </Link>
                  </td>
                  <td className="py-3 text-muted-foreground">
                    {order.profiles?.full_name || order.profiles?.email || "Guest"}
                  </td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusColors[order.status] || "bg-muted text-muted-foreground"}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 text-right font-medium">{formatPrice(order.total)}</td>
                  <td className="py-3 text-right text-muted-foreground text-xs">{formatDate(order.created_at)}</td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
