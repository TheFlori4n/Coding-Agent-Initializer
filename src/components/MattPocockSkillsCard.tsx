import { ExternalLink, Search, Wrench } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ExternalSkillInstallMode, ExternalSkillsManifest } from '../catalog';

interface MattPocockSkillsCardProps {
  manifest: ExternalSkillsManifest;
  selected: string[];
  installMode: ExternalSkillInstallMode;
  onToggle: (id: string) => void;
  onSelectMany: (ids: string[]) => void;
  onClear: () => void;
  onModeChange: (mode: ExternalSkillInstallMode) => void;
}

export function MattPocockSkillsCard({
  manifest,
  selected,
  installMode,
  onToggle,
  onSelectMany,
  onClear,
  onModeChange,
}: MattPocockSkillsCardProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return manifest.skills;
    return manifest.skills.filter(
      (s) =>
        s.id.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q),
    );
  }, [manifest.skills, query]);

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-slate-300">
          <Wrench className="h-4 w-4 text-emerald-400" />
          5. Matt Pocock Skills ({selected.length})
        </h2>
        <div className="flex items-center gap-2 text-xs">
          {filtered.some((s) => !selected.includes(s.id)) && (
            <button
              type="button"
              onClick={() => onSelectMany(filtered.map((s) => s.id))}
              className="text-emerald-400 hover:underline"
            >
              {query.trim() ? `All (${filtered.length})` : 'All'}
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
            skills@{manifest.commit}
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-400">Install mode:</span>
        <div className="flex gap-1.5">
          {(['bundle', 'cli'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onModeChange(mode)}
              className={`rounded px-2.5 py-1 font-medium transition ${
                installMode === mode
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {mode === 'bundle' ? 'Bundle in ZIP' : 'npx skills CLI'}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mt-3">
        <Search className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-slate-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${manifest.skills.length} skills (e.g. tdd, grill, review)...`}
          className="w-full rounded-lg border border-slate-700 bg-slate-950 py-1.5 pr-3 pl-8 text-xs text-white focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <div className="mt-2.5 max-h-60 space-y-1.5 overflow-y-auto pr-1">
        {filtered.map((skill) => {
          const active = selected.includes(skill.id);
          return (
            <label
              key={skill.id}
              className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 transition ${
                active
                  ? 'border-emerald-500/70 bg-emerald-950/30'
                  : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
              }`}
            >
              <input
                type="checkbox"
                checked={active}
                onChange={() => onToggle(skill.id)}
                className="mt-0.5 accent-emerald-500"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-medium text-white">{skill.name}</span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                    {skill.fileCount} {skill.fileCount === 1 ? 'file' : 'files'}
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-400">
                  {skill.description}
                </p>
              </div>
            </label>
          );
        })}
      </div>
    </section>
  );
}
