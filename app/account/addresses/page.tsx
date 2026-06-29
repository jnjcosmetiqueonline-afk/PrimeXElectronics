"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Edit, Trash2, MapPin, Star, X, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import type { Address } from "@/types";

const emptyForm = {
  first_name: "", last_name: "", company: "", address_line1: "",
  address_line2: "", city: "", state: "", postal_code: "", country: "US", phone: "",
  type: "shipping" as "shipping" | "billing", is_default: false,
};

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      supabase.from("addresses").select("*").eq("user_id", user.id).then(({ data }) => {
        setAddresses(data || []);
        setLoading(false);
      });
    });
  }, [supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    if (editingId) {
      const { data, error } = await supabase.from("addresses").update(form).eq("id", editingId).select().single();
      if (error) toast.error(error.message);
      else { setAddresses((p) => p.map((a) => (a.id === editingId ? data : a))); toast.success("Address updated!"); }
    } else {
      const { data, error } = await supabase.from("addresses").insert({ ...form, user_id: user.id }).select().single();
      if (error) toast.error(error.message);
      else { setAddresses((p) => [...p, data]); toast.success("Address added!"); }
    }
    setShowForm(false);
    setSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this address?")) return;
    await supabase.from("addresses").delete().eq("id", id);
    setAddresses((p) => p.filter((a) => a.id !== id));
    toast.success("Address deleted");
  };

  const inputClass = "w-full px-3 py-2 rounded-xl bg-muted border border-border text-sm outline-none focus:ring-2 focus:ring-brand-red/30";

  if (loading) return <div className="py-20 text-center text-muted-foreground"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Addresses</h1>
        <button onClick={() => { setForm(emptyForm); setEditingId(null); setShowForm(true); }} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Address
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="glass-card rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-premium">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-lg">{editingId ? "Edit" : "New"} Address</h3>
                <button onClick={() => setShowForm(false)}><X className="w-4 h-4" /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="block text-sm font-medium mb-1">First Name</label><input value={form.first_name} onChange={(e) => setForm((f) => ({ ...f, first_name: e.target.value }))} required className={inputClass} /></div>
                  <div><label className="block text-sm font-medium mb-1">Last Name</label><input value={form.last_name} onChange={(e) => setForm((f) => ({ ...f, last_name: e.target.value }))} required className={inputClass} /></div>
                </div>
                <div><label className="block text-sm font-medium mb-1">Address Line 1</label><input value={form.address_line1} onChange={(e) => setForm((f) => ({ ...f, address_line1: e.target.value }))} required className={inputClass} /></div>
                <div><label className="block text-sm font-medium mb-1">Address Line 2</label><input value={form.address_line2} onChange={(e) => setForm((f) => ({ ...f, address_line2: e.target.value }))} className={inputClass} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="block text-sm font-medium mb-1">City</label><input value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} required className={inputClass} /></div>
                  <div><label className="block text-sm font-medium mb-1">State</label><input value={form.state} onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))} required className={inputClass} /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="block text-sm font-medium mb-1">Postal Code</label><input value={form.postal_code} onChange={(e) => setForm((f) => ({ ...f, postal_code: e.target.value }))} required className={inputClass} /></div>
                  <div><label className="block text-sm font-medium mb-1">Country</label><input value={form.country} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))} className={inputClass} /></div>
                </div>
                <div><label className="block text-sm font-medium mb-1">Phone</label><input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} className={inputClass} /></div>
                <div className="flex items-center gap-3 pt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-muted">Cancel</button>
                  <button type="submit" disabled={submitting} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-brand-red text-white text-sm font-semibold">
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    Save
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {addresses.length === 0 ? (
        <div className="glass-card rounded-2xl p-16 text-center text-muted-foreground">
          <MapPin className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="mb-4">No addresses saved yet</p>
          <button onClick={() => { setForm(emptyForm); setShowForm(true); }} className="btn-primary mx-auto">
            <Plus className="w-4 h-4" /> Add your first address
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {addresses.map((address, i) => (
            <motion.div key={address.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card rounded-2xl p-5 relative">
              {address.is_default && (
                <span className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-red/10 text-brand-red text-xs font-medium">
                  <Star className="w-2.5 h-2.5 fill-brand-red" /> Default
                </span>
              )}
              <div className="flex items-start gap-3 mb-3">
                <MapPin className="w-5 h-5 text-brand-red mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold">{address.first_name} {address.last_name}</p>
                  <p className="text-sm text-muted-foreground">{address.address_line1}</p>
                  {address.address_line2 && <p className="text-sm text-muted-foreground">{address.address_line2}</p>}
                  <p className="text-sm text-muted-foreground">{address.city}, {address.state} {address.postal_code}</p>
                  <p className="text-sm text-muted-foreground">{address.country}</p>
                  {address.phone && <p className="text-sm text-muted-foreground">{address.phone}</p>}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => { setForm({ ...address, company: address.company || "", address_line2: address.address_line2 || "", phone: address.phone || "" }); setEditingId(address.id); setShowForm(true); }} className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border text-xs hover:bg-muted">
                  <Edit className="w-3 h-3" /> Edit
                </button>
                <button onClick={() => handleDelete(address.id)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs text-destructive hover:bg-destructive/10">
                  <Trash2 className="w-3 h-3" /> Delete
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
