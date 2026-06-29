"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Package, Heart, Star, MapPin, Camera, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types";
import { toast } from "sonner";
import Image from "next/image";

export default function AccountPage() {
  const supabase = createClient();
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({ orders: 0, wishlist: 0, reviews: 0, addresses: 0 });
  const [form, setForm] = useState({ full_name: "", phone: "" });

  useEffect(() => {
    async function load() {
      const { data: { user: u } } = await supabase.auth.getUser();
      if (!u) return;
      const { data: p } = await supabase.from("profiles").select("*").eq("id", u.id).single();
      setUser(p);
      setForm({ full_name: p?.full_name || "", phone: p?.phone || "" });

      const [{ count: orders }, { count: wishlist }, { count: reviews }, { count: addresses }] = await Promise.all([
        supabase.from("orders").select("*", { count: "exact", head: true }).eq("user_id", u.id),
        supabase.from("wishlist_items").select("*", { count: "exact", head: true }).eq("user_id", u.id),
        supabase.from("reviews").select("*", { count: "exact", head: true }).eq("user_id", u.id),
        supabase.from("addresses").select("*", { count: "exact", head: true }).eq("user_id", u.id),
      ]);
      setStats({ orders: orders || 0, wishlist: wishlist || 0, reviews: reviews || 0, addresses: addresses || 0 });
      setLoading(false);
    }
    load();
  }, [supabase]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").update({ full_name: form.full_name, phone: form.phone }).eq("id", user.id);
    if (error) toast.error("Failed to save");
    else toast.success("Profile updated!");
    setSaving(false);
  };

  const statCards = [
    { icon: Package, label: "Orders", value: stats.orders, href: "/account/orders", color: "from-blue-500 to-cyan-500" },
    { icon: Heart, label: "Wishlist", value: stats.wishlist, href: "/account/wishlist", color: "from-pink-500 to-rose-500" },
    { icon: Star, label: "Reviews", value: stats.reviews, href: "/account/reviews", color: "from-amber-400 to-orange-500" },
    { icon: MapPin, label: "Addresses", value: stats.addresses, href: "/account/addresses", color: "from-purple-500 to-violet-500" },
  ];

  if (loading) return <div className="animate-pulse space-y-4">{[1,2,3].map(i=><div key={i} className="h-24 skeleton rounded-2xl"/>)}</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black mb-1">My Profile</h2>
        <p className="text-muted-foreground text-sm">Manage your account information</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map(({ icon: Icon, label, value, href, color }, i) => (
          <motion.a
            key={label}
            href={href}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="glass-card rounded-2xl p-5 hover:-translate-y-1 transition-all duration-300 cursor-pointer group"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            <div className="text-2xl font-black">{value}</div>
            <div className="text-xs text-muted-foreground font-medium mt-0.5">{label}</div>
          </motion.a>
        ))}
      </div>

      {/* Profile Form */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-brand-red/20 border-2 border-brand-red/30 flex items-center justify-center overflow-hidden">
              {user?.avatar_url ? (
                <Image src={user.avatar_url} alt="Avatar" width={80} height={80} className="object-cover" />
              ) : (
                <span className="text-brand-red font-black text-3xl">{(user?.full_name || user?.email || "U")[0].toUpperCase()}</span>
              )}
            </div>
            <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-brand-red text-white flex items-center justify-center shadow-lg hover:bg-brand-red-dark transition-colors">
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>
          <div>
            <h3 className="font-bold">{user?.full_name || "Your Name"}</h3>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
            {user?.role === "admin" && <span className="text-xs bg-brand-red/10 text-brand-red px-2 py-0.5 rounded-full font-medium mt-1 inline-block">Admin</span>}
          </div>
        </div>

        <div className="grid gap-4">
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1.5">Full Name</label>
            <input value={form.full_name} onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-brand-red/30 transition-all" placeholder="Your full name" />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1.5">Email Address</label>
            <input value={user?.email || ""} disabled className="w-full px-4 py-2.5 rounded-xl border border-border bg-muted text-sm text-muted-foreground cursor-not-allowed" />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1.5">Phone Number</label>
            <input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-brand-red/30 transition-all" placeholder="+1 (555) 000-0000" />
          </div>
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-red text-white text-sm font-semibold hover:bg-brand-red-dark disabled:opacity-60 transition-all w-fit">
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
