"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });
    if (error) {
      toast.error(error.message);
    } else {
      setSent(true);
    }
    setLoading(false);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {sent ? (
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-green-500/10 border-2 border-green-500/20 flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
          <h2 className="text-2xl font-black">Check your email</h2>
          <p className="text-muted-foreground text-sm">We sent a password reset link to <span className="font-semibold text-foreground">{email}</span>. Check your spam folder if you don&apos;t see it.</p>
          <Link href="/login" className="inline-flex items-center gap-2 text-sm text-brand-red hover:underline font-medium">
            <ArrowLeft className="w-4 h-4" /> Back to sign in
          </Link>
        </div>
      ) : (
        <>
          <div>
            <h1 className="text-3xl font-black mb-1">Reset password</h1>
            <p className="text-muted-foreground text-sm">Enter your email and we&apos;ll send you a reset link.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red/50 transition-all"
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="w-full py-3.5 rounded-2xl bg-brand-red text-white font-bold text-base hover:bg-brand-red-dark disabled:opacity-60 transition-all">
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
          <Link href="/login" className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to sign in
          </Link>
        </>
      )}
    </motion.div>
  );
}
