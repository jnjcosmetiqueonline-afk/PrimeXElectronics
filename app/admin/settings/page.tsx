import type { Metadata } from "next";

export const metadata: Metadata = { title: "Settings" };

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Store configuration</p>
      </div>

      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h3 className="font-semibold">Store Information</h3>
        <div className="space-y-4">
          {[
            { label: "Store Name", value: "PrimeXElectronics", type: "text" },
            { label: "Support Email", value: "support@primexelectronics.com", type: "email" },
            { label: "Support Phone", value: "+1 (800) PRIME-X", type: "text" },
            { label: "Store URL", value: "https://primexelectronics.com", type: "url" },
          ].map((field) => (
            <div key={field.label}>
              <label className="block text-sm font-medium mb-1.5">{field.label}</label>
              <input
                type={field.type}
                defaultValue={field.value}
                className="w-full px-3 py-2.5 rounded-xl bg-muted border border-border text-sm outline-none focus:ring-2 focus:ring-brand-red/30"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h3 className="font-semibold">Tax & Shipping</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Tax Rate (%)</label>
            <input type="number" defaultValue="10" min="0" max="100" step="0.1"
              className="w-full px-3 py-2.5 rounded-xl bg-muted border border-border text-sm outline-none focus:ring-2 focus:ring-brand-red/30" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Standard Shipping ($)</label>
            <input type="number" defaultValue="9.99" min="0" step="0.01"
              className="w-full px-3 py-2.5 rounded-xl bg-muted border border-border text-sm outline-none focus:ring-2 focus:ring-brand-red/30" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Free Shipping Threshold ($)</label>
            <input type="number" defaultValue="50" min="0" step="1"
              className="w-full px-3 py-2.5 rounded-xl bg-muted border border-border text-sm outline-none focus:ring-2 focus:ring-brand-red/30" />
          </div>
        </div>
      </div>

      <button className="btn-primary">Save Settings</button>
    </div>
  );
}
