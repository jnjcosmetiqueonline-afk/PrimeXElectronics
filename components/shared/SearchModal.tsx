"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Clock, TrendingUp, ArrowRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import type { Product } from "@/types";
import { formatPrice, getImageUrl, debounce } from "@/lib/utils";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const trending = [
  "iPhone 15 Pro",
  "Samsung Galaxy S25",
  "Sony WH-1000XM5",
  "MacBook Pro M4",
  "AirPods Pro",
];

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const supabase = createClient();

  useEffect(() => {
    const saved = localStorage.getItem("primex-recent-searches");
    if (saved) setRecentSearches(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      setTimeout(() => {
        document.getElementById("search-input")?.focus();
      }, 100);
    } else {
      document.body.style.overflow = "";
      setQuery("");
      setResults([]);
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const searchProducts = useCallback(
    debounce(async (q: string) => {
      if (!q.trim()) {
        setResults([]);
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      const { data } = await supabase
        .from("products")
        .select("*")
        .eq("status", "published")
        .ilike("name", `%${q}%`)
        .limit(6);
      setResults(data || []);
      setIsLoading(false);
    }, 300),
    [supabase]
  );

  useEffect(() => {
    searchProducts(query);
  }, [query, searchProducts]);

  const handleSelect = (term: string) => {
    const updated = [term, ...recentSearches.filter((s) => s !== term)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem("primex-recent-searches", JSON.stringify(updated));
    onClose();
  };

  const clearRecent = () => {
    setRecentSearches([]);
    localStorage.removeItem("primex-recent-searches");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-md"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ type: "spring", damping: 30, stiffness: 400 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-[61] w-full max-w-2xl px-4"
          >
            <div className="glass-card rounded-2xl shadow-premium overflow-hidden">
              {/* Search Input */}
              <div className="flex items-center gap-3 p-4 border-b border-border">
                <Search className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                <input
                  id="search-input"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for products, brands, categories..."
                  className="flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
                  autoComplete="off"
                />
                {query && (
                  <button onClick={() => setQuery("")} className="text-muted-foreground hover:text-foreground">
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="px-3 py-1 rounded-lg border border-border text-xs text-muted-foreground hover:bg-muted"
                >
                  ESC
                </button>
              </div>

              <div className="max-h-[60vh] overflow-y-auto">
                {/* Search Results */}
                {results.length > 0 && (
                  <div className="p-3">
                    <p className="text-xs font-medium text-muted-foreground px-2 pb-2">Results</p>
                    {results.map((product) => (
                      <Link
                        key={product.id}
                        href={`/product/${product.slug}`}
                        onClick={() => handleSelect(product.name)}
                        className="flex items-center gap-3 p-2 rounded-xl hover:bg-muted transition-all group"
                      >
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                          <Image
                            src={getImageUrl(product.thumbnail_url)}
                            alt={product.name}
                            width={48}
                            height={48}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{product.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatPrice(product.sale_price ?? product.price)}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </Link>
                    ))}
                    <Link
                      href={`/shop?search=${encodeURIComponent(query)}`}
                      onClick={() => handleSelect(query)}
                      className="flex items-center justify-center gap-2 mt-2 p-3 rounded-xl border border-dashed border-border text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
                    >
                      View all results for &quot;{query}&quot;
                    </Link>
                  </div>
                )}

                {/* No results */}
                {query && !isLoading && results.length === 0 && (
                  <div className="p-8 text-center text-muted-foreground">
                    <p className="text-sm">No products found for &quot;{query}&quot;</p>
                  </div>
                )}

                {/* Loading */}
                {isLoading && (
                  <div className="p-4 flex flex-col gap-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg skeleton" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 rounded skeleton w-2/3" />
                          <div className="h-3 rounded skeleton w-1/3" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Default state */}
                {!query && (
                  <div className="p-4 space-y-4">
                    {recentSearches.length > 0 && (
                      <div>
                        <div className="flex items-center justify-between px-2 pb-2">
                          <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Recent
                          </p>
                          <button
                            onClick={clearRecent}
                            className="text-xs text-muted-foreground hover:text-foreground"
                          >
                            Clear
                          </button>
                        </div>
                        {recentSearches.map((term) => (
                          <Link
                            key={term}
                            href={`/shop?search=${encodeURIComponent(term)}`}
                            onClick={() => handleSelect(term)}
                            className="flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-muted transition-all text-sm"
                          >
                            <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                            {term}
                          </Link>
                        ))}
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-medium text-muted-foreground flex items-center gap-1 px-2 pb-2">
                        <TrendingUp className="w-3 h-3" /> Trending
                      </p>
                      {trending.map((term) => (
                        <Link
                          key={term}
                          href={`/shop?search=${encodeURIComponent(term)}`}
                          onClick={() => handleSelect(term)}
                          className="flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-muted transition-all text-sm"
                        >
                          <TrendingUp className="w-3.5 h-3.5 text-brand-red" />
                          {term}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
