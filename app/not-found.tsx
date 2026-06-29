import Link from "next/link";
import { Home, Search, ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full opacity-10"
          style={{
            background: "radial-gradient(ellipse, #E8192C 0%, transparent 70%)",
            filter: "blur(80px)",
          }}
        />
      </div>

      <div className="relative text-center px-6 max-w-lg mx-auto">
        {/* 404 */}
        <div
          className="text-[9rem] sm:text-[12rem] font-black leading-none mb-2 select-none"
          style={{
            background: "linear-gradient(135deg, #E8192C 0%, #FF4D5E 50%, #E8192C 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          404
        </div>

        {/* Divider */}
        <div className="w-16 h-1 bg-gradient-to-r from-brand-red/0 via-brand-red to-brand-red/0 rounded-full mx-auto mb-6" />

        <h1 className="text-2xl md:text-3xl font-black mb-4 tracking-tight">
          Page Not Found
        </h1>
        <p className="text-muted-foreground mb-10 leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back to the good stuff.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="group flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-red text-white font-bold text-sm hover:bg-brand-red-dark transition-colors hover:shadow-brand-glow"
          >
            <Home className="w-4 h-4" />
            Go Home
          </Link>
          <Link
            href="/shop"
            className="group flex items-center gap-2 px-6 py-3 rounded-xl border border-border text-sm font-semibold hover:bg-muted hover:border-brand-red/30 transition-all"
          >
            <Search className="w-4 h-4" />
            Browse Products
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <p className="mt-8 text-xs text-muted-foreground/50">
          Error code: 404 · PrimeXElectronics
        </p>
      </div>
    </div>
  );
}
