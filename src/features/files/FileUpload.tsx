"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const BUCKET = "file viewer v.1";

interface UploadItem {
  file: File;
  status: "pending" | "uploading" | "done" | "error";
  error?: string;
  progress?: number;
}

interface FileUploadProps {
  onUploaded: () => void;
}

export default function FileUpload({ onUploaded }: FileUploadProps) {
  const [items, setItems] = useState<UploadItem[]>([]);
  const supabase = createClient();

  const uploadFile = useCallback(
    async (item: UploadItem, index: number) => {
      setItems((prev) =>
        prev.map((it, i) =>
          i === index ? { ...it, status: "uploading" } : it
        )
      );

      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(item.file.name, item.file, { upsert: true });

      setItems((prev) =>
        prev.map((it, i) =>
          i === index
            ? error
              ? { ...it, status: "error", error: error.message }
              : { ...it, status: "done" }
            : it
        )
      );

      if (!error) {
        setTimeout(() => {
          setItems((prev) => prev.filter((_, i) => i !== index));
          onUploaded();
        }, 1500);
      }
    },
    [supabase, onUploaded]
  );

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const newItems: UploadItem[] = acceptedFiles.map((file) => ({
        file,
        status: "pending",
      }));
      setItems((prev) => {
        const updated = [...prev, ...newItems];
        // start uploads
        newItems.forEach((item, i) => {
          const globalIndex = prev.length + i;
          uploadFile({ ...item }, globalIndex);
        });
        return updated;
      });
    },
    [uploadFile]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  return (
    <div className="flex flex-col gap-3">
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors",
          isDragActive
            ? "border-blue-500 bg-blue-500/10"
            : "border-neutral-700 hover:border-neutral-500 hover:bg-neutral-800/50"
        )}
      >
        <input {...getInputProps()} />
        <Upload
          size={28}
          className={isDragActive ? "text-blue-400" : "text-neutral-500"}
        />
        <div className="text-center">
          <p className="text-sm text-neutral-300">
            {isDragActive ? "Drop files here" : "Drag & drop files here"}
          </p>
          <p className="text-xs text-neutral-500 mt-1">or click to browse</p>
        </div>
      </div>

      {items.length > 0 && (
        <div className="flex flex-col gap-1.5">
          {items.map((item, i) => (
            <div
              key={i}
              className="flex items-center gap-3 px-3 py-2 bg-neutral-800 rounded-lg text-sm"
            >
              {item.status === "uploading" && (
                <Loader2 size={14} className="text-blue-400 animate-spin shrink-0" />
              )}
              {item.status === "done" && (
                <CheckCircle size={14} className="text-green-400 shrink-0" />
              )}
              {item.status === "error" && (
                <AlertCircle size={14} className="text-red-400 shrink-0" />
              )}
              {item.status === "pending" && (
                <div className="w-3.5 h-3.5 rounded-full border border-neutral-600 shrink-0" />
              )}
              <span className="truncate text-neutral-300 flex-1">
                {item.file.name}
              </span>
              {item.error && (
                <span className="text-red-400 text-xs shrink-0">
                  {item.error}
                </span>
              )}
              <button
                onClick={() => setItems((prev) => prev.filter((_, j) => j !== i))}
                className="text-neutral-600 hover:text-neutral-400"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
