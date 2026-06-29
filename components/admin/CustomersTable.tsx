"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, Ban, Trash2, Eye, CheckCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { formatDate, getImageUrl } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { Profile } from "@/types";

interface CustomersTableProps {
  customers: Profile[];
}

export function CustomersTable({ customers: initialCustomers }: CustomersTableProps) {
  const [customers, setCustomers] = useState(initialCustomers);
  const [search, setSearch] = useState("");
  const supabase = createClient();

  const filtered = customers.filter((c) => {
    const q = search.toLowerCase();
    return (
      !search ||
      c.email.toLowerCase().includes(q) ||
      c.full_name?.toLowerCase().includes(q)
    );
  });

  const handleToggleSuspend = async (id: string, suspended: boolean) => {
    const { error } = await supabase
      .from("profiles")
      .update({ is_suspended: !suspended })
      .eq("id", id);
    if (!error) {
      setCustomers((prev) =>
        prev.map((c) => (c.id === id ? { ...c, is_suspended: !suspended } : c))
      );
      toast.success(suspended ? "Customer unsuspended" : "Customer suspended");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this customer? This action cannot be undone.")) return;
    const { error } = await supabase.auth.admin.deleteUser(id);
    if (!error) {
      setCustomers((prev) => prev.filter((c) => c.id !== id));
      toast.success("Customer deleted");
    } else {
      toast.error("Failed to delete customer");
    }
  };

  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-border">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-muted border border-border text-sm outline-none focus:ring-2 focus:ring-brand-red/30"
          />
        </div>
      </div>

      {/* ── Mobile card list (< sm) ── */}
      <div className="sm:hidden divide-y divide-border">
        {filtered.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground text-sm">No customers found</p>
        ) : (
          filtered.map((customer) => (
            <div key={customer.id} className={cn("flex items-center gap-3 p-4", customer.is_suspended && "opacity-60")}>
              <div className="w-10 h-10 rounded-full overflow-hidden bg-brand-red/10 flex items-center justify-center flex-shrink-0">
                {customer.avatar_url ? (
                  <Image src={getImageUrl(customer.avatar_url)} alt={customer.full_name || ""} width={40} height={40} className="object-cover" />
                ) : (
                  <span className="text-brand-red font-bold text-sm">
                    {(customer.full_name || customer.email)[0].toUpperCase()}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">{customer.full_name || "—"}</p>
                <p className="text-xs text-muted-foreground truncate">{customer.email}</p>
              </div>
              <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-medium flex-shrink-0", customer.is_suspended ? "bg-red-500/10 text-red-500" : "bg-green-500/10 text-green-500")}>
                {customer.is_suspended ? "Suspended" : "Active"}
              </span>
              <div className="flex items-center gap-0.5 flex-shrink-0">
                <button onClick={() => handleToggleSuspend(customer.id, customer.is_suspended ?? false)} className={cn("p-1.5 rounded-lg transition-all", customer.is_suspended ? "text-muted-foreground hover:text-green-500 hover:bg-green-500/10" : "text-muted-foreground hover:text-orange-500 hover:bg-orange-500/10")}>
                  {customer.is_suspended ? <CheckCircle className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                </button>
                <button onClick={() => handleDelete(customer.id)} className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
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
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Customer</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Email</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Phone</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Joined</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-16 text-center text-muted-foreground">
                  No customers found
                </td>
              </tr>
            ) : (
              filtered.map((customer, i) => (
                <motion.tr
                  key={customer.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className={cn(
                    "border-b border-border/50 hover:bg-muted/30 transition-colors",
                    customer.is_suspended && "opacity-60"
                  )}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full overflow-hidden bg-brand-red/10 flex items-center justify-center flex-shrink-0">
                        {customer.avatar_url ? (
                          <Image
                            src={getImageUrl(customer.avatar_url)}
                            alt={customer.full_name || ""}
                            width={36}
                            height={36}
                            className="object-cover"
                          />
                        ) : (
                          <span className="text-brand-red font-bold text-sm">
                            {(customer.full_name || customer.email)[0].toUpperCase()}
                          </span>
                        )}
                      </div>
                      <span className="font-medium">
                        {customer.full_name || "—"}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {customer.email}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {customer.phone || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn(
                      "px-2 py-0.5 rounded-full text-xs font-medium",
                      customer.is_suspended
                        ? "bg-red-500/10 text-red-500"
                        : "bg-green-500/10 text-green-500"
                    )}>
                      {customer.is_suspended ? "Suspended" : "Active"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">
                    {formatDate(customer.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/customers/${customer.id}`}
                        className="p-1.5 rounded-lg hover:bg-muted transition-all"
                        title="View"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleToggleSuspend(customer.id, customer.is_suspended)}
                        className={cn(
                          "p-1.5 rounded-lg transition-all",
                          customer.is_suspended
                            ? "hover:bg-green-500/10 text-muted-foreground hover:text-green-500"
                            : "hover:bg-orange-500/10 text-muted-foreground hover:text-orange-500"
                        )}
                        title={customer.is_suspended ? "Unsuspend" : "Suspend"}
                      >
                        {customer.is_suspended ? (
                          <CheckCircle className="w-4 h-4" />
                        ) : (
                          <Ban className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => handleDelete(customer.id)}
                        className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>{/* end hidden sm:block */}

      <div className="p-4 border-t border-border text-sm text-muted-foreground">
        {filtered.length} of {customers.length} customers
      </div>
    </div>
  );
}
