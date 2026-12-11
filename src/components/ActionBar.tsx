import { Check, Download, FolderTree, Share2 } from 'lucide-react';

interface ActionBarProps {
  fileCount: number;
  sharedCopied: boolean;
  busyAction: 'explore' | 'generate' | null;
  onShare: () => void;
  onExplore: () => void;
  onGenerate: () => void;
}

export function ActionBar({
  fileCount,
  sharedCopied,
  busyAction,
  onShare,
  onExplore,
  onGenerate,
}: ActionBarProps) {
  return (
    <footer className="fixed inset-x-0 bottom-0 border-t border-slate-800 bg-slate-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="text-xs text-slate-400">
          <span className="font-semibold text-white">{fileCount}</span> files ready
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onShare}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-500"
          >
            {sharedCopied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            {sharedCopied ? 'Link Copied' : 'Share'}
          </button>

          <button
            type="button"
            disabled={busyAction !== null}
            onClick={onExplore}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-500 disabled:opacity-50"
          >
            <FolderTree className="h-3.5 w-3.5" />
            {busyAction === 'explore' ? 'Loading...' : 'Explore'}
          </button>

          <button
            type="button"
            disabled={busyAction !== null}
            onClick={onGenerate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            {busyAction === 'generate' ? 'Packaging...' : 'Generate ZIP'}
          </button>
        </div>
      </div>
    </footer>
  );
}
