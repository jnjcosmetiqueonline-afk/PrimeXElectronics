"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import {
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  Star,
  Flame,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice, getImageUrl } from "@/lib/utils";
import type { Product } from "@/types";
import { cn } from "@/lib/utils";

interface ProductWithRelations extends Product {
  categories?: { name: string } | null;
  brands?: { name: string } | null;
}

interface ProductsTableProps {
  products: ProductWithRelations[];
}

const statusColors: Record<string, string> = {
  published: "bg-green-500/10 text-green-500",
  draft: "bg-yellow-500/10 text-yellow-500",
  archived: "bg-gray-500/10 text-gray-500",
};

export function ProductsTable({ products: initialProducts }: ProductsTableProps) {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const supabase = createClient();

  const filtered = products.filter((p) => {
    const matchesSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selected.size === filtered.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((p) => p.id)));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete product");
    } else {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast.success("Product deleted");
    }
    setOpenMenu(null);
  };

  const handleToggleStatus = async (product: ProductWithRelations) => {
    const newStatus = product.status === "published" ? "draft" : "published";
    const { error } = await supabase
      .from("products")
      .update({ status: newStatus })
      .eq("id", product.id);
    if (error) {
      toast.error("Failed to update status");
    } else {
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, status: newStatus as "published" | "draft" | "archived" } : p))
      );
      toast.success(`Product ${newStatus}`);
    }
    setOpenMenu(null);
  };

  const handleDuplicate = async (product: ProductWithRelations) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, created_at, updated_at, categories, brands, ...rest } = product;
    const { error } = await supabase.from("products").insert({
      ...rest,
      name: `${product.name} (Copy)`,
      slug: `${product.slug}-copy-${Date.now()}`,
      status: "draft" as const,
      average_rating: 0,
      review_count: 0,
      sold_count: 0,
    });
    if (error) {
      toast.error("Failed to duplicate product");
    } else {
      toast.success("Product duplicated as draft");
      window.location.reload();
    }
    setOpenMenu(null);
  };

  const toggleFlag = async (product: ProductWithRelations, flag: "is_featured" | "is_trending" | "is_new_arrival") => {
    const patch: Record<string, boolean> = { [flag]: !product[flag] };
    const { error } = await supabase
      .from("products")
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .update(patch as any)
      .eq("id", product.id);
    if (!error) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, [flag]: !p[flag] } : p
        )
      );
    }
  };

  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      {/* Filters Bar */}
      <div className="p-4 border-b border-border flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-muted border border-border text-sm outline-none focus:ring-2 focus:ring-brand-red/30"
          />
        </div>

        <div className="flex items-center gap-2">
          {["all", "published", "draft", "archived"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all",
                statusFilter === s
                  ? "bg-brand-red text-white"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {s}
            </button>
          ))}
        </div>

        {selected.size > 0 && (
          <span className="ml-auto text-sm text-muted-foreground">
            {selected.size} selected
          </span>
        )}
      </div>

      {/* ── Mobile card list (< sm) ── */}
      <div className="sm:hidden divide-y divide-border">
        {filtered.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground text-sm">No products found</p>
        ) : (
          filtered.map((product) => (
            <div key={product.id} className="flex items-center gap-3 p-4">
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-muted flex-shrink-0">
                <Image src={getImageUrl(product.thumbnail_url)} alt={product.name} width={48} height={48} className="object-cover w-full h-full" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">{product.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs font-bold text-brand-red">{formatPrice(product.sale_price ?? product.price)}</span>
                  <span className={cn("px-1.5 py-0.5 rounded-full text-[10px] font-medium capitalize", statusColors[product.status])}>
                    {product.status}
                  </span>
                  <span className={cn("text-[10px] font-bold", product.stock === 0 ? "text-red-500" : product.stock <= 5 ? "text-orange-500" : "text-green-500")}>
                    {product.stock} in stock
                  </span>
                </div>
              </div>
              <div className="relative flex-shrink-0">
                <button onClick={() => setOpenMenu(openMenu === product.id ? null : product.id)} className="p-2 rounded-lg hover:bg-muted transition-colors">
                  <MoreHorizontal className="w-4 h-4" />
                </button>
                <AnimatePresence>
                  {openMenu === product.id && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -5 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -5 }}
                      className="absolute right-0 top-full mt-1 w-44 glass-card rounded-xl shadow-premium z-20 overflow-hidden"
                    >
                      <div className="p-1">
                        <Link href={`/admin/products/${product.id}/edit`} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-muted transition-all" onClick={() => setOpenMenu(null)}>
                          <Edit className="w-3.5 h-3.5" /> Edit
                        </Link>
                        <button onClick={() => handleToggleStatus(product)} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-muted transition-all">
                          {product.status === "published" ? <><EyeOff className="w-3.5 h-3.5" />Unpublish</> : <><Eye className="w-3.5 h-3.5" />Publish</>}
                        </button>
                        <button onClick={() => handleDuplicate(product)} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-muted transition-all">
                          <Copy className="w-3.5 h-3.5" /> Duplicate
                        </button>
                        <hr className="my-1 border-border" />
                        <button onClick={() => handleDelete(product.id)} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-destructive hover:bg-destructive/10 transition-all">
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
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
              <th className="px-4 py-3 text-left">
                <input
                  type="checkbox"
                  checked={selected.size === filtered.length && filtered.length > 0}
                  onChange={toggleSelectAll}
                  className="rounded"
                />
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Product
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Category
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Price
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Stock
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Status
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Flags
              </th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-16 text-center text-muted-foreground"
                >
                  <Package className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p>No products found</p>
                  <Link
                    href="/admin/products/new"
                    className="text-brand-red hover:underline text-sm mt-1 inline-block"
                  >
                    Add your first product
                  </Link>
                </td>
              </tr>
            ) : (
              filtered.map((product) => (
                <tr
                  key={product.id}
                  className={cn(
                    "border-b border-border/50 hover:bg-muted/30 transition-colors",
                    selected.has(product.id) && "bg-brand-red/5"
                  )}
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selected.has(product.id)}
                      onChange={() => toggleSelect(product.id)}
                      className="rounded"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                        <Image
                          src={getImageUrl(product.thumbnail_url)}
                          alt={product.name}
                          width={40}
                          height={40}
                          className="object-cover w-full h-full"
                        />
                      </div>
                      <div>
                        <p className="font-medium leading-tight line-clamp-1">
                          {product.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          SKU: {product.sku || "—"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">
                    {product.categories?.name || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <span className="font-medium">
                        {formatPrice(product.sale_price ?? product.price)}
                      </span>
                      {product.sale_price && (
                        <span className="text-xs text-muted-foreground line-through ml-1">
                          {formatPrice(product.price)}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "font-medium",
                        product.stock === 0
                          ? "text-red-500"
                          : product.stock <= 5
                          ? "text-orange-500"
                          : "text-green-500"
                      )}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-full text-xs font-medium capitalize",
                        statusColors[product.status] || "bg-muted text-muted-foreground"
                      )}
                    >
                      {product.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => toggleFlag(product, "is_featured")}
                        className={cn(
                          "p-1 rounded transition-colors",
                          product.is_featured ? "text-amber-400" : "text-muted-foreground hover:text-amber-400"
                        )}
                        title="Featured"
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => toggleFlag(product, "is_trending")}
                        className={cn(
                          "p-1 rounded transition-colors",
                          product.is_trending ? "text-orange-500" : "text-muted-foreground hover:text-orange-500"
                        )}
                        title="Trending"
                      >
                        <Flame className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => toggleFlag(product, "is_new_arrival")}
                        className={cn(
                          "p-1 rounded transition-colors",
                          product.is_new_arrival ? "text-blue-500" : "text-muted-foreground hover:text-blue-500"
                        )}
                        title="New Arrival"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="relative flex justify-end">
                      <button
                        onClick={() =>
                          setOpenMenu(openMenu === product.id ? null : product.id)
                        }
                        className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>

                      <AnimatePresence>
                        {openMenu === product.id && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: -5 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -5 }}
                            className="absolute right-0 top-full mt-1 w-44 glass-card rounded-xl shadow-premium z-20 overflow-hidden"
                          >
                            <div className="p-1">
                              <Link
                                href={`/admin/products/${product.id}/edit`}
                                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-muted transition-all"
                                onClick={() => setOpenMenu(null)}
                              >
                                <Edit className="w-3.5 h-3.5" />
                                Edit
                              </Link>
                              <button
                                onClick={() => handleToggleStatus(product)}
                                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-muted transition-all"
                              >
                                {product.status === "published" ? (
                                  <>
                                    <EyeOff className="w-3.5 h-3.5" />
                                    Unpublish
                                  </>
                                ) : (
                                  <>
                                    <Eye className="w-3.5 h-3.5" />
                                    Publish
                                  </>
                                )}
                              </button>
                              <button
                                onClick={() => handleDuplicate(product)}
                                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-muted transition-all"
                              >
                                <Copy className="w-3.5 h-3.5" />
                                Duplicate
                              </button>
                              <Link
                                href={`/product/${product.slug}`}
                                target="_blank"
                                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-muted transition-all"
                                onClick={() => setOpenMenu(null)}
                              >
                                <Eye className="w-3.5 h-3.5" />
                                Preview
                              </Link>
                              <hr className="my-1 border-border" />
                              <button
                                onClick={() => handleDelete(product.id)}
                                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-destructive hover:bg-destructive/10 transition-all"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>{/* end hidden sm:block */}

      {/* Pagination placeholder */}
      <div className="p-4 border-t border-border flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Showing {filtered.length} of {products.length} products
        </span>
      </div>
    </div>
  );
}

function Package(props: React.ComponentProps<typeof Search>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m7.5 4.27 9 5.15" />
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <path d="m3.3 7 8.7 5 8.7-5" />
      <path d="M12 22V12" />
    </svg>
  );
}
