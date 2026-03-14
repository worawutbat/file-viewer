"use client";

import { useEffect } from "react";
import { X, Download, ExternalLink } from "lucide-react";
import dynamic from "next/dynamic";

const PDFViewer = dynamic(() => import("./PDFViewer"), { ssr: false });

interface FileViewerProps {
  fileName: string;
  url: string;
  mimeType: string;
  onClose: () => void;
}

export default function FileViewer({
  fileName,
  url,
  mimeType,
  onClose,
}: FileViewerProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const isImage = mimeType.startsWith("image/");
  const isPDF = mimeType === "application/pdf";

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex flex-col"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-neutral-900 border-b border-neutral-800 shrink-0">
        <span className="text-sm text-neutral-200 truncate max-w-[60%]">
          {fileName}
        </span>
        <div className="flex items-center gap-2">
          <a
            href={url}
            download={fileName}
            className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white px-3 py-1.5 rounded-md hover:bg-neutral-800 transition-colors"
          >
            <Download size={14} />
            Download
          </a>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white px-3 py-1.5 rounded-md hover:bg-neutral-800 transition-colors"
          >
            <ExternalLink size={14} />
            Open
          </a>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto flex items-start justify-center p-6">
        {isPDF && <PDFViewer url={url} />}

        {isImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt={fileName}
            className="max-h-[calc(100vh-120px)] max-w-full object-contain rounded-lg"
          />
        )}

        {!isPDF && !isImage && (
          <div className="flex flex-col items-center justify-center gap-4 text-neutral-400 mt-20">
            <p className="text-lg">Preview not available for this file type</p>
            <p className="text-sm text-neutral-500">{mimeType}</p>
            <a
              href={url}
              download={fileName}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors text-sm"
            >
              <Download size={16} />
              Download file
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
