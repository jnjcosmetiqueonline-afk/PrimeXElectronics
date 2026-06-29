"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Edit, Trash2, X, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { slugify } from "@/lib/utils";
import type { Collection } from "@/types";

interface CollectionsManagerProps {
  collections: Collection[];
}

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  seo_title: "",
  seo_description: "",
  is_active: true,
};

export function CollectionsManager({ collections: initialCollections }: CollectionsManagerProps) {
  const [collections, setCollections] = useState(initialCollections);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const supabase = createClient();

  const inputClass = "w-full px-3 py-2 rounded-xl bg-muted border border-border text-sm outline-none focus:ring-2 focus:ring-brand-red/30";

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (c: Collection) => {
    setForm({
      name: c.name,
      slug: c.slug,
      description: c.description || "",
      seo_title: c.seo_title || "",
      seo_description: c.seo_description || "",
      is_active: c.is_active,
    });
    setEditingId(c.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const payload = {
      ...form,
      slug: form.slug || slugify(form.name),
      description: form.description || null,
      seo_title: form.seo_title || null,
      seo_description: form.seo_description || null,
    };

    if (editingId) {
      const { data, error } = await supabase
        .from("collections")
        .update(payload)
        .eq("id", editingId)
        .select()
        .single();
      if (error) toast.error(error.message);
      else {
        setCollections((prev) => prev.map((c) => (c.id === editingId ? data : c)));
        toast.success("Collection updated!");
      }
    } else {
      const { data, error } = await supabase
        .from("collections")
        .insert(payload)
        .select()
        .single();
      if (error) toast.error(error.message);
      else {
        setCollections((prev) => [...prev, data]);
        toast.success("Collection created!");
      }
    }
    setShowForm(false);
    setSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this collection?")) return;
    await supabase.from("collections").delete().eq("id", id);
    setCollections((prev) => prev.filter((c) => c.id !== id));
    toast.success("Collection deleted");
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Collection
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="glass-card rounded-2xl p-6 w-full max-w-lg shadow-premium"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-lg">
                  {editingId ? "Edit Collection" : "New Collection"}
                </h3>
                <button onClick={() => setShowForm(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Name</label>
                  <input
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        name: e.target.value,
                        slug: editingId ? f.slug : slugify(e.target.value),
                      }))
                    }
                    required
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Slug</label>
                  <input
                    value={form.slug}
                    onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Description</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    rows={3}
                    className={`${inputClass} resize-none`}
                  />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-muted-foreground">
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting} className="flex items-center gap-2 px-5 py-2 rounded-xl bg-brand-red text-white text-sm font-semibold">
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    {editingId ? "Update" : "Create"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {collections.map((col) => (
          <div key={col.id} className="glass-card rounded-2xl p-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold">{col.name}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">/{col.slug}</p>
                {col.description && (
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                    {col.description}
                  </p>
                )}
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(col)} className="p-1.5 rounded-lg hover:bg-muted">
                  <Edit className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(col.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="mt-3">
              <span className={`text-xs px-2 py-0.5 rounded-full ${col.is_active ? "bg-green-500/10 text-green-500" : "bg-muted text-muted-foreground"}`}>
                {col.is_active ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
