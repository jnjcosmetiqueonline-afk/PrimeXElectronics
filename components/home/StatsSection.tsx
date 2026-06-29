"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import CountUp from "react-countup";
import { Users, Package, Star, Award, Zap, Globe } from "lucide-react";

const stats = [
  {
    icon: Users,
    value: 50000,
    suffix: "+",
    label: "Happy Customers",
    color: "from-blue-500 to-cyan-500",
  },
  {
    icon: Package,
    value: 10000,
    suffix: "+",
    label: "Products",
    color: "from-violet-500 to-purple-600",
  },
  {
    icon: Star,
    value: 4.9,
    suffix: "★",
    label: "Avg. Rating",
    decimals: 1,
    color: "from-amber-400 to-orange-500",
  },
  {
    icon: Award,
    value: 99,
    suffix: "%",
    label: "Satisfaction",
    color: "from-emerald-500 to-green-600",
  },
  {
    icon: Zap,
    value: 24,
    suffix: "/7",
    label: "Support",
    color: "from-brand-red to-rose-600",
  },
  {
    icon: Globe,
    value: 140,
    suffix: "+",
    label: "Cities in Pakistan",
    color: "from-teal-500 to-cyan-600",
  },
];

export function StatsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-brand-red/3 to-transparent" />
      <div className="absolute inset-0 mesh-gradient opacity-20" />

      <div ref={ref} className="container-custom relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="text-sm font-medium text-brand-red uppercase tracking-wider block mb-3">
            By the Numbers
          </span>
          <h2 className="section-heading">
            Trusted by{" "}
            <span className="gradient-text">Thousands</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 32, scale: 0.88 }}
              animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
              transition={{ duration: 0.5, delay: i * 0.08, ease: "easeOut" }}
              className="glass-card rounded-2xl p-5 text-center group hover:-translate-y-1.5 transition-all duration-300 hover:border-brand-red/20"
            >
              <div
                className={`w-11 h-11 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mx-auto mb-3.5 group-hover:scale-110 transition-transform duration-300 shadow-lg`}
              >
                <stat.icon className="w-5.5 h-5.5 text-white" />
              </div>
              <div className="text-[1.6rem] font-black mb-0.5 leading-none">
                {isInView && (
                  <CountUp
                    end={stat.value}
                    decimals={stat.decimals ?? 0}
                    duration={2.2}
                    delay={0.2 + i * 0.08}
                    suffix={stat.suffix}
                  />
                )}
              </div>
              <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
