"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { Upload, Trash2, Copy, Loader2, Image as ImageIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

interface MediaFile {
  name: string;
  id: string;
  created_at: string;
  publicUrl: string;
}

export default function MediaLibraryPage() {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const supabase = createClient();

  const loadFiles = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.storage.from("products").list("", { limit: 100, sortBy: { column: "created_at", order: "desc" } });
    if (data) {
      const withUrls = data.map((file) => ({
        name: file.name,
        id: file.id || file.name,
        created_at: file.created_at || "",
        publicUrl: supabase.storage.from("products").getPublicUrl(file.name).data.publicUrl,
      }));
      setFiles(withUrls);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => { loadFiles(); }, [loadFiles]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadFiles = Array.from(e.target.files || []);
    if (!uploadFiles.length) return;
    setUploading(true);
    await Promise.all(
      uploadFiles.map((file) =>
        supabase.storage.from("products").upload(`${Date.now()}-${file.name}`, file)
      )
    );
    await loadFiles();
    toast.success(`${uploadFiles.length} file(s) uploaded`);
    setUploading(false);
  };

  const handleDelete = async (name: string) => {
    if (!confirm("Delete this file?")) return;
    await supabase.storage.from("products").remove([name]);
    setFiles((prev) => prev.filter((f) => f.name !== name));
    toast.success("File deleted");
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success("URL copied!");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Media Library</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage uploaded files</p>
        </div>
        <label className="btn-primary cursor-pointer">
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          Upload Files
          <input type="file" multiple accept="image/*" onChange={handleUpload} className="hidden" />
        </label>
      </div>

      {loading ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-muted-foreground" />
        </div>
      ) : files.length === 0 ? (
        <div className="glass-card rounded-2xl p-16 text-center text-muted-foreground">
          <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No media files uploaded yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {files.map((file) => (
            <div key={file.id} className="group relative aspect-square rounded-xl overflow-hidden bg-muted border border-border">
              <Image src={file.publicUrl} alt={file.name} fill className="object-cover" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button onClick={() => copyUrl(file.publicUrl)} className="p-2 rounded-lg bg-white/20 hover:bg-white/30 text-white">
                  <Copy className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(file.name)} className="p-2 rounded-lg bg-red-500/80 hover:bg-red-500 text-white">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
