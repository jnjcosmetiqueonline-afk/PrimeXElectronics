"use client";

import { useRef, useState, useEffect } from "react";
import { motion, useInView } from "framer-motion";
import { Star, Quote, MapPin } from "lucide-react";

const testimonials = [
  {
    id: 1,
    name: "Ahmed Raza",
    city: "Karachi",
    role: "Software Engineer",
    initials: "AR",
    color: "from-blue-500 to-indigo-600",
    rating: 5,
    content:
      "Ordered the Sony WH-1000XM6 and it arrived next day in perfect packaging. Sound quality is mind-blowing. PrimeX is the only electronics store I trust now.",
    product: "Sony WH-1000XM6",
    verified: true,
  },
  {
    id: 2,
    name: "Sana Malik",
    city: "Lahore",
    role: "UI/UX Designer",
    initials: "SM",
    color: "from-rose-500 to-pink-600",
    rating: 5,
    content:
      "Got the iPhone 16 Pro Max with Cash on Delivery — no hassle at all. Product was 100% original, sealed box with warranty card. Absolutely satisfied!",
    product: "iPhone 16 Pro Max",
    verified: true,
  },
  {
    id: 3,
    name: "Usman Sheikh",
    city: "Islamabad",
    role: "Content Creator",
    initials: "US",
    color: "from-emerald-500 to-teal-600",
    rating: 5,
    content:
      "MacBook Pro M4 delivered in 2 days to Islamabad. Unboxing experience was premium. Their WhatsApp support team was incredibly helpful throughout the process.",
    product: "MacBook Pro M4",
    verified: true,
  },
  {
    id: 4,
    name: "Fatima Khan",
    city: "Rawalpindi",
    role: "Medical Student",
    initials: "FK",
    color: "from-violet-500 to-purple-600",
    rating: 5,
    content:
      "Bought the iPad Pro for my studies. Price was the best I found in Pakistan, and they matched it when I showed them a competitor. Highly recommend!",
    product: "iPad Pro M4",
    verified: true,
  },
  {
    id: 5,
    name: "Hassan Ali",
    city: "Faisalabad",
    role: "Business Owner",
    initials: "HA",
    color: "from-amber-500 to-orange-600",
    rating: 5,
    content:
      "Ordered 5 Samsung Galaxy S25 Ultras for my team. Bulk pricing was excellent, delivery was on time. PrimeX is my go-to for all corporate tech purchases.",
    product: "Samsung Galaxy S25 Ultra",
    verified: true,
  },
];


export function TestimonialsSection() {
  const ref     = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const [active, setActive] = useState(0);

  // Auto-advance
  useEffect(() => {
    const id = setInterval(() => setActive((c) => (c + 1) % testimonials.length), 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <section ref={ref} className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-brand-red/[0.03] to-transparent pointer-events-none" />
      <div className="absolute inset-0 mesh-gradient opacity-30 pointer-events-none" />

      <div className="container-custom relative">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-sm font-medium text-brand-red uppercase tracking-widest block mb-3">
            Customer Stories
          </span>
          <h2 className="section-heading">
            Loved Across{" "}
            <span className="gradient-text">Pakistan</span>
          </h2>
          <p className="text-muted-foreground mt-3 max-w-lg mx-auto text-base">
            Join thousands of happy customers from Karachi to Islamabad who trust PrimeXElectronics for every tech purchase.
          </p>
        </motion.div>

        {/* Cards grid — show 3 on md, 1 on mobile */}
        <div className="hidden md:grid md:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {testimonials.slice(0, 3).map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 32 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.55, delay: i * 0.1 }}
            >
              <TestimonialCard t={t} highlight={i === 1} />
            </motion.div>
          ))}
        </div>

        {/* Mobile: single active card */}
        <div className="md:hidden">
          <div className="relative overflow-hidden">
            <motion.div
              key={active}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.35 }}
            >
              <TestimonialCard t={testimonials[active]} highlight />
            </motion.div>
          </div>

          {/* Dots */}
          <div className="flex justify-center gap-2 mt-6">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                aria-label={`Go to testimonial ${i + 1}`}
                className={`rounded-full transition-all duration-300 ${
                  i === active ? "w-6 h-2 bg-brand-red" : "w-2 h-2 bg-border hover:bg-muted-foreground"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Summary stat row */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-14 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-center"
        >
          {[
            { label: "Happy Customers", value: "50,000+" },
            { label: "Average Rating",  value: "4.9 ★" },
            { label: "Verified Reviews", value: "12,400+" },
            { label: "Cities Served",    value: "140+" },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-2xl font-black gradient-text">{s.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function TestimonialCard({
  t,
  highlight,
}: {
  t: (typeof testimonials)[0];
  highlight?: boolean;
}) {
  return (
    <div
      className={`relative rounded-2xl p-6 border transition-all duration-300 h-full flex flex-col ${
        highlight
          ? "bg-card border-brand-red/30 shadow-brand-glow ring-1 ring-brand-red/20"
          : "bg-card/60 border-border hover:border-brand-red/20 hover:shadow-premium"
      }`}
    >
      <Quote className="w-7 h-7 text-brand-red/25 mb-4 flex-shrink-0" />

      {/* Stars */}
      <div className="flex gap-0.5 mb-3">
        {[...Array(t.rating)].map((_, i) => (
          <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
        ))}
      </div>

      {/* Content */}
      <p className="text-sm text-muted-foreground leading-relaxed flex-1 mb-5">
        &ldquo;{t.content}&rdquo;
      </p>

      {/* Author */}
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${t.color} flex items-center justify-center flex-shrink-0`}>
          <span className="text-white font-black text-sm">{t.initials}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm truncate">{t.name}</p>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="w-2.5 h-2.5" />
            {t.city} · {t.role}
          </div>
        </div>
        {t.verified && (
          <span className="text-[10px] text-green-500 font-bold bg-green-500/10 px-2 py-0.5 rounded-full flex-shrink-0">
            Verified
          </span>
        )}
      </div>

      {/* Purchased */}
      <div className="mt-4 pt-4 border-t border-border/60">
        <p className="text-[11px] text-muted-foreground">
          Purchased{" "}
          <span className="text-brand-red font-semibold">{t.product}</span>
        </p>
      </div>
    </div>
  );
}
