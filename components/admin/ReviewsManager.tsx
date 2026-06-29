"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Star, Check, EyeOff, Trash2, Search, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { formatDate, getImageUrl } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface Review {
  id: string;
  product_id: string;
  reviewer_name: string;
  reviewer_avatar: string | null;
  rating: number;
  title: string | null;
  content: string;
  is_approved: boolean;
  is_hidden: boolean;
  is_verified_purchase: boolean;
  likes_count: number;
  created_at: string;
  products?: { name: string; slug: string } | null;
}

interface ReviewsManagerProps {
  reviews: Review[];
}

export function ReviewsManager({ reviews: initialReviews }: ReviewsManagerProps) {
  const [reviews, setReviews] = useState(initialReviews);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "hidden">("all");
  const supabase = createClient();

  const filtered = reviews.filter((r) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !search ||
      r.reviewer_name.toLowerCase().includes(q) ||
      r.content.toLowerCase().includes(q) ||
      r.products?.name.toLowerCase().includes(q);

    const matchesFilter =
      filter === "all" ||
      (filter === "approved" && r.is_approved && !r.is_hidden) ||
      (filter === "pending" && !r.is_approved && !r.is_hidden) ||
      (filter === "hidden" && r.is_hidden);

    return matchesSearch && matchesFilter;
  });

  const handleApprove = async (id: string, approved: boolean) => {
    const { error } = await supabase
      .from("reviews")
      .update({ is_approved: approved, is_hidden: false })
      .eq("id", id);
    if (!error) {
      setReviews((prev) =>
        prev.map((r) =>
          r.id === id ? { ...r, is_approved: approved, is_hidden: false } : r
        )
      );
      toast.success(approved ? "Review approved" : "Review unapproved");
    }
  };

  const handleHide = async (id: string, hidden: boolean) => {
    const { error } = await supabase
      .from("reviews")
      .update({ is_hidden: hidden })
      .eq("id", id);
    if (!error) {
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, is_hidden: hidden } : r))
      );
      toast.success(hidden ? "Review hidden" : "Review shown");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this review?")) return;
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (!error) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      toast.success("Review deleted");
    }
  };

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="glass-card rounded-2xl p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search reviews..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-muted border border-border text-sm outline-none focus:ring-2 focus:ring-brand-red/30"
          />
        </div>
        <div className="flex gap-2">
          {(["all", "pending", "approved", "hidden"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all",
                filter === f
                  ? "bg-brand-red text-white"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center text-muted-foreground">
            No reviews found
          </div>
        ) : (
          filtered.map((review, i) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className={cn(
                "glass-card rounded-2xl p-5",
                review.is_hidden && "opacity-60"
              )}
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-muted flex-shrink-0 flex items-center justify-center">
                  {review.reviewer_avatar ? (
                    <Image
                      src={getImageUrl(review.reviewer_avatar)}
                      alt={review.reviewer_name}
                      width={40}
                      height={40}
                      className="object-cover"
                    />
                  ) : (
                    <span className="font-bold text-brand-red">
                      {review.reviewer_name[0].toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm">
                      {review.reviewer_name}
                    </span>
                    {review.is_verified_purchase && (
                      <span className="text-xs text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full">
                        ✓ Verified
                      </span>
                    )}
                    {review.is_hidden && (
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                        Hidden
                      </span>
                    )}
                    {!review.is_approved && !review.is_hidden && (
                      <span className="text-xs text-yellow-500 bg-yellow-500/10 px-2 py-0.5 rounded-full">
                        Pending
                      </span>
                    )}
                    {review.is_approved && !review.is_hidden && (
                      <span className="text-xs text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full">
                        Approved
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 my-1">
                    {[...Array(5)].map((_, j) => (
                      <Star
                        key={j}
                        className={cn(
                          "w-3.5 h-3.5",
                          j < review.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-muted-foreground"
                        )}
                      />
                    ))}
                    <span className="text-xs text-muted-foreground ml-1">
                      {formatDate(review.created_at)}
                    </span>
                  </div>

                  {review.title && (
                    <p className="font-medium text-sm mb-1">{review.title}</p>
                  )}
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {review.content}
                  </p>

                  {review.products && (
                    <Link
                      href={`/product/${review.products.slug}`}
                      className="text-xs text-brand-red hover:underline mt-2 inline-block"
                    >
                      {review.products.name}
                    </Link>
                  )}
                </div>

                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => handleApprove(review.id, !review.is_approved)}
                    className={cn(
                      "p-2 rounded-lg transition-all",
                      review.is_approved
                        ? "bg-green-500/10 text-green-500 hover:bg-green-500/20"
                        : "hover:bg-muted text-muted-foreground hover:text-green-500"
                    )}
                    title={review.is_approved ? "Unapprove" : "Approve"}
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleHide(review.id, !review.is_hidden)}
                    className={cn(
                      "p-2 rounded-lg transition-all",
                      review.is_hidden
                        ? "bg-muted text-muted-foreground"
                        : "hover:bg-muted text-muted-foreground hover:text-foreground"
                    )}
                    title={review.is_hidden ? "Show" : "Hide"}
                  >
                    <EyeOff className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(review.id)}
                    className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
