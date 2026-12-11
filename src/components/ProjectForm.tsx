import { AGENTS, STACKS } from '../catalog';
import type { AgentId, ProjectConfig, SafetyProfile, StackId } from '../catalog';

interface ProjectFormProps {
  config: ProjectConfig;
  onChange: (patch: Partial<ProjectConfig>) => void;
  onStackChange: (stack: StackId) => void;
}

const SAFETY_OPTIONS: { id: SafetyProfile; label: string; hint: string }[] = [
  { id: 'strict', label: 'Strict', hint: 'Confirm edits & shell' },
  { id: 'balanced', label: 'Balanced', hint: 'Tests & edits allowed' },
  { id: 'autonomous', label: 'Autonomous', hint: 'Sandbox end-to-end' },
];

export function ProjectForm({ config, onChange, onStackChange }: ProjectFormProps) {
  const toggleAgent = (id: AgentId) => {
    const exists = config.agents.includes(id);
    if (exists && config.agents.length === 1) return;
    const next = exists
      ? config.agents.filter((item) => item !== id)
      : [...config.agents, id];
    onChange({ agents: next });
  };

  return (
    <section className="space-y-6 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
          1. Project &amp; Agents
        </h2>
        <div className="mt-3 grid gap-3">
          <label className="block">
            <span className="text-xs text-slate-400">Project Name</span>
            <input
              type="text"
              value={config.projectName}
              onChange={(e) => onChange({ projectName: e.target.value })}
              placeholder="my-agent-project"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-xs text-slate-400">Short Description</span>
            <input
              type="text"
              value={config.description}
              onChange={(e) => onChange({ description: e.target.value })}
              placeholder="What this repo does"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </label>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">Target Agents (select 1+)</span>
          {config.agents.length < AGENTS.length && (
            <button
              type="button"
              onClick={() => onChange({ agents: AGENTS.map((a) => a.id) })}
              className="text-xs text-emerald-400 hover:underline"
            >
              All
            </button>
          )}
        </div>
        <div className="mt-2 grid gap-2">
          {AGENTS.map((agent) => {
            const active = config.agents.includes(agent.id);
            return (
              <label
                key={agent.id}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                  active
                    ? 'border-emerald-500/70 bg-emerald-950/30'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                }`}
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => toggleAgent(agent.id)}
                  className="mt-0.5 accent-emerald-500"
                />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-white">{agent.name}</div>
                  <div className="text-xs text-slate-400">{agent.tagline}</div>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs text-slate-400">Tech Stack</span>
          <select
            value={config.stack}
            onChange={(e) => onStackChange(e.target.value as StackId)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
          >
            {STACKS.map((stack) => (
              <option key={stack.id} value={stack.id}>
                {stack.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-xs text-slate-400">Verify Command</span>
          <input
            type="text"
            value={config.verifyCommand}
            onChange={(e) => onChange({ verifyCommand: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-emerald-500 focus:outline-none"
          />
        </label>
      </div>

      <div>
        <span className="text-xs font-medium text-slate-400">Safety Profile</span>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {SAFETY_OPTIONS.map((option) => {
            const active = config.safety === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onChange({ safety: option.id })}
                className={`rounded-lg border px-2.5 py-2 text-left transition ${
                  active
                    ? 'border-emerald-500 bg-emerald-950/40 text-white'
                    : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-semibold">{option.label}</div>
                <div className="text-[11px] text-slate-400">{option.hint}</div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
