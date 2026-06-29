import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "@/components/admin/ProductForm";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "New Product" };

export default async function NewProductPage() {
  const supabase = await createClient();

  const [{ data: categories }, { data: brands }, { data: collections }] =
    await Promise.all([
      supabase.from("categories").select("id, name").order("name"),
      supabase.from("brands").select("id, name").order("name"),
      supabase.from("collections").select("id, name").order("name"),
    ]);

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold">Add New Product</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Create a new product listing
        </p>
      </div>
      <ProductForm
        categories={categories ?? []}
        brands={brands ?? []}
        collections={collections ?? []}
      />
    </div>
  );
}
