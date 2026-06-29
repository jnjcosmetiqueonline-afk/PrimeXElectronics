"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Star, Zap, Shield, Truck } from "lucide-react";
import { gsap } from "gsap";

const OGLBackground = dynamic(
  () => import("@/components/shared/OGLBackground").then((m) => ({ default: m.OGLBackground })),
  { ssr: false }
);

const stats = [
  { value: "50K+", label: "Happy Customers" },
  { value: "10K+", label: "Products" },
  { value: "4.9★", label: "Avg. Rating" },
  { value: "99%",  label: "Satisfaction" },
];

const badges = [
  { icon: Zap,    label: "Premium Quality" },
  { icon: Shield, label: "2-Year Warranty" },
  { icon: Truck,  label: "Free Shipping" },
];

export function Hero() {
  const heroRef    = useRef<HTMLDivElement>(null);
  const badgeRef   = useRef<HTMLDivElement>(null);
  const titleRef   = useRef<HTMLHeadingElement>(null);
  const subRef     = useRef<HTMLParagraphElement>(null);
  const pillsRef   = useRef<HTMLDivElement>(null);
  const ctaRef     = useRef<HTMLDivElement>(null);
  const statsRef   = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const y       = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  useEffect(() => {
    const els = [badgeRef.current, titleRef.current, subRef.current, pillsRef.current, ctaRef.current, statsRef.current].filter(Boolean);
    if (!els.length) return;

    const ctx = gsap.context(() => {
      gsap.set(els, { opacity: 0, y: 36 });
      gsap.to(els, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
        delay: 0.15,
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* ── Dark gradient background ── */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#080808] via-[#0e0e0e] to-background" />

      {/* ── OGL particle layer ── */}
      <div className="absolute inset-0 opacity-70">
        <OGLBackground />
      </div>

      {/* ── Radial aurora glows ── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ x: [0, 30, -15, 0], y: [0, -20, 25, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-[20%] -left-[10%] w-[55%] h-[55%] rounded-full"
          style={{
            background: "radial-gradient(ellipse, rgba(232,25,44,0.18) 0%, transparent 70%)",
            filter: "blur(70px)",
          }}
        />
        <motion.div
          animate={{ x: [0, -25, 20, 0], y: [0, 20, -30, 0] }}
          transition={{ duration: 28, repeat: Infinity, ease: "easeInOut", delay: 6 }}
          className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[50%] rounded-full"
          style={{
            background: "radial-gradient(ellipse, rgba(255,45,66,0.12) 0%, transparent 70%)",
            filter: "blur(90px)",
          }}
        />
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[30%] right-[22%] w-[28%] h-[28%] rounded-full"
          style={{
            background: "radial-gradient(ellipse, rgba(232,25,44,0.07) 0%, transparent 70%)",
            filter: "blur(50px)",
          }}
        />
      </div>

      {/* ── Subtle grid ── */}
      <div
        className="absolute inset-0 opacity-[0.025] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* ── Content ── */}
      <motion.div
        style={{ y, opacity }}
        className="relative z-10 container-custom text-center pt-28 pb-14"
      >
        {/* Badge */}
        <div ref={badgeRef} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-brand-red/30 bg-brand-red/10 text-brand-red text-sm font-medium mb-8">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-red opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-red" />
          </span>
          New Arrivals Now Live — Shop the Latest Tech
          <ArrowRight className="w-3.5 h-3.5" />
        </div>

        {/* Title */}
        <h1
          ref={titleRef}
          className="text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-black tracking-tight text-white leading-[0.92] mb-6"
        >
          The Future of{" "}
          <span className="relative inline-block">
            <span className="gradient-text">Electronics</span>
            <motion.div
              className="absolute -bottom-2 left-0 right-0 h-[3px] bg-gradient-to-r from-brand-red/0 via-brand-red to-brand-red/0 rounded-full"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 1.2, duration: 0.9, ease: "easeOut" }}
            />
          </span>
          <br />
          <span className="gradient-text-silver">Is Here</span>
        </h1>

        {/* Subtitle */}
        <p
          ref={subRef}
          className="text-lg sm:text-xl text-white/55 max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Discover a curated collection of premium electronics, cutting-edge gadgets,
          and innovative accessories — delivered across Pakistan.
        </p>

        {/* Feature pills */}
        <div ref={pillsRef} className="flex flex-wrap justify-center gap-2.5 mb-10">
          {badges.map((badge) => (
            <div
              key={badge.label}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/8 border border-white/10 text-white/70 text-xs font-medium backdrop-blur-sm"
            >
              <badge.icon className="w-3.5 h-3.5 text-brand-red" />
              {badge.label}
            </div>
          ))}
        </div>

        {/* CTAs */}
        <div ref={ctaRef} className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Link
            href="/shop"
            className="group relative inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-brand-red text-white font-bold text-base overflow-hidden transition-all duration-300 hover:shadow-brand-glow-lg hover:scale-[1.03]"
          >
            <span className="relative z-10">Shop Now</span>
            <ArrowRight className="relative z-10 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-brand-red-light to-brand-red"
              initial={{ x: "100%" }}
              whileHover={{ x: 0 }}
              transition={{ duration: 0.3 }}
            />
          </Link>

          <Link
            href="/brands"
            className="group inline-flex items-center gap-3 px-7 py-4 rounded-2xl border border-white/15 text-white font-semibold text-base hover:bg-white/8 hover:border-white/25 transition-all duration-300 backdrop-blur-sm"
          >
            <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center group-hover:bg-white/25 transition-colors">
              <Star className="w-3.5 h-3.5 text-white fill-white" />
            </div>
            Explore Brands
          </Link>
        </div>

        {/* Stats */}
        <div ref={statsRef} className="grid grid-cols-2 md:grid-cols-4 gap-5 max-w-xl mx-auto">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.1 + i * 0.1, duration: 0.4 }}
              className="text-center"
            >
              <div className="text-2xl md:text-3xl font-black gradient-text mb-0.5">{stat.value}</div>
              <div className="text-[11px] text-white/40 font-medium uppercase tracking-wide">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-white/25 text-[10px] font-medium tracking-[0.25em] uppercase">Scroll</span>
        <motion.div
          animate={{ y: [0, 7, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          className="w-5 h-8 rounded-full border border-white/15 flex items-start justify-center pt-1.5"
        >
          <div className="w-1 h-2 rounded-full bg-brand-red" />
        </motion.div>
      </motion.div>
    </section>
  );
}
