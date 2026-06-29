"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Truck, RotateCcw, ShieldCheck, Headphones, BadgeCheck, Zap } from "lucide-react";

const features = [
  {
    icon: Truck,
    title: "Free Delivery",
    desc: "Free shipping on all orders above Rs 2,000. Fast & reliable nationwide delivery.",
    color: "from-blue-500 to-cyan-400",
    bg: "bg-blue-500/10 border-blue-500/20",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    desc: "30-day hassle-free returns. Not satisfied? Get a full refund, no questions asked.",
    color: "from-purple-500 to-pink-400",
    bg: "bg-purple-500/10 border-purple-500/20",
  },
  {
    icon: BadgeCheck,
    title: "100% Authentic",
    desc: "Every product is sourced directly from official brand distributors. Guaranteed original.",
    color: "from-green-500 to-emerald-400",
    bg: "bg-green-500/10 border-green-500/20",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    desc: "Expert support available round the clock via WhatsApp, email, and phone.",
    color: "from-brand-red to-rose-400",
    bg: "bg-brand-red/10 border-brand-red/20",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payments",
    desc: "Shop with confidence. Cash on Delivery available — no card needed.",
    color: "from-amber-500 to-orange-400",
    bg: "bg-amber-500/10 border-amber-500/20",
  },
  {
    icon: Zap,
    title: "Instant Checkout",
    desc: "Super-fast checkout experience. Order in seconds and we'll handle the rest.",
    color: "from-teal-500 to-cyan-400",
    bg: "bg-teal-500/10 border-teal-500/20",
  },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};
const card = {
  hidden: { opacity: 0, y: 30, scale: 0.96 },
  show:   { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5 } },
};

export function WhyChooseUs() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section ref={ref} className="py-20 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-brand-red/3 via-transparent to-transparent pointer-events-none" />

      <div className="container-custom relative">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="text-sm font-medium text-brand-red uppercase tracking-wider block mb-3">
            Why PrimeXElectronics
          </span>
          <h2 className="section-heading">
            The PrimeX{" "}
            <span className="gradient-text">Promise</span>
          </h2>
          <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
            We&apos;re committed to making your shopping experience as smooth, safe, and satisfying as possible.
          </p>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          animate={isInView ? "show" : "hidden"}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {features.map((f) => (
            <motion.div
              key={f.title}
              variants={card}
              className={`glass-card rounded-2xl p-6 border ${f.bg} hover:-translate-y-1 transition-all duration-300 group`}
            >
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-5 shadow-md group-hover:scale-110 transition-transform duration-300`}>
                <f.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-base mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
