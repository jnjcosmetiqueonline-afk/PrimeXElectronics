import { createClient } from "@/lib/supabase/server";
import { CouponsManager } from "@/components/admin/CouponsManager";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Coupons" };

export default async function CouponsPage() {
  const supabase = await createClient();
  const { data: coupons } = await supabase
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Coupons</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage discount codes</p>
      </div>
      <CouponsManager coupons={coupons ?? []} />
    </div>
  );
}
