import { BookOpen, ExternalLink } from 'lucide-react';
import type { EccRulesManifest } from '../catalog';

interface EccRulesCardProps {
  manifest: EccRulesManifest;
  selected: string[];
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onClear: () => void;
}

export function EccRulesCard({
  manifest,
  selected,
  onToggle,
  onSelectAll,
  onClear,
}: EccRulesCardProps) {
  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-slate-300">
          <BookOpen className="h-4 w-4 text-emerald-400" />
          4. ECC Rules by Language ({selected.length})
        </h2>
        <div className="flex items-center gap-2 text-xs">
          {selected.length < manifest.languages.length && (
            <button type="button" onClick={onSelectAll} className="text-emerald-400 hover:underline">
              All
            </button>
          )}
          {selected.length > 0 && (
            <button type="button" onClick={onClear} className="text-slate-400 hover:text-white">
              Clear
            </button>
          )}
          <a
            href={manifest.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-emerald-400 hover:underline"
          >
            ECC@{manifest.commit}
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      <p className="mt-1.5 text-xs text-slate-400">
        Select only the rule packs you need. Bundled into{' '}
        <code>.claude/rules/ecc/</code> and <code>.agents/rules/</code>.
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {manifest.languages.map((lang) => {
          const active = selected.includes(lang.id);
          return (
            <button
              key={lang.id}
              type="button"
              onClick={() => onToggle(lang.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                active
                  ? 'border-emerald-500 bg-emerald-950/50 text-white'
                  : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
              }`}
            >
              <span>{lang.name}</span>
              <span className="rounded bg-slate-800/90 px-1 text-[10px] text-slate-400">
                {lang.fileCount}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
