"use client";

import { useState, useCallback } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PDFViewerProps {
  url: string;
}

export default function PDFViewer({ url }: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);

  const onDocumentLoadSuccess = useCallback(
    ({ numPages }: { numPages: number }) => {
      setNumPages(numPages);
      setPageNumber(1);
    },
    []
  );

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      {/* Controls */}
      <div className="flex items-center gap-4 bg-neutral-800 rounded-lg px-4 py-2 text-sm">
        <button
          onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
          disabled={pageNumber <= 1}
          className="p-1 rounded hover:bg-neutral-700 disabled:opacity-30"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="text-neutral-300 min-w-[80px] text-center">
          {pageNumber} / {numPages}
        </span>
        <button
          onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
          disabled={pageNumber >= numPages}
          className="p-1 rounded hover:bg-neutral-700 disabled:opacity-30"
        >
          <ChevronRight size={16} />
        </button>
        <div className="w-px h-4 bg-neutral-600" />
        <button
          onClick={() => setScale((s) => Math.max(0.5, s - 0.25))}
          className="p-1 rounded hover:bg-neutral-700"
        >
          <ZoomOut size={16} />
        </button>
        <span className="text-neutral-300 min-w-[48px] text-center">
          {Math.round(scale * 100)}%
        </span>
        <button
          onClick={() => setScale((s) => Math.min(3, s + 0.25))}
          className="p-1 rounded hover:bg-neutral-700"
        >
          <ZoomIn size={16} />
        </button>
      </div>

      {/* PDF Page */}
      <div className="overflow-auto max-h-[calc(100vh-220px)] rounded-lg">
        <Document
          file={url}
          onLoadSuccess={onDocumentLoadSuccess}
          loading={
            <div className="flex items-center justify-center h-64 text-neutral-400">
              Loading PDF…
            </div>
          }
          error={
            <div className="flex items-center justify-center h-64 text-red-400">
              Failed to load PDF
            </div>
          }
        >
          <Page
            pageNumber={pageNumber}
            scale={scale}
            renderTextLayer
            renderAnnotationLayer
          />
        </Document>
      </div>
    </div>
  );
}
