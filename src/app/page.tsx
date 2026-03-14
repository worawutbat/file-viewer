"use client";

import { useState, useCallback } from "react";
import { HardDrive } from "lucide-react";
import FileUpload from "@/features/files/FileUpload";
import FileList from "@/features/files/FileList";
import FileViewer from "@/features/files/FileViewer";
import { StoredFile } from "@/types";
import { mimeFromName } from "@/lib/utils";

interface SelectedFile {
  file: StoredFile;
  url: string;
}

export default function HomePage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [selected, setSelected] = useState<SelectedFile | null>(null);

  const handleUploaded = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const handleFileSelect = useCallback((file: StoredFile, url: string) => {
    setSelected({ file, url });
  }, []);

  return (
    <div className="flex flex-col h-screen">
      {/* Top bar */}
      <header className="flex items-center gap-3 px-6 py-4 border-b border-neutral-800 shrink-0">
        <HardDrive size={20} className="text-blue-400" />
        <h1 className="text-base font-semibold text-neutral-100">File Viewer</h1>
      </header>

      {/* Main layout */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Sidebar — upload */}
        <aside className="w-72 shrink-0 border-r border-neutral-800 flex flex-col gap-4 p-4 overflow-auto">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Upload
          </h2>
          <FileUpload onUploaded={handleUploaded} />
        </aside>

        {/* File browser */}
        <main className="flex-1 flex flex-col p-6 min-w-0 overflow-hidden">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-4">
            Files
          </h2>
          <FileList refreshKey={refreshKey} onFileSelect={handleFileSelect} />
        </main>
      </div>

      {/* File viewer modal */}
      {selected && (
        <FileViewer
          fileName={selected.file.name}
          url={selected.url}
          mimeType={selected.file.metadata?.mimetype ?? mimeFromName(selected.file.name)}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
