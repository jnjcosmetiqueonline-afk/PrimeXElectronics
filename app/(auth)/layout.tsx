import Image from "next/image";
import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-black items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-red/20 via-black to-black" />
          <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full" style={{ background: "radial-gradient(ellipse, rgba(232,25,44,0.2) 0%, transparent 70%)", filter: "blur(60px)" }} />
          <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full" style={{ background: "radial-gradient(ellipse, rgba(232,25,44,0.1) 0%, transparent 70%)", filter: "blur(80px)" }} />
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        </div>
        <div className="relative z-10 text-center px-12 max-w-md">
          <Link href="/" className="inline-block mb-8">
            <div className="w-20 h-20 rounded-2xl overflow-hidden ring-2 ring-brand-red/30 mx-auto">
              <Image src="/logo.jpg" alt="PrimeXElectronics" width={80} height={80} className="w-full h-full object-cover" />
            </div>
          </Link>
          <h2 className="text-3xl font-black text-white mb-4">
            The Future of{" "}
            <span className="bg-gradient-to-r from-brand-red via-brand-red-light to-brand-red bg-clip-text text-transparent">Electronics</span>
          </h2>
          <p className="text-white/60 leading-relaxed">Join thousands of tech enthusiasts who trust PrimeXElectronics for their premium gadget needs.</p>
          <div className="grid grid-cols-3 gap-4 mt-10">
            {[["50K+", "Customers"], ["10K+", "Products"], ["4.9★", "Rating"]].map(([v, l]) => (
              <div key={l} className="p-4 rounded-2xl border border-white/10 bg-white/5">
                <div className="text-2xl font-black text-brand-red">{v}</div>
                <div className="text-xs text-white/50 mt-1">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-background">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 text-center">
            <Link href="/">
              <Image src="/logo.jpg" alt="PrimeXElectronics" width={56} height={56} className="rounded-xl mx-auto object-cover" />
            </Link>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
