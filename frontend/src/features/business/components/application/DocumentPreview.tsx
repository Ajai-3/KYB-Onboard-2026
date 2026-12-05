import { useState } from "react";
import { ChevronLeft, ChevronRight, Download, ExternalLink, Minus, Plus } from "lucide-react";

interface DocumentPreviewProps {
  src: string;
  fileName: string;
  title: string;
  className?: string;
}

export function DocumentPreview({ src, fileName, title, className = "h-60" }: DocumentPreviewProps) {
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState<number | null>(null);
  const previewUrl = `${src}#page=${page}&zoom=${zoom ?? "page-width"}&toolbar=0&navpanes=0`;
  return <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-lg border border-midnight-20 bg-white">
    <div aria-label="PDF controls" className="flex h-9 items-center justify-between gap-2 border-b border-slate-300 bg-slate-200 px-1.5 text-slate-700">
      <div className="flex items-center gap-1">
        <button type="button" aria-label="Previous page" title="Previous page" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="grid size-7 place-items-center rounded hover:bg-slate-300 disabled:opacity-40"><ChevronLeft className="size-4"/></button>
        <span className="min-w-14 text-center text-xs tabular-nums">Page {page}</span>
        <button type="button" aria-label="Next page" title="Next page" onClick={() => setPage((value) => value + 1)} className="grid size-7 place-items-center rounded hover:bg-slate-300"><ChevronRight className="size-4"/></button>
      </div>
      <div className="flex items-center gap-1">
        <button type="button" aria-label="Zoom out" title="Zoom out" disabled={zoom !== null && zoom <= 30} onClick={() => setZoom((value) => Math.max(30, (value ?? 50) - 10))} className="grid size-7 place-items-center rounded hover:bg-slate-300 disabled:opacity-40"><Minus className="size-4"/></button>
        <span className="min-w-10 text-center text-xs tabular-nums">{zoom === null ? "Fit" : `${zoom}%`}</span>
        <button type="button" aria-label="Zoom in" title="Zoom in" disabled={zoom !== null && zoom >= 200} onClick={() => setZoom((value) => Math.min(200, (value ?? 50) + 10))} className="grid size-7 place-items-center rounded hover:bg-slate-300 disabled:opacity-40"><Plus className="size-4"/></button>
        <span className="mx-1 h-5 w-px bg-slate-400"/>
        <a href={src} download={fileName} aria-label="Download document" title="Download document" className="grid size-7 place-items-center rounded hover:bg-slate-300"><Download className="size-4"/></a>
        <a href={src} target="_blank" rel="noreferrer" aria-label="Open document in new tab" title="Open document in new tab" className="grid size-7 place-items-center rounded hover:bg-slate-300"><ExternalLink className="size-4"/></a>
      </div>
    </div>
    <iframe title={title} src={previewUrl} className={`block min-h-0 w-full flex-1 ${className}`} />
  </div>;
}
