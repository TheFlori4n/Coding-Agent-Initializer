import { Check, Copy, FileText, Lock, X } from 'lucide-react';
import { useState } from 'react';
import type { GeneratedFile } from '../catalog';

interface ExploreModalProps {
  files: GeneratedFile[];
  onClose: () => void;
}

export function ExploreModal({ files, onClose }: ExploreModalProps) {
  const [selectedPath, setSelectedPath] = useState(files[0]?.path ?? '');
  const [copied, setCopied] = useState(false);

  const activeFile = files.find((f) => f.path === selectedPath) ?? files[0];

  const copyContent = async () => {
    if (!activeFile) return;
    await navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        className="flex h-[80vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
          <h3 className="text-sm font-semibold text-white">
            Generated Files ({files.length})
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[260px_1fr]">
          <aside className="overflow-y-auto border-b border-slate-800 bg-slate-950/70 p-2 md:border-r md:border-b-0">
            {files.map((file) => {
              const active = file.path === activeFile?.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left font-mono text-xs transition ${
                    active
                      ? 'bg-emerald-600/20 text-emerald-300'
                      : 'text-slate-300 hover:bg-slate-800/80'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5 shrink-0 opacity-70" />
                  <span className="truncate flex-1">{file.path}</span>
                  {file.containsSecret && (
                    <Lock className="h-3 w-3 shrink-0 text-amber-400" />
                  )}
                </button>
              );
            })}
          </aside>

          <div className="flex min-h-0 flex-col bg-slate-950">
            {activeFile && (
              <>
                <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2">
                  <span className="font-mono text-xs text-slate-300">
                    {activeFile.path}
                  </span>
                  <button
                    type="button"
                    onClick={copyContent}
                    className="inline-flex items-center gap-1.5 rounded border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:border-slate-500"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <pre className="min-h-0 flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
                  {activeFile.content}
                </pre>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
