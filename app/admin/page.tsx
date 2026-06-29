import { createClient } from "@/lib/supabase/server";
import { DashboardStats } from "@/components/admin/DashboardStats";
import { RecentOrders } from "@/components/admin/RecentOrders";
import { SalesChart } from "@/components/admin/SalesChart";
import { TopProducts } from "@/components/admin/TopProducts";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [
    { count: totalOrders },
    { count: totalProducts },
    { count: totalCustomers },
    { data: recentOrders },
    { data: topProducts },
    { data: allOrders },
  ] = await Promise.all([
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true }),
    supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("role", "customer"),
    supabase
      .from("orders")
      .select(`*, profiles(full_name, email)`)
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("products")
      .select("name, sold_count, price, thumbnail_url")
      .order("sold_count", { ascending: false })
      .limit(5),
    supabase
      .from("orders")
      .select("total, created_at, status")
      .eq("payment_status", "paid")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  const totalRevenue =
    allOrders?.reduce((sum, o) => sum + o.total, 0) ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Welcome back! Here&apos;s what&apos;s happening with your store.
        </p>
      </div>

      <DashboardStats
        totalOrders={totalOrders ?? 0}
        totalProducts={totalProducts ?? 0}
        totalCustomers={totalCustomers ?? 0}
        totalRevenue={totalRevenue}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SalesChart orders={allOrders ?? []} />
        </div>
        <div>
          <TopProducts products={topProducts ?? []} />
        </div>
      </div>

      <RecentOrders orders={recentOrders ?? []} />
    </div>
  );
}
