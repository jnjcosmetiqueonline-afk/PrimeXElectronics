"use client";

import { useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { ChevronDown, MessageCircle } from "lucide-react";

const faqs = [
  {
    q: "How long does delivery take?",
    a: "Karachi, Lahore, and Islamabad receive next-day delivery on most orders placed before 2 PM. Other major cities take 2-3 business days. Remote areas 4-6 days. All orders ship via TCS, Leopards, or M&P Express.",
  },
  {
    q: "Is Cash on Delivery available?",
    a: "Yes! Cash on Delivery is available on all orders nationwide. You pay the rider when your parcel arrives — no card or online payment needed. COD is our most popular payment option.",
  },
  {
    q: "What is your return & exchange policy?",
    a: "We offer a 7-day easy return and 30-day exchange policy. Items must be in original sealed condition. For defective products, we arrange a free pickup and replacement within 3-5 business days.",
  },
  {
    q: "Are all products 100% original?",
    a: "Absolutely. Every product is sourced directly from official brand distributors in Pakistan and internationally. All items include official manufacturer warranty cards and original retail packaging.",
  },
  {
    q: "Do you offer price matching?",
    a: "Yes! Show us any authorized retailer's lower price for the same product and we'll match it instantly. Just send us a screenshot on WhatsApp (+92 333 0311577) and we'll adjust your order.",
  },
  {
    q: "What warranty do products come with?",
    a: "All products carry manufacturer warranty — typically 1 year for electronics. Apple products include official Apple Pakistan warranty. Samsung carries official Samsung warranty. We also offer extended warranty add-ons at checkout.",
  },
  {
    q: "Is free shipping available?",
    a: "Yes! Free shipping on all orders above Rs 2,000. Orders below that have a flat Rs 150 shipping charge across Pakistan. Express same-day delivery is available in Karachi for select products.",
  },
  {
    q: "How do I track my order?",
    a: "Once dispatched, you'll receive a tracking number via SMS and WhatsApp. Track live on the TCS, Leopards, or M&P website. You can also track via My Orders in your PrimeX account.",
  },
];

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section ref={ref} className="py-24 relative overflow-hidden">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="text-sm font-medium text-brand-red uppercase tracking-widest block mb-3">
            Got Questions?
          </span>
          <h2 className="section-heading">
            Everything You Need{" "}
            <span className="gradient-text">to Know</span>
          </h2>
          <p className="text-muted-foreground mt-3 max-w-md mx-auto">
            Can&apos;t find the answer? Reach us on WhatsApp in under 5 minutes.
          </p>
        </motion.div>

        <div className="max-w-3xl mx-auto space-y-2.5">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.05, duration: 0.4 }}
              className="rounded-2xl border border-border/70 bg-card overflow-hidden transition-all duration-200 hover:border-brand-red/25"
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-4.5 text-left group"
                aria-expanded={openIndex === i}
              >
                <span className="font-semibold text-sm md:text-base pr-6 group-hover:text-brand-red transition-colors duration-200">
                  {faq.q}
                </span>
                <span className={`flex-shrink-0 w-7 h-7 rounded-full border border-border flex items-center justify-center transition-all duration-300 ${
                  openIndex === i ? "bg-brand-red border-brand-red" : "bg-transparent group-hover:border-brand-red/40"
                }`}>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-300 ${
                      openIndex === i ? "rotate-180 text-white" : "text-muted-foreground"
                    }`}
                  />
                </span>
              </button>

              <AnimatePresence initial={false}>
                {openIndex === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="px-6 pb-5 pt-1 text-sm text-muted-foreground leading-relaxed border-t border-border/50">
                      {faq.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="mt-12 text-center"
        >
          <p className="text-sm text-muted-foreground mb-4">
            Still have questions? We reply within minutes.
          </p>
          <a
            href="https://wa.me/923330311577"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-7 py-3 rounded-2xl bg-[#25D366] text-white font-bold text-sm hover:bg-[#20BA5C] transition-colors shadow-lg hover:shadow-xl"
          >
            <MessageCircle className="w-4 h-4" />
            Chat on WhatsApp
          </a>
        </motion.div>
      </div>
    </section>
  );
}
