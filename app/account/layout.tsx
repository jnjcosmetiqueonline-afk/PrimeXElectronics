"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  User, Package, Heart, MapPin, Star, Settings, LogOut,
  Shield, Bell, ChevronRight, Menu, X
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import type { Profile } from "@/types";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/account", label: "Profile", icon: User, exact: true },
  { href: "/account/orders", label: "My Orders", icon: Package },
  { href: "/account/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/reviews", label: "My Reviews", icon: Star },
  { href: "/account/notifications", label: "Notifications", icon: Bell },
  { href: "/account/settings", label: "Settings", icon: Settings },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [user, setUser] = useState<Profile | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user: u } }) => {
      if (!u) { router.push("/login"); return; }
      const { data } = await supabase.from("profiles").select("*").eq("id", u.id).single();
      setUser(data);
    });
  }, [supabase, router]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const SidebarContent = () => (
    <div className="space-y-1">
      {/* Profile Header */}
      <div className="p-4 mb-2">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-brand-red/20 border-2 border-brand-red/30 flex items-center justify-center overflow-hidden">
            {user?.avatar_url ? (
              <Image src={user.avatar_url} alt={user.full_name || ""} width={48} height={48} className="object-cover" />
            ) : (
              <span className="text-brand-red font-black text-lg">
                {(user?.full_name || user?.email || "U")[0].toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm truncate">{user?.full_name || "My Account"}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {navItems.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setMobileOpen(false)}
            className={cn("flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all group", active ? "bg-brand-red/10 text-brand-red" : "text-muted-foreground hover:text-foreground hover:bg-muted")}
          >
            <Icon className="w-4 h-4" />
            {label}
            <ChevronRight className={cn("w-3.5 h-3.5 ml-auto opacity-0 group-hover:opacity-100 transition-all", active && "opacity-100")} />
          </Link>
        );
      })}

      {user?.role === "admin" && (
        <Link href="/admin" className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-brand-red hover:bg-brand-red/5 transition-all mt-2 border-t border-border pt-4">
          <Shield className="w-4 h-4" /> Admin Panel
        </Link>
      )}

      <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-all mt-2">
        <LogOut className="w-4 h-4" /> Sign Out
      </button>
    </div>
  );

  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-20">
        <div className="container-custom py-8">
          {/* Mobile Header */}
          <div className="flex items-center justify-between mb-6 lg:hidden">
            <h1 className="text-xl font-bold">My Account</h1>
            <button onClick={() => setMobileOpen(true)} className="p-2 rounded-xl border border-border hover:bg-muted">
              <Menu className="w-5 h-5" />
            </button>
          </div>

          <div className="flex gap-8">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:block w-64 flex-shrink-0">
              <div className="glass-card rounded-2xl p-3 sticky top-24">
                <SidebarContent />
              </div>
            </aside>

            {/* Content */}
            <main className="flex-1 min-w-0">{children}</main>
          </div>
        </div>
      </div>
      <Footer />

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)} />
          <motion.div initial={{ x: "-100%" }} animate={{ x: 0 }} transition={{ type: "spring", damping: 30 }} className="fixed inset-y-0 left-0 z-50 w-72 glass-card border-r border-border p-3 overflow-y-auto">
            <div className="flex justify-end mb-2">
              <button onClick={() => setMobileOpen(false)} className="p-2 rounded-lg hover:bg-muted"><X className="w-4 h-4" /></button>
            </div>
            <SidebarContent />
          </motion.div>
        </>
      )}
    </>
  );
}
