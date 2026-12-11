import { Eye, EyeOff, KeyRound } from 'lucide-react';
import { useState } from 'react';
import type { McpEnvVar } from '../catalog';

interface McpSecretInputsProps {
  envVars: McpEnvVar[];
  secrets: Record<string, string>;
  onSecretChange: (envName: string, value: string) => void;
}

export function McpSecretInputs({ envVars, secrets, onSecretChange }: McpSecretInputsProps) {
  const [visibleKeys, setVisibleKeys] = useState<Record<string, boolean>>({});

  return (
    <div className="mt-3 space-y-2 border-t border-slate-800/80 pt-3 pl-6">
      {envVars.map((envVar) => {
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
                value={secrets[envVar.name] ?? ''}
                onChange={(e) => onSecretChange(envVar.name, e.target.value)}
                placeholder={envVar.placeholder}
                autoComplete="off"
                className="w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setVisibleKeys((prev) => ({ ...prev, [envVar.name]: !shown }))}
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
  );
}
