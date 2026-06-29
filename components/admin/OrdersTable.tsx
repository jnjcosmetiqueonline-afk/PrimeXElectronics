"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, Eye, ChevronDown } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice, formatDate } from "@/lib/utils";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface OrderItem {
  id: string;
  product_name: string;
  quantity: number;
  total_price: number;
}

interface Order {
  id: string;
  order_number: string;
  total: number;
  status: string;
  payment_status: string;
  created_at: string;
  profiles?: { full_name: string | null; email: string } | null;
  order_items?: OrderItem[];
}

const ALL_STATUSES = [
  "all",
  "pending",
  "paid",
  "processing",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-600",
  paid: "bg-blue-500/10 text-blue-600",
  processing: "bg-purple-500/10 text-purple-600",
  packed: "bg-indigo-500/10 text-indigo-600",
  shipped: "bg-cyan-500/10 text-cyan-600",
  delivered: "bg-green-500/10 text-green-600",
  cancelled: "bg-red-500/10 text-red-600",
  refunded: "bg-orange-500/10 text-orange-600",
};

interface OrdersTableProps {
  orders: Order[];
}

export function OrdersTable({ orders: initialOrders }: OrdersTableProps) {
  const [orders, setOrders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const supabase = createClient();

  const filtered = orders.filter((o) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !search ||
      o.order_number.toLowerCase().includes(q) ||
      o.profiles?.email?.toLowerCase().includes(q) ||
      o.profiles?.full_name?.toLowerCase().includes(q);
    return matchesSearch && (statusFilter === "all" || o.status === statusFilter);
  });

  type OrderStatus = "pending" | "paid" | "processing" | "packed" | "shipped" | "delivered" | "cancelled" | "refunded";
  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    setUpdatingId(orderId);
    const { error } = await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", orderId);

    if (error) {
      toast.error("Failed to update order status");
    } else {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus as OrderStatus } : o))
      );
      toast.success("Order status updated");
    }
    setUpdatingId(null);
  };

  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-border space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search orders..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-muted border border-border text-sm outline-none focus:ring-2 focus:ring-brand-red/30"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {ALL_STATUSES.slice(0, 6).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all flex-shrink-0",
                statusFilter === s
                  ? "bg-brand-red text-white"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* ── Mobile card list (< sm) ── */}
      <div className="sm:hidden divide-y divide-border">
        {filtered.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground text-sm">No orders found</p>
        ) : (
          filtered.map((order) => (
            <div key={order.id} className="p-4">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <Link href={`/admin/orders/${order.id}`} className="font-mono font-bold text-xs text-brand-red">
                    #{order.order_number}
                  </Link>
                  <p className="text-sm font-semibold mt-0.5">{order.profiles?.full_name || "Guest"}</p>
                  <p className="text-xs text-muted-foreground truncate">{order.profiles?.email}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-black text-sm">{formatPrice(order.total)}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{formatDate(order.created_at)}</p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 mt-2">
                <select
                  value={order.status}
                  onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                  disabled={updatingId === order.id}
                  className={cn(
                    "appearance-none px-2 py-1 rounded-lg text-xs font-medium cursor-pointer border-0 outline-none",
                    statusColors[order.status] || "bg-muted text-muted-foreground"
                  )}
                >
                  {ALL_STATUSES.slice(1).map((s) => (
                    <option key={s} value={s} className="bg-background text-foreground capitalize">{s}</option>
                  ))}
                </select>
                <Link href={`/admin/orders/${order.id}`} className="text-xs font-semibold text-brand-red hover:underline flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" /> View
                </Link>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ── Desktop table (sm+) ── */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Order</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Customer</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Items</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Total</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Payment</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-16 text-center text-muted-foreground">
                  No orders found
                </td>
              </tr>
            ) : (
              filtered.map((order, i) => (
                <motion.tr
                  key={order.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="border-b border-border/50 hover:bg-muted/30 transition-colors"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-mono font-medium text-xs hover:text-brand-red transition-colors"
                    >
                      #{order.order_number}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-xs">
                        {order.profiles?.full_name || "Guest"}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {order.profiles?.email}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">
                    {order.order_items?.length || 0} items
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {formatPrice(order.total)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn(
                      "px-2 py-0.5 rounded-full text-xs font-medium capitalize",
                      order.payment_status === "paid"
                        ? "bg-green-500/10 text-green-600"
                        : order.payment_status === "failed"
                        ? "bg-red-500/10 text-red-600"
                        : "bg-yellow-500/10 text-yellow-600"
                    )}>
                      {order.payment_status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="relative">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                        disabled={updatingId === order.id}
                        className={cn(
                          "appearance-none pr-6 pl-2 py-1 rounded-lg text-xs font-medium cursor-pointer border-0 outline-none transition-all",
                          statusColors[order.status] || "bg-muted text-muted-foreground"
                        )}
                      >
                        {ALL_STATUSES.slice(1).map((s) => (
                          <option key={s} value={s} className="bg-background text-foreground capitalize">
                            {s}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-1 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none" />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">
                    {formatDate(order.created_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="p-1.5 rounded-lg hover:bg-muted inline-flex transition-all"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>{/* end hidden sm:block */}

      <div className="p-4 border-t border-border text-sm text-muted-foreground">
        Showing {filtered.length} of {orders.length} orders
      </div>
    </div>
  );
}
