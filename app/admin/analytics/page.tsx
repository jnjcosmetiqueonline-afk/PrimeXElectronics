import { createClient } from "@/lib/supabase/server";
import { AnalyticsDashboard } from "@/components/admin/AnalyticsDashboard";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Analytics" };

export default async function AnalyticsPage() {
  const supabase = await createClient();

  const [
    { data: orders },
    { data: topProducts },
    { data: recentOrders },
  ] = await Promise.all([
    supabase
      .from("orders")
      .select("total, status, payment_status, created_at")
      .eq("payment_status", "paid"),
    supabase
      .from("products")
      .select("name, sold_count, price, average_rating")
      .order("sold_count", { ascending: false })
      .limit(10),
    supabase
      .from("orders")
      .select("total, status, created_at")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Store performance overview
        </p>
      </div>
      <AnalyticsDashboard
        orders={orders ?? []}
        topProducts={topProducts ?? []}
      />
    </div>
  );
}
