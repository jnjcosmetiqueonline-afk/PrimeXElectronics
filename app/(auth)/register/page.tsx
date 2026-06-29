"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, User, ArrowRight, Globe, Check } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const passwordStrength = (() => {
    const p = form.password;
    if (!p) return 0;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  })();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error("Passwords don't match"); return; }
    if (form.password.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { full_name: form.name } },
    });

    if (error) {
      const msg = error.message || (error as { error_description?: string }).error_description || "Registration failed. Please try again.";
      toast.error(msg);
    } else if (data.user) {
      await supabase.from("profiles").upsert({
        id: data.user.id,
        email: form.email,
        full_name: form.name,
        role: "customer" as const,
        is_suspended: false,
        dark_mode: false,
      });
      toast.success("Account created! Check your email to verify, then sign in.");
      router.push("/login");
    } else {
      toast.success("Check your email to confirm your account.");
      router.push("/login");
    }
    setLoading(false);
  };

  const handleGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  const strengthColors = ["", "bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-green-500"];
  const strengthLabels = ["", "Weak", "Fair", "Good", "Strong"];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h1 className="text-3xl font-black mb-1">Create account</h1>
        <p className="text-muted-foreground text-sm">Join the PrimeXElectronics community</p>
      </div>

      <button onClick={handleGoogle} className="w-full flex items-center justify-center gap-3 py-3 rounded-2xl border border-border hover:bg-muted transition-all font-semibold text-sm">
        <Globe className="w-5 h-5" />
        Continue with Google
      </button>

      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-border" />
        <span className="text-xs text-muted-foreground font-medium">OR</span>
        <div className="flex-1 h-px bg-border" />
      </div>

      <form onSubmit={handleRegister} className="space-y-4">
        {[
          { key: "name", label: "Full Name", type: "text", icon: User, placeholder: "John Doe" },
          { key: "email", label: "Email Address", type: "email", icon: Mail, placeholder: "you@example.com" },
        ].map(({ key, label, type, icon: Icon, placeholder }) => (
          <div key={key}>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1.5">{label}</label>
            <div className="relative">
              <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type={type}
                value={form[key as keyof typeof form]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                placeholder={placeholder}
                required
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red/50 transition-all"
              />
            </div>
          </div>
        ))}

        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1.5">Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              placeholder="Min. 8 characters"
              required
              minLength={8}
              className="w-full pl-10 pr-12 py-3 rounded-2xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red/50 transition-all"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {form.password && (
            <div className="mt-2">
              <div className="flex gap-1 mb-1">
                {[1, 2, 3, 4].map((i) => <div key={i} className={`flex-1 h-1 rounded-full transition-all ${i <= passwordStrength ? strengthColors[passwordStrength] : "bg-border"}`} />)}
              </div>
              <p className="text-xs text-muted-foreground">Strength: <span className="font-medium">{strengthLabels[passwordStrength]}</span></p>
            </div>
          )}
        </div>

        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1.5">Confirm Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="password"
              value={form.confirm}
              onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.value }))}
              placeholder="Repeat password"
              required
              className="w-full pl-10 pr-12 py-3 rounded-2xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red/50 transition-all"
            />
            {form.confirm && (
              <div className={`absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full flex items-center justify-center ${form.password === form.confirm ? "bg-green-500" : "bg-red-500"}`}>
                <Check className="w-2.5 h-2.5 text-white" />
              </div>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-brand-red text-white font-bold text-base hover:bg-brand-red-dark hover:shadow-brand-glow disabled:opacity-60 transition-all"
        >
          {loading ? "Creating account..." : <>Create Account <ArrowRight className="w-4 h-4" /></>}
        </button>
      </form>

      <p className="text-center text-xs text-muted-foreground">
        By creating an account, you agree to our{" "}
        <Link href="/terms" className="text-brand-red hover:underline">Terms</Link> and{" "}
        <Link href="/privacy" className="text-brand-red hover:underline">Privacy Policy</Link>
      </p>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="text-brand-red font-semibold hover:underline">Sign in</Link>
      </p>
    </motion.div>
  );
}

