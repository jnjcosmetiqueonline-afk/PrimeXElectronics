"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronRight, CreditCard, Lock, MapPin, Package, AlertCircle, Banknote } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "@/hooks/useCartStore";
import { formatPrice, generateOrderNumber } from "@/lib/utils";
import { toast } from "sonner";
import Image from "next/image";
import { getImageUrl } from "@/lib/utils";
import Link from "next/link";

type Step = "shipping" | "review" | "payment";

interface ShippingForm {
  firstName: string; lastName: string; email: string; phone: string;
  address1: string; address2: string; city: string; state: string;
  postalCode: string; country: string;
}

const SHIPPING_COST = 150;
const FREE_SHIPPING = 2000;

const STEPS: { id: Step; label: string; icon: typeof Check }[] = [
  { id: "shipping", label: "Shipping", icon: MapPin },
  { id: "review", label: "Review", icon: Package },
  { id: "payment", label: "Payment", icon: CreditCard },
];

export default function CheckoutPage() {
  const router = useRouter();
  const supabase = createClient();
  const { items, getSubtotal, clearCart } = useCartStore();
  const [step, setStep] = useState<Step>("shipping");
  const [placing, setPlacing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "cod">("cod");
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);

  const [shipping, setShipping] = useState<ShippingForm>({
    firstName: "", lastName: "", email: "", phone: "",
    address1: "", address2: "", city: "", state: "", postalCode: "", country: "Pakistan",
  });

  const subtotal = getSubtotal();
  const shippingCost = subtotal >= FREE_SHIPPING ? 0 : SHIPPING_COST;
  const total = subtotal + shippingCost;

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user: u } }) => {
      if (u) { setUser(u); setShipping((s) => ({ ...s, email: u.email || "" })); }
    });
  }, [supabase]);

  useEffect(() => {
    if (items.length === 0) router.push("/cart");
  }, [items, router]);

  const handlePlaceOrder = async () => {
    setPlacing(true);
    try {
      const orderNumber = generateOrderNumber();
      const { data: order, error } = await supabase.from("orders").insert({
        order_number: orderNumber,
        user_id: user?.id || null,
        guest_email: user ? null : shipping.email,
        status: "pending",
        payment_status: "pending",
        payment_method: paymentMethod,
        subtotal,
        tax: 0,
        shipping_cost: shippingCost,
        discount: 0,
        total,
        shipping_address: {
          firstName: shipping.firstName, lastName: shipping.lastName,
          address1: shipping.address1, address2: shipping.address2,
          city: shipping.city, state: shipping.state,
          postalCode: shipping.postalCode, country: shipping.country,
          phone: shipping.phone,
        },
        billing_address: {
          firstName: shipping.firstName, lastName: shipping.lastName,
          address1: shipping.address1, address2: shipping.address2,
          city: shipping.city, state: shipping.state,
          postalCode: shipping.postalCode, country: shipping.country,
        },
      }).select().single();

      if (error || !order) throw error;

      await supabase.from("order_items").insert(
        items.map((item) => ({
          order_id: order.id,
          product_id: item.product.id,
          product_name: item.product.name,
          product_sku: item.product.sku,
          product_image: item.product.thumbnail_url,
          quantity: item.quantity,
          unit_price: item.product.sale_price ?? item.product.price,
          total_price: (item.product.sale_price ?? item.product.price) * item.quantity,
        }))
      );

      clearCart();
      router.push(`/order-confirmation/${order.id}`);
    } catch {
      toast.error("Failed to place order. Please try again.");
      setPlacing(false);
    }
  };

  const stepIndex = STEPS.findIndex((s) => s.id === step);
  const isShippingValid = shipping.firstName && shipping.lastName && shipping.email && shipping.address1 && shipping.city && shipping.state && shipping.postalCode;

  return (
    <div className="min-h-screen pt-20 pb-10">
      <div className="container-custom py-8 max-w-5xl">
        {/* Header */}
        <div className="mb-8">
          <Link href="/cart" className="text-sm text-muted-foreground hover:text-foreground transition-colors mb-4 inline-flex items-center gap-1">
            ← Back to cart
          </Link>
          <h1 className="text-3xl font-black">Checkout</h1>
        </div>

        {/* Steps */}
        <div className="flex items-center mb-10">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all font-bold text-sm ${
                  i < stepIndex ? "bg-brand-red border-brand-red text-white" :
                  i === stepIndex ? "border-brand-red text-brand-red" :
                  "border-border text-muted-foreground"
                }`}>
                  {i < stepIndex ? <Check className="w-5 h-5" /> : i + 1}
                </div>
                <span className={`text-xs mt-1 font-medium ${i === stepIndex ? "text-brand-red" : "text-muted-foreground"}`}>{s.label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-3 mb-4 transition-all ${i < stepIndex ? "bg-brand-red" : "bg-border"}`} />
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {step === "shipping" && (
                <motion.div key="shipping" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="glass-card rounded-2xl p-6 space-y-5">
                  <h2 className="font-bold text-xl">Shipping Address</h2>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { key: "firstName", label: "First Name", span: 1 },
                      { key: "lastName", label: "Last Name", span: 1 },
                      { key: "email", label: "Email Address", span: 2, type: "email" },
                      { key: "phone", label: "Phone Number", span: 2, type: "tel" },
                      { key: "address1", label: "Address Line 1", span: 2 },
                      { key: "address2", label: "Address Line 2 (optional)", span: 2 },
                      { key: "city", label: "City", span: 1 },
                      { key: "state", label: "State / Province", span: 1 },
                      { key: "postalCode", label: "Postal Code", span: 1 },
                      { key: "country", label: "Country", span: 1 },
                    ].map(({ key, label, span, type = "text" }) => (
                      <div key={key} className={span === 2 ? "col-span-2" : ""}>
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1.5">{label}</label>
                        <input
                          type={type}
                          value={shipping[key as keyof ShippingForm]}
                          onChange={(e) => setShipping((s) => ({ ...s, [key]: e.target.value }))}
                          className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red/50 transition-all"
                          placeholder={label}
                        />
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => isShippingValid && setStep("review")}
                    disabled={!isShippingValid}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-brand-red text-white font-bold text-base hover:bg-brand-red-dark disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-2"
                  >
                    Continue to Review
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </motion.div>
              )}

              {step === "review" && (
                <motion.div key="review" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <div className="glass-card rounded-2xl p-6">
                    <h2 className="font-bold text-xl mb-4">Shipping Address</h2>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p className="font-semibold text-foreground">{shipping.firstName} {shipping.lastName}</p>
                      <p>{shipping.address1}{shipping.address2 && `, ${shipping.address2}`}</p>
                      <p>{shipping.city}, {shipping.state} {shipping.postalCode}</p>
                      <p>{shipping.country}</p>
                      <p>{shipping.phone}</p>
                    </div>
                    <button onClick={() => setStep("shipping")} className="mt-3 text-sm text-brand-red hover:underline">Edit</button>
                  </div>
                  <div className="glass-card rounded-2xl p-6">
                    <h2 className="font-bold text-xl mb-4">Order Items</h2>
                    <div className="space-y-3">
                      {items.map((item) => (
                        <div key={item.product.id} className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                            <Image src={getImageUrl(item.product.thumbnail_url)} alt={item.product.name} width={48} height={48} className="w-full h-full object-contain p-1" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium line-clamp-1">{item.product.name}</p>
                            <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                          </div>
                          <p className="text-sm font-bold">{formatPrice((item.product.sale_price ?? item.product.price) * item.quantity)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <button onClick={() => setStep("payment")} className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-brand-red text-white font-bold text-base hover:bg-brand-red-dark transition-all">
                    Continue to Payment <ChevronRight className="w-5 h-5" />
                  </button>
                </motion.div>
              )}

              {step === "payment" && (
                <motion.div key="payment" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="glass-card rounded-2xl p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-xl">Payment Method</h2>
                    <div className="flex items-center gap-1.5 text-xs bg-green-500/10 text-green-600 dark:text-green-400 px-3 py-1.5 rounded-full">
                      <Lock className="w-3 h-3" /> Secure Checkout
                    </div>
                  </div>

                  {/* Payment method selector */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("cod")}
                      className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all duration-200 ${
                        paymentMethod === "cod"
                          ? "border-brand-red bg-brand-red/10 text-brand-red"
                          : "border-border hover:border-brand-red/40 text-muted-foreground"
                      }`}
                    >
                      <Banknote className="w-7 h-7" />
                      <span className="text-sm font-bold">Cash on Delivery</span>
                      <span className="text-xs opacity-70">Pay when you receive</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("card")}
                      className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all duration-200 ${
                        paymentMethod === "card"
                          ? "border-brand-red bg-brand-red/10 text-brand-red"
                          : "border-border hover:border-brand-red/40 text-muted-foreground"
                      }`}
                    >
                      <CreditCard className="w-7 h-7" />
                      <span className="text-sm font-bold">Credit / Debit Card</span>
                      <span className="text-xs opacity-70">Pay securely online</span>
                    </button>
                  </div>

                  {/* COD info */}
                  {paymentMethod === "cod" && (
                    <div className="flex items-start gap-3 p-4 rounded-2xl bg-green-500/10 border border-green-500/20">
                      <Banknote className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-green-600 dark:text-green-400">Cash on Delivery Selected</p>
                        <p className="text-xs text-muted-foreground mt-0.5">You will pay <span className="font-bold text-foreground">{formatPrice(total)}</span> in cash when your order is delivered. No payment needed now.</p>
                      </div>
                    </div>
                  )}

                  {/* Card fields — only shown when card is selected */}
                  {paymentMethod === "card" && (
                    <div className="space-y-4">
                      <div>
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1.5">Card Number</label>
                        <input type="text" placeholder="1234 5678 9012 3456" maxLength={19} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-brand-red/30 font-mono" />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1.5">Cardholder Name</label>
                        <input type="text" placeholder="Name on card" className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-brand-red/30" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1.5">Expiry Date</label>
                          <input type="text" placeholder="MM / YY" maxLength={7} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-brand-red/30 font-mono" />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1.5">CVV</label>
                          <input type="text" placeholder="123" maxLength={4} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-brand-red/30 font-mono" />
                        </div>
                      </div>
                      <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs">
                        <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>This is a demo checkout. No real payment will be processed.</span>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={handlePlaceOrder}
                    disabled={placing}
                    className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-brand-red text-white font-black text-base hover:bg-brand-red-dark hover:shadow-brand-glow disabled:opacity-60 transition-all"
                  >
                    {paymentMethod === "cod" ? <Banknote className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                    {placing ? "Placing Order..." : `Place Order · ${formatPrice(total)}`}
                  </button>

                  <p className="text-xs text-center text-muted-foreground">By placing your order, you agree to our Terms of Service and Privacy Policy.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Summary Sidebar */}
          <div>
            <div className="glass-card rounded-2xl p-5 sticky top-24">
              <h3 className="font-bold mb-4">Order Summary</h3>
              <div className="space-y-3 text-sm border-b border-border pb-4 mb-4 max-h-48 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.product.id} className="flex justify-between">
                    <span className="text-muted-foreground line-clamp-1 flex-1 mr-2">{item.product.name} ×{item.quantity}</span>
                    <span className="font-medium flex-shrink-0">{formatPrice((item.product.sale_price ?? item.product.price) * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span className={shippingCost === 0 ? "text-green-500" : ""}>{shippingCost === 0 ? "FREE" : formatPrice(shippingCost)}</span></div>
                <div className="flex justify-between pt-2 border-t border-border font-bold text-base">
                  <span>Total</span>
                  <span className="gradient-text">{formatPrice(total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
