import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getImageUrl } from "@/lib/utils";

export const revalidate = 60;

export default async function CollectionsPage() {
  const supabase = await createClient();
  const { data: collections } = await supabase
    .from("collections")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");

  return (
    <div className="min-h-screen pt-20">
      <div className="container-custom py-10">
        <div className="mb-10">
          <span className="text-sm font-medium text-brand-red uppercase tracking-wider block mb-3">Curated</span>
          <h1 className="section-heading">Collections</h1>
          <p className="text-muted-foreground mt-2">Discover our curated product collections</p>
        </div>

        {!collections || collections.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground mb-4">No collections available yet.</p>
            <Link href="/shop" className="btn-primary">Browse All Products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.map((collection, i) => (
              <Link
                key={collection.id}
                href={`/shop?collection=${collection.slug}`}
                className="group relative overflow-hidden rounded-2xl aspect-[4/3] bg-muted block"
              >
                {collection.banner_url ? (
                  <Image
                    src={getImageUrl(collection.banner_url)}
                    alt={collection.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-brand-red/20 to-brand-dark" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="text-xl font-black text-white mb-2">{collection.name}</h3>
                  {collection.description && (
                    <p className="text-white/70 text-sm line-clamp-2 mb-3">{collection.description}</p>
                  )}
                  <div className="flex items-center gap-2 text-brand-red text-sm font-semibold">
                    Shop Collection <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
