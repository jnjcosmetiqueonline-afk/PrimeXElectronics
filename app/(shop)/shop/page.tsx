"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  SlidersHorizontal, X, ChevronDown, Search, Grid3X3, List, Filter
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ProductCard } from "@/components/shared/ProductCard";
import type { Product, Category, Brand } from "@/types";
import { cn, formatPrice } from "@/lib/utils";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "popular", label: "Most Popular" },
];

const PAGE_SIZE = 20;

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const supabase = createClient();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    brand: searchParams.get("brand") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    rating: searchParams.get("rating") || "",
    availability: searchParams.get("availability") || "",
    filter: searchParams.get("filter") || "",
    sort: searchParams.get("sort") || "newest",
    page: Number(searchParams.get("page") || 1),
  });

  useEffect(() => {
    supabase.from("categories").select("*").eq("is_active", true).order("sort_order").then(({ data }) => setCategories(data || []));
    supabase.from("brands").select("*").order("name").then(({ data }) => setBrands(data || []));
  }, [supabase]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    let query = supabase.from("products").select("*", { count: "exact" }).eq("status", "published");

    if (filters.search) query = query.ilike("name", `%${filters.search}%`);
    if (filters.category) query = query.eq("category_id", filters.category);
    if (filters.brand) query = query.eq("brand_id", filters.brand);
    if (filters.minPrice) query = query.gte("price", Number(filters.minPrice));
    if (filters.maxPrice) query = query.lte("price", Number(filters.maxPrice));
    if (filters.rating) query = query.gte("average_rating", Number(filters.rating));
    if (filters.availability === "in_stock") query = query.gt("stock", 0);
    if (filters.filter === "new") query = query.eq("is_new_arrival", true);
    if (filters.filter === "trending") query = query.eq("is_trending", true);
    if (filters.filter === "top-rated") query = query.eq("is_top_rated", true);
    if (filters.filter === "featured") query = query.eq("is_featured", true);
    if (filters.filter === "sale") query = query.not("sale_price", "is", null);

    if (filters.sort === "price_asc") query = query.order("price", { ascending: true });
    else if (filters.sort === "price_desc") query = query.order("price", { ascending: false });
    else if (filters.sort === "rating") query = query.order("average_rating", { ascending: false });
    else if (filters.sort === "popular") query = query.order("sold_count", { ascending: false });
    else query = query.order("created_at", { ascending: false });

    const from = (filters.page - 1) * PAGE_SIZE;
    query = query.range(from, from + PAGE_SIZE - 1);

    const { data, count } = await query;
    setProducts(data || []);
    setTotal(count || 0);
    setLoading(false);
  }, [filters, supabase]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const updateFilter = (key: string, value: string | number) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({ search: "", category: "", brand: "", minPrice: "", maxPrice: "", rating: "", availability: "", filter: "", sort: "newest", page: 1 });
  };

  const activeFilterCount = [filters.category, filters.brand, filters.minPrice, filters.maxPrice, filters.rating, filters.availability].filter(Boolean).length;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const FilterSidebar = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg">Filters</h3>
        {activeFilterCount > 0 && (
          <button onClick={clearFilters} className="text-xs text-brand-red hover:underline">
            Clear all ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Search */}
      <div>
        <label className="text-sm font-semibold mb-2 block">Search</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => updateFilter("search", e.target.value)}
            placeholder="Search products..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-brand-red/30"
          />
        </div>
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <div>
          <label className="text-sm font-semibold mb-3 block">Category</label>
          <div className="space-y-1">
            <button
              onClick={() => updateFilter("category", "")}
              className={cn("w-full text-left px-3 py-2 rounded-lg text-sm transition-all", !filters.category ? "bg-brand-red/10 text-brand-red font-medium" : "hover:bg-muted text-muted-foreground")}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => updateFilter("category", cat.id)}
                className={cn("w-full text-left px-3 py-2 rounded-lg text-sm transition-all", filters.category === cat.id ? "bg-brand-red/10 text-brand-red font-medium" : "hover:bg-muted text-muted-foreground")}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Brands */}
      {brands.length > 0 && (
        <div>
          <label className="text-sm font-semibold mb-3 block">Brand</label>
          <div className="space-y-1 max-h-48 overflow-y-auto">
            <button
              onClick={() => updateFilter("brand", "")}
              className={cn("w-full text-left px-3 py-2 rounded-lg text-sm transition-all", !filters.brand ? "bg-brand-red/10 text-brand-red font-medium" : "hover:bg-muted text-muted-foreground")}
            >
              All Brands
            </button>
            {brands.map((brand) => (
              <button
                key={brand.id}
                onClick={() => updateFilter("brand", brand.id)}
                className={cn("w-full text-left px-3 py-2 rounded-lg text-sm transition-all", filters.brand === brand.id ? "bg-brand-red/10 text-brand-red font-medium" : "hover:bg-muted text-muted-foreground")}
              >
                {brand.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div>
        <label className="text-sm font-semibold mb-3 block">Price Range</label>
        <div className="flex gap-2">
          <input
            type="number"
            value={filters.minPrice}
            onChange={(e) => updateFilter("minPrice", e.target.value)}
            placeholder="Min"
            className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-brand-red/30"
          />
          <input
            type="number"
            value={filters.maxPrice}
            onChange={(e) => updateFilter("maxPrice", e.target.value)}
            placeholder="Max"
            className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-brand-red/30"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {[["Rs 0–5K", "0", "5000"], ["Rs 5K–20K", "5000", "20000"], ["Rs 20K–50K", "20000", "50000"], ["Rs 50K+", "50000", ""]].map(([label, min, max]) => (
            <button key={label} onClick={() => { updateFilter("minPrice", min); updateFilter("maxPrice", max); }} className="px-2 py-1.5 rounded-lg border border-border text-xs hover:bg-muted hover:border-brand-red/30 transition-all">
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Rating */}
      <div>
        <label className="text-sm font-semibold mb-3 block">Min Rating</label>
        <div className="space-y-1">
          {["", "4", "3", "2"].map((r) => (
            <button
              key={r}
              onClick={() => updateFilter("rating", r)}
              className={cn("w-full text-left px-3 py-2 rounded-lg text-sm transition-all flex items-center gap-2", filters.rating === r ? "bg-brand-red/10 text-brand-red font-medium" : "hover:bg-muted text-muted-foreground")}
            >
              {r ? (
                <>
                  {"★".repeat(Number(r))}{"☆".repeat(5 - Number(r))}
                  <span>& Up</span>
                </>
              ) : "All Ratings"}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div>
        <label className="text-sm font-semibold mb-3 block">Availability</label>
        <div className="space-y-1">
          {[["", "All"], ["in_stock", "In Stock"]].map(([v, l]) => (
            <button
              key={v}
              onClick={() => updateFilter("availability", v)}
              className={cn("w-full text-left px-3 py-2 rounded-lg text-sm transition-all", filters.availability === v ? "bg-brand-red/10 text-brand-red font-medium" : "hover:bg-muted text-muted-foreground")}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pt-20">
      <div className="container-custom py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="section-heading">Shop</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {loading ? "Loading..." : `${total} products found`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={filters.sort}
              onChange={(e) => updateFilter("sort", e.target.value)}
              className="px-3 py-2 rounded-xl border border-border bg-background text-sm outline-none hidden sm:block"
            >
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <button
              onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
              className="p-2 rounded-xl border border-border hover:bg-muted transition-all hidden md:flex"
            >
              {viewMode === "grid" ? <List className="w-4 h-4" /> : <Grid3X3 className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setSidebarOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border hover:bg-muted transition-all lg:hidden text-sm"
            >
              <Filter className="w-4 h-4" />
              Filters
              {activeFilterCount > 0 && <span className="w-5 h-5 rounded-full bg-brand-red text-white text-xs flex items-center justify-center">{activeFilterCount}</span>}
            </button>
          </div>
        </div>

        {/* Active filter chips */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {filters.category && <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-brand-red/10 text-brand-red text-xs font-medium">Category <button onClick={() => updateFilter("category", "")}><X className="w-3 h-3" /></button></span>}
            {filters.brand && <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-brand-red/10 text-brand-red text-xs font-medium">Brand <button onClick={() => updateFilter("brand", "")}><X className="w-3 h-3" /></button></span>}
            {(filters.minPrice || filters.maxPrice) && <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-brand-red/10 text-brand-red text-xs font-medium">Price {filters.minPrice && `Rs ${filters.minPrice}`}{filters.minPrice && filters.maxPrice && "–"}{filters.maxPrice && `Rs ${filters.maxPrice}`} <button onClick={() => { updateFilter("minPrice", ""); updateFilter("maxPrice", ""); }}><X className="w-3 h-3" /></button></span>}
            {filters.rating && <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-brand-red/10 text-brand-red text-xs font-medium">{filters.rating}★+ <button onClick={() => updateFilter("rating", "")}><X className="w-3 h-3" /></button></span>}
          </div>
        )}

        <div className="flex gap-8">
          {/* Sidebar (desktop) */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="glass-card rounded-2xl p-5 sticky top-24">
              <FilterSidebar />
            </div>
          </aside>

          {/* Products Grid */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className={cn("grid gap-4", viewMode === "grid" ? "grid-cols-2 md:grid-cols-3 xl:grid-cols-4" : "grid-cols-1")}>
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="rounded-2xl overflow-hidden">
                    <div className="aspect-square skeleton" />
                    <div className="p-4 space-y-2">
                      <div className="h-4 skeleton rounded w-3/4" />
                      <div className="h-4 skeleton rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
                  <Search className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-bold mb-2">No products found</h3>
                <p className="text-muted-foreground mb-6">Try adjusting your filters or search terms</p>
                <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
              </div>
            ) : (
              <>
                <motion.div
                  className={cn("grid gap-4", viewMode === "grid" ? "grid-cols-2 md:grid-cols-3 xl:grid-cols-4" : "grid-cols-1")}
                  layout
                >
                  {products.map((product, i) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      layout
                    >
                      <ProductCard product={product} />
                    </motion.div>
                  ))}
                </motion.div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-12">
                    <button
                      onClick={() => updateFilter("page", filters.page - 1)}
                      disabled={filters.page === 1}
                      className="px-4 py-2 rounded-xl border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-all text-sm"
                    >
                      Previous
                    </button>
                    {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                      const p = filters.page <= 4 ? i + 1 : filters.page - 3 + i;
                      if (p < 1 || p > totalPages) return null;
                      return (
                        <button
                          key={p}
                          onClick={() => updateFilter("page", p)}
                          className={cn("w-10 h-10 rounded-xl text-sm font-medium transition-all", p === filters.page ? "bg-brand-red text-white" : "border border-border hover:bg-muted")}
                        >
                          {p}
                        </button>
                      );
                    })}
                    <button
                      onClick={() => updateFilter("page", filters.page + 1)}
                      disabled={filters.page === totalPages}
                      className="px-4 py-2 rounded-xl border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-all text-sm"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />
            <motion.div initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }} className="fixed inset-y-0 left-0 z-50 w-80 glass-card border-r border-border overflow-y-auto p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-lg">Filters</h3>
                <button onClick={() => setSidebarOpen(false)} className="p-2 rounded-lg hover:bg-muted"><X className="w-4 h-4" /></button>
              </div>
              <FilterSidebar />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 rounded-full border-2 border-brand-red border-t-transparent animate-spin" /></div>}>
      <ShopContent />
    </Suspense>
  );
}
