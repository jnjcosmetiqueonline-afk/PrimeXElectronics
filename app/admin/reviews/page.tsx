import { createClient } from "@/lib/supabase/server";
import { ReviewsManager } from "@/components/admin/ReviewsManager";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Reviews" };

export default async function AdminReviewsPage() {
  const supabase = await createClient();

  const { data: reviews } = await supabase
    .from("reviews")
    .select(`
      *,
      products(name, slug)
    `)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reviews</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage product reviews
        </p>
      </div>
      <ReviewsManager reviews={reviews ?? []} />
    </div>
  );
}
