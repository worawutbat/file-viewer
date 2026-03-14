"use client";

import { useState, useEffect, useCallback } from "react";
import {
  LayoutGrid,
  List,
  Trash2,
  RefreshCw,
  Search,
  SortAsc,
  SortDesc,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { StoredFile, ViewMode } from "@/types";
import { cn, formatBytes, formatDate, getFileIcon, mimeFromName } from "@/lib/utils";

const BUCKET = "file viewer v.1";

interface FileListProps {
  refreshKey: number;
  onFileSelect: (file: StoredFile, url: string) => void;
}

type SortField = "name" | "size" | "date";
type SortDir = "asc" | "desc";

export default function FileList({ refreshKey, onFileSelect }: FileListProps) {
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [thumbnails, setThumbnails] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [deleting, setDeleting] = useState<string | null>(null);

  const supabase = createClient();

  const getSignedUrl = useCallback(
    async (name: string) => {
      const { data, error } = await supabase.storage
        .from(BUCKET)
        .createSignedUrl(name, 60 * 60);
      if (error || !data) {
        const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(name);
        return pub.publicUrl;
      }
      return data.signedUrl;
    },
    [supabase]
  );

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.storage.from(BUCKET).list("", {
      sortBy: { column: "created_at", order: "desc" },
    });
    if (!error && data) {
      const loaded = data as StoredFile[];
      setFiles(loaded);

      // fetch thumbnails for image files in parallel
      const imageFiles = loaded.filter((f) => {
        const mime = f.metadata?.mimetype ?? mimeFromName(f.name);
        return mime.startsWith("image/");
      });
      const entries = await Promise.all(
        imageFiles.map(async (f) => [f.name, await getSignedUrl(f.name)])
      );
      setThumbnails(Object.fromEntries(entries));
    }
    setLoading(false);
  }, [supabase, getSignedUrl]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const handleFileClick = useCallback(
    async (file: StoredFile) => {
      const url = await getSignedUrl(file.name);
      onFileSelect(file, url);
    },
    [getSignedUrl, onFileSelect]
  );

  const handleDelete = useCallback(
    async (name: string, e: React.MouseEvent) => {
      e.stopPropagation();
      if (!confirm(`Delete "${name}"?`)) return;
      setDeleting(name);
      await supabase.storage.from(BUCKET).remove([name]);
      setDeleting(null);
      load();
    },
    [supabase, load]
  );

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const filtered = files
    .filter((f) => f.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      let cmp = 0;
      if (sortField === "name") cmp = a.name.localeCompare(b.name);
      else if (sortField === "size")
        cmp = (a.metadata?.size ?? 0) - (b.metadata?.size ?? 0);
      else
        cmp =
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return sortDir === "asc" ? cmp : -cmp;
    });

  const SortIcon = sortDir === "asc" ? SortAsc : SortDesc;

  return (
    <div className="flex flex-col gap-4 flex-1 min-h-0">
      {/* Toolbar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"
          />
          <input
            type="text"
            placeholder="Search files…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-sm text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-neutral-500"
          />
        </div>
        <button
          onClick={load}
          className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          title="Refresh"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
        </button>
        <button
          onClick={() => setViewMode("grid")}
          className={cn(
            "p-2 rounded-lg transition-colors",
            viewMode === "grid"
              ? "text-white bg-neutral-700"
              : "text-neutral-400 hover:text-white hover:bg-neutral-800"
          )}
        >
          <LayoutGrid size={16} />
        </button>
        <button
          onClick={() => setViewMode("list")}
          className={cn(
            "p-2 rounded-lg transition-colors",
            viewMode === "list"
              ? "text-white bg-neutral-700"
              : "text-neutral-400 hover:text-white hover:bg-neutral-800"
          )}
        >
          <List size={16} />
        </button>
      </div>

      {/* File count */}
      <p className="text-xs text-neutral-500">
        {filtered.length} {filtered.length === 1 ? "file" : "files"}
      </p>

      {/* Content */}
      {loading ? (
        <div className="flex-1 flex items-center justify-center text-neutral-500 text-sm">
          Loading…
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-neutral-500 text-sm">
          {search ? "No files match your search" : "No files uploaded yet"}
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 overflow-auto">
          {filtered.map((file) => {
            const thumb = thumbnails[file.name];
            return (
              <button
                key={file.id}
                onClick={() => handleFileClick(file)}
                className="group relative flex flex-col bg-neutral-800 hover:bg-neutral-700 rounded-xl border border-neutral-700 hover:border-neutral-500 transition-all text-left overflow-hidden"
              >
                {/* Thumbnail area */}
                <div className="w-full aspect-video bg-neutral-900 flex items-center justify-center overflow-hidden">
                  {thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={thumb}
                      alt={file.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-3xl">
                      {getFileIcon(file.metadata?.mimetype ?? mimeFromName(file.name))}
                    </span>
                  )}
                </div>

                {/* Info */}
                <div className="flex flex-col gap-0.5 px-3 py-2">
                  <span className="text-xs text-neutral-300 truncate w-full">
                    {file.name}
                  </span>
                  {file.metadata?.size && (
                    <span className="text-xs text-neutral-500">
                      {formatBytes(file.metadata.size)}
                    </span>
                  )}
                </div>

                {/* Delete button */}
                <button
                  onClick={(e) => handleDelete(file.name, e)}
                  className={cn(
                    "absolute top-2 right-2 p-1 rounded bg-black/50 text-neutral-400 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100",
                    deleting === file.name && "opacity-100 text-red-400"
                  )}
                >
                  <Trash2 size={12} />
                </button>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col overflow-auto">
          {/* List header */}
          <div className="grid grid-cols-[40px_1fr_100px_120px_40px] gap-2 px-3 py-2 text-xs text-neutral-500 border-b border-neutral-800">
            <span />
            <button
              className="flex items-center gap-1 hover:text-neutral-300"
              onClick={() => toggleSort("name")}
            >
              Name {sortField === "name" && <SortIcon size={12} />}
            </button>
            <button
              className="flex items-center gap-1 hover:text-neutral-300"
              onClick={() => toggleSort("size")}
            >
              Size {sortField === "size" && <SortIcon size={12} />}
            </button>
            <button
              className="flex items-center gap-1 hover:text-neutral-300"
              onClick={() => toggleSort("date")}
            >
              Date {sortField === "date" && <SortIcon size={12} />}
            </button>
            <span />
          </div>
          {filtered.map((file) => {
            const thumb = thumbnails[file.name];
            return (
              <button
                key={file.id}
                onClick={() => handleFileClick(file)}
                className="group grid grid-cols-[40px_1fr_100px_120px_40px] gap-2 px-3 py-2 hover:bg-neutral-800 rounded-lg transition-colors items-center"
              >
                {/* Thumbnail or icon */}
                <div className="w-9 h-9 rounded-md bg-neutral-700 flex items-center justify-center overflow-hidden shrink-0">
                  {thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={thumb}
                      alt={file.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-lg">
                      {getFileIcon(file.metadata?.mimetype ?? mimeFromName(file.name))}
                    </span>
                  )}
                </div>

                <span className="text-sm text-neutral-200 truncate text-left">
                  {file.name}
                </span>
                <span className="text-xs text-neutral-500 text-left">
                  {file.metadata?.size ? formatBytes(file.metadata.size) : "—"}
                </span>
                <span className="text-xs text-neutral-500 text-left">
                  {formatDate(file.created_at)}
                </span>
                <button
                  onClick={(e) => handleDelete(file.name, e)}
                  className={cn(
                    "p-1 rounded text-neutral-700 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100",
                    deleting === file.name && "opacity-100 text-red-400"
                  )}
                >
                  <Trash2 size={14} />
                </button>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
