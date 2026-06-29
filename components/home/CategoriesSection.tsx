"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";

const categories = [
  {
    name: "Smartphones",
    slug: "smartphones",
    desc: "Flagship & mid-range phones",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80",
    color: "from-blue-900/80 to-indigo-900/60",
    span: "col-span-2",
  },
  {
    name: "Laptops",
    slug: "laptops",
    desc: "Work, gaming & beyond",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=80",
    color: "from-slate-900/80 to-slate-800/60",
    span: "col-span-1",
  },
  {
    name: "Audio",
    slug: "audio",
    desc: "Headphones, speakers & earbuds",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80",
    color: "from-purple-900/80 to-purple-800/60",
    span: "col-span-1",
  },
  {
    name: "Wearables",
    slug: "wearables",
    desc: "Smart watches & fitness",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80",
    color: "from-amber-900/80 to-orange-900/60",
    span: "col-span-1",
  },
  {
    name: "Tablets",
    slug: "tablets",
    desc: "iPads & Android tablets",
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&q=80",
    color: "from-teal-900/80 to-teal-800/60",
    span: "col-span-1",
  },
  {
    name: "Accessories",
    slug: "accessories",
    desc: "Cases, cables & more",
    image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&q=80",
    color: "from-rose-900/80 to-rose-800/60",
    span: "col-span-1",
  },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 24 },
  show:  { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export function CategoriesSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section ref={ref} className="py-20 relative overflow-hidden">
      <div className="absolute inset-0 mesh-gradient opacity-20 pointer-events-none" />

      <div className="container-custom relative">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="text-sm font-medium text-brand-red uppercase tracking-wider block mb-3">
            Browse by Category
          </span>
          <h2 className="section-heading">
            Shop What You{" "}
            <span className="gradient-text">Love</span>
          </h2>
          <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
            Six curated categories — from the latest smartphones to premium audio gear.
          </p>
        </motion.div>

        {/* First row: Smartphones (wide) + Laptops */}
        <motion.div
          variants={container}
          initial="hidden"
          animate={isInView ? "show" : "hidden"}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4"
        >
          {categories.slice(0, 2).map((cat, i) => (
            <motion.div key={cat.slug} variants={item} className={i === 0 ? "md:col-span-2" : "md:col-span-1"}>
              <CategoryCard cat={cat} tall={i === 0} />
            </motion.div>
          ))}
        </motion.div>

        {/* Second row: Audio + Wearables + Tablets + Accessories */}
        <motion.div
          variants={container}
          initial="hidden"
          animate={isInView ? "show" : "hidden"}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {categories.slice(2).map((cat) => (
            <motion.div key={cat.slug} variants={item}>
              <CategoryCard cat={cat} tall={false} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function CategoryCard({ cat, tall }: { cat: typeof categories[0]; tall: boolean }) {
  return (
    <Link
      href={`/shop?category=${cat.slug}`}
      className={`group relative block overflow-hidden rounded-2xl border border-border/50 ${tall ? "h-64 md:h-72" : "h-44 md:h-52"}`}
    >
      {/* Background image */}
      <Image
        src={cat.image}
        alt={cat.name}
        fill
        sizes="(max-width: 768px) 100vw, 33vw"
        className="object-cover transition-transform duration-700 group-hover:scale-110"
      />

      {/* Gradient overlay */}
      <div className={`absolute inset-0 bg-gradient-to-t ${cat.color} transition-opacity duration-300 group-hover:opacity-90`} />

      {/* Content */}
      <div className="absolute inset-0 p-5 flex flex-col justify-end">
        <p className="text-white/70 text-xs font-medium mb-1 uppercase tracking-wide">
          {cat.desc}
        </p>
        <div className="flex items-center justify-between">
          <h3 className="text-white font-black text-xl leading-tight">
            {cat.name}
          </h3>
          <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:bg-brand-red transition-colors duration-300 flex-shrink-0">
            <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </div>

      {/* Top-right badge */}
      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <span className="text-xs font-bold bg-brand-red text-white px-2.5 py-1 rounded-full">
          Shop Now
        </span>
      </div>
    </Link>
  );
}
