import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { ArrowRight, Tag } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "All Brands",
  description: "Shop your favorite electronics brands at PrimeXElectronics.",
};

export const revalidate = 60;

const BRAND_COLORS: Record<string, string> = {
  apple:     "from-slate-400 to-slate-600",
  samsung:   "from-blue-500 to-blue-700",
  sony:      "from-red-500 to-rose-700",
  dell:      "from-blue-400 to-indigo-600",
  bose:      "from-purple-500 to-purple-700",
  google:    "from-orange-400 to-red-500",
  anker:     "from-green-500 to-emerald-700",
  lg:        "from-red-400 to-rose-600",
  microsoft: "from-cyan-500 to-blue-600",
};

const BRAND_TAGLINES: Record<string, string> = {
  apple:     "Think Different",
  samsung:   "Do What You Can't",
  sony:      "Make Believe",
  dell:      "The Power to Do More",
  bose:      "Better Sound Through Research",
  google:    "Organize the World's Information",
  anker:     "Charge What You Love",
  lg:        "Life's Good",
  microsoft: "Be What's Next",
};

export default async function BrandsPage() {
  const supabase = await createClient();

  const { data: brands } = await supabase
    .from("brands")
    .select("*")
    .order("sort_order")
    .order("name");

  const displayBrands = brands && brands.length > 0
    ? brands
    : [
        { id: "1", name: "Apple",     slug: "apple",     description: "Premium consumer electronics and software." },
        { id: "2", name: "Samsung",   slug: "samsung",   description: "Leading innovator in smartphones and displays." },
        { id: "3", name: "Sony",      slug: "sony",      description: "World-class audio, cameras and entertainment." },
        { id: "4", name: "Dell",      slug: "dell",      description: "Reliable laptops and workstations for professionals." },
        { id: "5", name: "Bose",      slug: "bose",      description: "Legendary sound quality in every product." },
        { id: "6", name: "Google",    slug: "google",    description: "Smart devices powered by AI and Google services." },
        { id: "7", name: "Anker",     slug: "anker",     description: "Affordable charging solutions and accessories." },
      ];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative pt-32 pb-16 overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-red/5 via-transparent to-transparent" />
        <div className="absolute inset-0 mesh-gradient opacity-20" />
        <div className="container-custom relative text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-brand-red/30 bg-brand-red/10 text-brand-red text-sm font-medium mb-6">
            <Tag className="w-4 h-4" />
            All Brands
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
            Shop Your{" "}
            <span className="gradient-text">Favorite Brands</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Explore our curated collection of the world&apos;s most trusted electronics brands — all in one place.
          </p>
        </div>
      </div>

      {/* Brand Grid */}
      <div className="container-custom py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {displayBrands.map((brand) => {
            const gradient = BRAND_COLORS[brand.slug] ?? "from-brand-red to-rose-700";
            const tagline = BRAND_TAGLINES[brand.slug] ?? "Discover the best";
            return (
              <Link
                key={brand.id}
                href={`/shop?brand=${brand.slug}`}
                className="group glass-card rounded-2xl p-6 border border-border hover:border-brand-red/40 hover:shadow-brand-glow transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center flex-shrink-0 shadow-md group-hover:scale-105 transition-transform duration-300`}>
                    <span className="text-white font-black text-2xl leading-none">
                      {brand.name[0]}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-bold text-lg leading-tight group-hover:text-brand-red transition-colors">
                      {brand.name}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5 italic">
                      &ldquo;{tagline}&rdquo;
                    </p>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-2">
                  {brand.description ?? `Shop the full range of ${brand.name} products — smartphones, accessories, and more.`}
                </p>

                <div className="flex items-center gap-1.5 text-brand-red text-sm font-semibold group-hover:gap-2.5 transition-all duration-200">
                  Browse Products
                  <ArrowRight className="w-4 h-4" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
