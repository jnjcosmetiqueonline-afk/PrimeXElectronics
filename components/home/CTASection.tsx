"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Zap, Star, Shield } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";

const perks = [
  { icon: Zap,    text: "Same-Day Dispatch" },
  { icon: Star,   text: "100% Original Products" },
  { icon: Shield, text: "Official Warranty" },
];

export function CTASection() {
  const ref      = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section ref={ref} className="py-24 relative overflow-hidden">
      {/* Brand-red gradient bg */}
      <div className="absolute inset-0 bg-gradient-to-br from-brand-red via-[#d01326] to-brand-red-dark" />

      {/* Cross-hatch pattern */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      {/* Vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/5 via-transparent to-black/20 pointer-events-none" />

      <div className="container-custom relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.65 }}
          className="text-center max-w-4xl mx-auto"
        >
          {/* Animated zap icon */}
          <motion.div
            animate={{ rotate: [0, 14, -14, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 3 }}
            className="inline-block mb-6"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center mx-auto border border-white/20">
              <Zap className="w-8 h-8 text-white fill-white" />
            </div>
          </motion.div>

          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-5 leading-[1.05] tracking-tight">
            Premium Tech.
            <br />
            <span className="text-white/80">Delivered Across Pakistan.</span>
          </h2>

          <p className="text-lg text-white/70 mb-8 leading-relaxed max-w-xl mx-auto">
            Join over 50,000 satisfied customers. Cash on Delivery available nationwide.
            100% original products with official manufacturer warranty.
          </p>

          {/* Perks */}
          <div className="flex flex-wrap justify-center gap-3 mb-10">
            {perks.map((p) => (
              <div key={p.text} className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/15 text-white/90 text-sm font-medium backdrop-blur-sm">
                <p.icon className="w-3.5 h-3.5 text-white" />
                {p.text}
              </div>
            ))}
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/shop"
              className="group flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-white text-brand-red font-black text-base hover:bg-white/95 transition-all duration-300 hover:shadow-2xl hover:scale-[1.03]"
            >
              Shop Now
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>

            <a
              href="https://wa.me/923330311577"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 px-8 py-4 rounded-2xl border-2 border-white/30 text-white font-bold text-base hover:bg-white/10 hover:border-white/50 transition-all duration-300"
            >
              <FaWhatsapp className="w-5 h-5" />
              Chat on WhatsApp
            </a>
          </div>

          <p className="mt-8 text-white/45 text-sm">
            Cash on Delivery · Free Shipping over Rs 2,000 · 30-Day Returns
          </p>
        </motion.div>
      </div>
    </section>
  );
}
