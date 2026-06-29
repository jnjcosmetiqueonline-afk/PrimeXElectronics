import { createClient } from "@/lib/supabase/server";
import { Hero } from "@/components/home/Hero";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { ProductSection } from "@/components/home/ProductSection";
import { StatsSection } from "@/components/home/StatsSection";
import { BrandsSection } from "@/components/home/BrandsSection";
import { CategoriesSection } from "@/components/home/CategoriesSection";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { FAQSection } from "@/components/home/FAQSection";
import { CTASection } from "@/components/home/CTASection";
import { Flame, Star, Sparkles } from "lucide-react";

export const revalidate = 60;

export default async function HomePage() {
  const supabase = await createClient();

  const [
    { data: featured },
    { data: newArrivals },
    { data: trending },
    { data: topRated },
    { data: brands },
  ] = await Promise.all([
    supabase
      .from("products")
      .select("*")
      .eq("status", "published")
      .eq("is_featured", true)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("products")
      .select("*")
      .eq("status", "published")
      .eq("is_new_arrival", true)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("products")
      .select("*")
      .eq("status", "published")
      .eq("is_trending", true)
      .order("sold_count", { ascending: false })
      .limit(5),
    supabase
      .from("products")
      .select("*")
      .eq("status", "published")
      .eq("is_top_rated", true)
      .order("average_rating", { ascending: false })
      .limit(5),
    supabase
      .from("brands")
      .select("*")
      .eq("is_featured", true)
      .order("sort_order")
      .limit(12),
  ]);

  return (
    <div className="overflow-hidden">
      <Hero />

      {featured && featured.length > 0 && (
        <FeaturedProducts products={featured} />
      )}

      <CategoriesSection />

      <StatsSection />

      {newArrivals && newArrivals.length > 0 && (
        <ProductSection
          title="New Arrivals"
          subtitle="The latest and greatest just landed"
          tag="Just In"
          icon={<Sparkles className="w-5 h-5 text-brand-red" />}
          products={newArrivals}
          viewAllHref="/shop?filter=new"
        />
      )}

      <BrandsSection brands={brands || []} />

      <WhyChooseUs />

      {trending && trending.length > 0 && (
        <ProductSection
          title="Trending Now"
          subtitle="What everyone's buying this week"
          tag="Hot Right Now"
          icon={<Flame className="w-5 h-5 text-brand-red" />}
          products={trending}
          viewAllHref="/shop?filter=trending"
        />
      )}

      <TestimonialsSection />

      {topRated && topRated.length > 0 && (
        <ProductSection
          title="Top Rated"
          subtitle="Highest rated by our customers"
          tag="Customer Favorites"
          icon={<Star className="w-5 h-5 text-brand-red" />}
          products={topRated}
          viewAllHref="/shop?filter=top-rated"
        />
      )}

      <FAQSection />
      <CTASection />
    </div>
  );
}
