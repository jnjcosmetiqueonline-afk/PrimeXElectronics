import { createClient } from "@/lib/supabase/server";
import { CustomersTable } from "@/components/admin/CustomersTable";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Customers" };

export default async function AdminCustomersPage() {
  const supabase = await createClient();

  const { data: customers } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "customer")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Customers</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage customer accounts
        </p>
      </div>
      <CustomersTable customers={customers ?? []} />
    </div>
  );
}
