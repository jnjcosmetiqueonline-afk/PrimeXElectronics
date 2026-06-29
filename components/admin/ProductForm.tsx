"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Upload,
  X,
  Plus,
  Trash2,
  ImageIcon,
  Loader2,
  Save,
  Eye,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { slugify, getImageUrl } from "@/lib/utils";
import type { Product } from "@/types";

interface SelectOption {
  id: string;
  name: string;
}

interface ProductFormProps {
  product?: Product;
  categories: SelectOption[];
  brands: SelectOption[];
  collections: SelectOption[];
}

export function ProductForm({
  product,
  categories,
  brands,
  collections,
}: ProductFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const isEditing = !!product;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [activeTab, setActiveTab] = useState<"basic" | "media" | "seo" | "advanced">("basic");

  const [form, setForm] = useState({
    name: product?.name || "",
    slug: product?.slug || "",
    description: product?.description || "",
    short_description: product?.short_description || "",
    price: product?.price?.toString() || "",
    sale_price: product?.sale_price?.toString() || "",
    sku: product?.sku || "",
    barcode: product?.barcode || "",
    stock: product?.stock?.toString() || "0",
    weight: product?.weight?.toString() || "",
    category_id: product?.category_id || "",
    brand_id: product?.brand_id || "",
    collection_id: product?.collection_id || "",
    status: product?.status || "draft",
    is_featured: product?.is_featured || false,
    is_trending: product?.is_trending || false,
    is_new_arrival: product?.is_new_arrival || false,
    is_top_rated: product?.is_top_rated || false,
    warranty: product?.warranty || "",
    shipping_info: product?.shipping_info || "",
    seo_title: product?.seo_title || "",
    seo_description: product?.seo_description || "",
    features: (product?.features as string[]) || [""],
    tags: (product?.tags as string[]) || [],
  });

  const [thumbnail, setThumbnail] = useState<string>(
    product?.thumbnail_url || ""
  );
  const [images, setImages] = useState<string[]>(
    (product?.images as string[]) || []
  );
  const [specs, setSpecs] = useState<Array<{ key: string; value: string }>>(
    product?.specifications
      ? Object.entries(product.specifications as Record<string, string>).map(([key, value]) => ({ key, value }))
      : [{ key: "", value: "" }]
  );

  const update = (key: string, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleNameChange = (name: string) => {
    update("name", name);
    if (!isEditing) update("slug", slugify(name));
  };

  const uploadFile = async (file: File, path: string): Promise<string | null> => {
    const { error, data } = await supabase.storage
      .from("products")
      .upload(path, file, { upsert: true });
    if (error) {
      toast.error(`Upload failed: ${error.message}`);
      return null;
    }
    return data.path;
  };

  const handleThumbnailUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setUploadingImages(true);
      const path = `thumbnails/${Date.now()}-${file.name}`;
      const uploaded = await uploadFile(file, path);
      if (uploaded) setThumbnail(uploaded);
      setUploadingImages(false);
    },
    [supabase]
  );

  const handleGalleryUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      setUploadingImages(true);
      const uploaded = await Promise.all(
        files.map((file) =>
          uploadFile(file, `gallery/${Date.now()}-${file.name}`)
        )
      );
      setImages((prev) => [
        ...prev,
        ...(uploaded.filter(Boolean) as string[]),
      ]);
      setUploadingImages(false);
    },
    [supabase]
  );

  const addFeature = () =>
    setForm((prev) => ({ ...prev, features: [...prev.features, ""] }));
  const updateFeature = (i: number, val: string) =>
    setForm((prev) => ({
      ...prev,
      features: prev.features.map((f, idx) => (idx === i ? val : f)),
    }));
  const removeFeature = (i: number) =>
    setForm((prev) => ({
      ...prev,
      features: prev.features.filter((_, idx) => idx !== i),
    }));

  const addSpec = () => setSpecs((prev) => [...prev, { key: "", value: "" }]);
  const updateSpec = (i: number, field: "key" | "value", val: string) =>
    setSpecs((prev) =>
      prev.map((s, idx) => (idx === i ? { ...s, [field]: val } : s))
    );
  const removeSpec = (i: number) =>
    setSpecs((prev) => prev.filter((_, idx) => idx !== i));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.price) {
      toast.error("Name and price are required");
      return;
    }
    setIsSubmitting(true);

    const specsObj = specs.reduce<Record<string, string>>((acc, s) => {
      if (s.key) acc[s.key] = s.value;
      return acc;
    }, {});

    const payload = {
      name: form.name,
      slug: form.slug || slugify(form.name),
      description: form.description,
      short_description: form.short_description,
      price: parseFloat(form.price) || 0,
      sale_price: form.sale_price ? parseFloat(form.sale_price) : null,
      sku: form.sku || null,
      barcode: form.barcode || null,
      stock: parseInt(form.stock) || 0,
      weight: form.weight ? parseFloat(form.weight) : null,
      category_id: form.category_id || null,
      brand_id: form.brand_id || null,
      collection_id: form.collection_id || null,
      thumbnail_url: thumbnail || null,
      images: images,
      specifications: specsObj,
      features: form.features.filter(Boolean),
      tags: form.tags,
      status: form.status as "draft" | "published" | "archived",
      is_featured: form.is_featured,
      is_trending: form.is_trending,
      is_new_arrival: form.is_new_arrival,
      is_top_rated: form.is_top_rated,
      warranty: form.warranty || null,
      shipping_info: form.shipping_info || null,
      seo_title: form.seo_title || null,
      seo_description: form.seo_description || null,
    };

    const { error } = isEditing
      ? await supabase.from("products").update(payload).eq("id", product.id)
      : await supabase.from("products").insert(payload);

    if (error) {
      toast.error(`Failed to save product: ${error.message}`);
    } else {
      toast.success(isEditing ? "Product updated!" : "Product created!");
      router.push("/admin/products");
      router.refresh();
    }
    setIsSubmitting(false);
  };

  const tabs = [
    { id: "basic", label: "Basic Info" },
    { id: "media", label: "Media" },
    { id: "seo", label: "SEO" },
    { id: "advanced", label: "Advanced" },
  ] as const;

  const inputClass =
    "w-full px-3 py-2.5 rounded-xl bg-muted border border-border text-sm outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red/50 transition-all";
  const labelClass = "block text-sm font-medium mb-1.5";
  const sectionClass = "glass-card rounded-2xl p-5 space-y-4";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex gap-2 border-b border-border pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-t-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? "bg-brand-red text-white"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Basic Info Tab */}
      <AnimatePresence mode="wait">
        {activeTab === "basic" && (
          <motion.div
            key="basic"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            <div className="lg:col-span-2 space-y-6">
              <div className={sectionClass}>
                <h3 className="font-semibold">Product Information</h3>
                <div>
                  <label className={labelClass}>Product Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. iPhone 15 Pro Max"
                    required
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>URL Slug</label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => update("slug", e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Short Description</label>
                  <textarea
                    value={form.short_description}
                    onChange={(e) => update("short_description", e.target.value)}
                    rows={2}
                    placeholder="Brief product summary..."
                    className={`${inputClass} resize-none`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Full Description</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => update("description", e.target.value)}
                    rows={5}
                    placeholder="Detailed product description..."
                    className={`${inputClass} resize-none`}
                  />
                </div>
              </div>

              {/* Pricing */}
              <div className={sectionClass}>
                <h3 className="font-semibold">Pricing & Inventory</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Regular Price *</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                      <input
                        type="number"
                        value={form.price}
                        onChange={(e) => update("price", e.target.value)}
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                        required
                        className={`${inputClass} pl-7`}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Sale Price</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                      <input
                        type="number"
                        value={form.sale_price}
                        onChange={(e) => update("sale_price", e.target.value)}
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                        className={`${inputClass} pl-7`}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>SKU</label>
                    <input
                      type="text"
                      value={form.sku}
                      onChange={(e) => update("sku", e.target.value)}
                      placeholder="PX-001"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Stock Quantity</label>
                    <input
                      type="number"
                      value={form.stock}
                      onChange={(e) => update("stock", e.target.value)}
                      min="0"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Barcode</label>
                    <input
                      type="text"
                      value={form.barcode}
                      onChange={(e) => update("barcode", e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Weight (kg)</label>
                    <input
                      type="number"
                      value={form.weight}
                      onChange={(e) => update("weight", e.target.value)}
                      step="0.01"
                      min="0"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              {/* Features */}
              <div className={sectionClass}>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Key Features</h3>
                  <button
                    type="button"
                    onClick={addFeature}
                    className="text-xs text-brand-red flex items-center gap-1 hover:underline"
                  >
                    <Plus className="w-3 h-3" /> Add Feature
                  </button>
                </div>
                {form.features.map((f, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      type="text"
                      value={f}
                      onChange={(e) => updateFeature(i, e.target.value)}
                      placeholder={`Feature ${i + 1}`}
                      className={`${inputClass} flex-1`}
                    />
                    <button
                      type="button"
                      onClick={() => removeFeature(i)}
                      className="p-2 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Specifications */}
              <div className={sectionClass}>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Specifications</h3>
                  <button
                    type="button"
                    onClick={addSpec}
                    className="text-xs text-brand-red flex items-center gap-1 hover:underline"
                  >
                    <Plus className="w-3 h-3" /> Add Spec
                  </button>
                </div>
                {specs.map((spec, i) => (
                  <div key={i} className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={spec.key}
                      onChange={(e) => updateSpec(i, "key", e.target.value)}
                      placeholder="e.g. Display"
                      className={inputClass}
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={spec.value}
                        onChange={(e) => updateSpec(i, "value", e.target.value)}
                        placeholder="e.g. 6.7-inch OLED"
                        className={`${inputClass} flex-1`}
                      />
                      <button
                        type="button"
                        onClick={() => removeSpec(i)}
                        className="p-2 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-5">
              {/* Status */}
              <div className={sectionClass}>
                <h3 className="font-semibold">Status</h3>
                <select
                  value={form.status}
                  onChange={(e) => update("status", e.target.value)}
                  className={inputClass}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              {/* Organization */}
              <div className={sectionClass}>
                <h3 className="font-semibold">Organization</h3>
                <div className="space-y-3">
                  <div>
                    <label className={labelClass}>Category</label>
                    <select
                      value={form.category_id}
                      onChange={(e) => update("category_id", e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select category</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Brand</label>
                    <select
                      value={form.brand_id}
                      onChange={(e) => update("brand_id", e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select brand</option>
                      {brands.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Collection</label>
                    <select
                      value={form.collection_id}
                      onChange={(e) => update("collection_id", e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select collection</option>
                      {collections.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Flags */}
              <div className={sectionClass}>
                <h3 className="font-semibold">Labels</h3>
                <div className="space-y-3">
                  {[
                    { key: "is_featured", label: "Featured Product" },
                    { key: "is_trending", label: "Trending" },
                    { key: "is_new_arrival", label: "New Arrival" },
                    { key: "is_top_rated", label: "Top Rated" },
                  ].map(({ key, label }) => (
                    <label key={key} className="flex items-center gap-3 cursor-pointer">
                      <div
                        onClick={() =>
                          update(key, !form[key as keyof typeof form])
                        }
                        className={`w-9 h-5 rounded-full transition-all relative flex-shrink-0 ${
                          form[key as keyof typeof form]
                            ? "bg-brand-red"
                            : "bg-muted"
                        }`}
                      >
                        <div
                          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                            form[key as keyof typeof form]
                              ? "translate-x-4"
                              : "translate-x-0.5"
                          }`}
                        />
                      </div>
                      <span className="text-sm">{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Additional Info */}
              <div className={sectionClass}>
                <h3 className="font-semibold">Additional Info</h3>
                <div>
                  <label className={labelClass}>Warranty</label>
                  <input
                    type="text"
                    value={form.warranty}
                    onChange={(e) => update("warranty", e.target.value)}
                    placeholder="e.g. 1 Year Manufacturer Warranty"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Shipping Info</label>
                  <textarea
                    value={form.shipping_info}
                    onChange={(e) => update("shipping_info", e.target.value)}
                    rows={2}
                    placeholder="Shipping details..."
                    className={`${inputClass} resize-none`}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Media Tab */}
        {activeTab === "media" && (
          <motion.div
            key="media"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className={sectionClass}>
              <h3 className="font-semibold">Thumbnail Image</h3>
              <div className="flex items-start gap-4">
                <div className="w-32 h-32 rounded-xl overflow-hidden bg-muted border-2 border-dashed border-border flex items-center justify-center flex-shrink-0">
                  {thumbnail ? (
                    <div className="relative w-full h-full">
                      <Image
                        src={getImageUrl(thumbnail)}
                        alt="Thumbnail"
                        fill
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setThumbnail("")}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <ImageIcon className="w-8 h-8 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <label className="cursor-pointer flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-border hover:border-brand-red/50 hover:bg-brand-red/5 transition-all w-fit">
                    {uploadingImages ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    <span className="text-sm">Upload Thumbnail</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleThumbnailUpload}
                      className="hidden"
                    />
                  </label>
                  <p className="text-xs text-muted-foreground mt-2">
                    Recommended: 800×800px, max 2MB
                  </p>
                </div>
              </div>
            </div>

            <div className={sectionClass}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Gallery Images</h3>
                <label className="cursor-pointer flex items-center gap-1.5 text-sm text-brand-red hover:underline">
                  <Plus className="w-3.5 h-3.5" />
                  Add Images
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleGalleryUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {images.map((img, i) => (
                  <div
                    key={i}
                    className="relative aspect-square rounded-xl overflow-hidden bg-muted border border-border"
                  >
                    <Image
                      src={getImageUrl(img)}
                      alt={`Gallery ${i + 1}`}
                      fill
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setImages((prev) => prev.filter((_, idx) => idx !== i))
                      }
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                ))}

                {uploadingImages && (
                  <div className="aspect-square rounded-xl border border-border bg-muted flex items-center justify-center">
                    <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                  </div>
                )}

                <label className="aspect-square rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:border-brand-red/50 hover:bg-brand-red/5 transition-all">
                  <Plus className="w-6 h-6 text-muted-foreground mb-1" />
                  <span className="text-xs text-muted-foreground">Add</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleGalleryUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </motion.div>
        )}

        {/* SEO Tab */}
        {activeTab === "seo" && (
          <motion.div
            key="seo"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div className={sectionClass}>
              <h3 className="font-semibold">SEO Settings</h3>
              <div>
                <label className={labelClass}>SEO Title</label>
                <input
                  type="text"
                  value={form.seo_title}
                  onChange={(e) => update("seo_title", e.target.value)}
                  placeholder="SEO optimized title..."
                  maxLength={60}
                  className={inputClass}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {form.seo_title.length}/60 characters
                </p>
              </div>
              <div>
                <label className={labelClass}>SEO Description</label>
                <textarea
                  value={form.seo_description}
                  onChange={(e) => update("seo_description", e.target.value)}
                  placeholder="SEO meta description..."
                  rows={3}
                  maxLength={160}
                  className={`${inputClass} resize-none`}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {form.seo_description.length}/160 characters
                </p>
              </div>

              {/* Preview */}
              <div className="p-4 rounded-xl bg-muted border border-border">
                <p className="text-xs text-muted-foreground mb-2 font-medium">
                  Search Preview
                </p>
                <p className="text-blue-500 text-sm font-medium truncate">
                  {form.seo_title || form.name || "Product Title"}
                </p>
                <p className="text-green-600 text-xs mt-0.5">
                  primexelectronics.com/product/{form.slug || "product-slug"}
                </p>
                <p className="text-muted-foreground text-xs mt-1 line-clamp-2">
                  {form.seo_description || form.short_description || "Product description..."}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Advanced Tab */}
        {activeTab === "advanced" && (
          <motion.div
            key="advanced"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div className={sectionClass}>
              <h3 className="font-semibold">Tags</h3>
              <div>
                <label className={labelClass}>Tags (comma separated)</label>
                <input
                  type="text"
                  value={form.tags.join(", ")}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      tags: e.target.value.split(",").map((t) => t.trim()).filter(Boolean),
                    }))
                  }
                  placeholder="smartphone, 5G, flagship..."
                  className={inputClass}
                />
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {form.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-full bg-brand-red/10 text-brand-red text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Submit */}
      <div className="flex items-center gap-3 pt-4 border-t border-border">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-red text-white font-semibold hover:bg-brand-red-dark disabled:opacity-60 transition-all"
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {isEditing ? "Update Product" : "Create Product"}
        </button>

        {form.slug && (
          <a
            href={`/product/${form.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-6 py-3 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-all"
          >
            <Eye className="w-4 h-4" />
            Preview
          </a>
        )}

        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-3 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-all text-sm font-medium"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
