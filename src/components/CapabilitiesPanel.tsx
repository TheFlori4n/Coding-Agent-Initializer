import { Eye, EyeOff, KeyRound, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { MCPS, SKILLS } from '../catalog';
import type { McpInstallType, ProjectConfig } from '../catalog';

interface CapabilitiesPanelProps {
  config: ProjectConfig;
  onChange: (patch: Partial<ProjectConfig>) => void;
}

const BADGE_STYLE: Record<McpInstallType, { label: string; className: string }> = {
  remote: { label: 'Remote', className: 'bg-sky-950 text-sky-300 border-sky-800' },
  'local-stdio': { label: 'Local npx', className: 'bg-slate-800 text-slate-300 border-slate-700' },
  'local-setup': { label: 'Local Setup', className: 'bg-amber-950 text-amber-300 border-amber-800' },
};

export function CapabilitiesPanel({ config, onChange }: CapabilitiesPanelProps) {
  const [visibleKeys, setVisibleKeys] = useState<Record<string, boolean>>({});

  const toggleItem = (field: 'skills' | 'mcps', id: string) => {
    const list = config[field];
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    onChange({ [field]: next });
  };

  const setSecret = (envName: string, value: string) => {
    onChange({ mcpSecrets: { ...config.mcpSecrets, [envName]: value } });
  };

  const selectedMcpsWithEnv = MCPS.filter(
    (mcp) => config.mcps.includes(mcp.id) && mcp.envVars.length > 0,
  );

  return (
    <section className="space-y-6 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
          2. Skills
        </h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {SKILLS.map((skill) => {
            const active = config.skills.includes(skill.id);
            return (
              <label
                key={skill.id}
                className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 transition ${
                  active
                    ? 'border-emerald-500/70 bg-emerald-950/30'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                }`}
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => toggleItem('skills', skill.id)}
                  className="mt-0.5 accent-emerald-500"
                />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-white">{skill.name}</div>
                  <div className="text-xs text-slate-400">{skill.description}</div>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
          3. MCP Servers
        </h2>
        <div className="mt-3 space-y-2.5">
          {MCPS.map((mcp) => {
            const active = config.mcps.includes(mcp.id);
            const badge = BADGE_STYLE[mcp.installType];
            return (
              <div
                key={mcp.id}
                className={`rounded-lg border p-3 transition ${
                  active
                    ? 'border-emerald-500/70 bg-emerald-950/20'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                }`}
              >
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => toggleItem('mcps', mcp.id)}
                    className="mt-1 accent-emerald-500"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-white">{mcp.name}</span>
                      <span className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${badge.className}`}>
                        {badge.label}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">{mcp.description}</p>
                  </div>
                </label>

                {active && mcp.envVars.length > 0 && (
                  <div className="mt-3 space-y-2 border-t border-slate-800/80 pt-3 pl-6">
                    {mcp.envVars.map((envVar) => {
                      const shown = Boolean(visibleKeys[envVar.name]);
                      return (
                        <div key={envVar.name}>
                          <div className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-1 text-slate-300">
                              <KeyRound className="h-3 w-3 text-emerald-400" />
                              {envVar.label}
                            </span>
                            {envVar.helpUrl && (
                              <a
                                href={envVar.helpUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-emerald-400 hover:underline"
                              >
                                Get key
                              </a>
                            )}
                          </div>
                          <div className="mt-1 flex gap-1.5">
                            <input
                              type={shown ? 'text' : 'password'}
                              value={config.mcpSecrets[envVar.name] ?? ''}
                              onChange={(e) => setSecret(envVar.name, e.target.value)}
                              placeholder={envVar.placeholder}
                              autoComplete="off"
                              className="w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-white focus:border-emerald-500 focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setVisibleKeys((prev) => ({ ...prev, [envVar.name]: !shown }))
                              }
                              aria-label="Toggle key visibility"
                              className="rounded border border-slate-700 px-2 text-slate-400 hover:text-white"
                            >
                              {shown ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {selectedMcpsWithEnv.length > 0 && (
          <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium text-slate-300">API Key Storage Mode</span>
              <div className="flex gap-1.5">
                {(['env', 'embed'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onChange({ secretMode: mode })}
                    className={`rounded px-2.5 py-1 font-medium transition ${
                      config.secretMode === mode
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {mode === 'env' ? 'Env vars (.env)' : 'Embed in MCP file'}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-2 text-slate-400">
              Runs 100% in browser memory — keys are never sent to a server or included in Share links.
            </p>
            {config.secretMode === 'embed' && (
              <p className="mt-1.5 flex items-center gap-1.5 text-amber-300">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                MCP files containing embedded keys will be added to .gitignore automatically.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
