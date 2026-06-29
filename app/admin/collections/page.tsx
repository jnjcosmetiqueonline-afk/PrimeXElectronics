import { createClient } from "@/lib/supabase/server";
import { CollectionsManager } from "@/components/admin/CollectionsManager";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Collections" };

export default async function CollectionsPage() {
  const supabase = await createClient();
  const { data: collections } = await supabase
    .from("collections")
    .select("*")
    .order("sort_order");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Collections</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage product collections</p>
      </div>
      <CollectionsManager collections={collections ?? []} />
    </div>
  );
}
