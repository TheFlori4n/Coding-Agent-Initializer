import { Check, Download, FolderTree, Github, Share2, Sparkles, Terminal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DEFAULT_CONFIG, STACK_MAP } from './catalog';
import type { ProjectConfig, StackId } from './catalog';
import { CapabilitiesPanel } from './components/CapabilitiesPanel';
import { ExploreModal } from './components/ExploreModal';
import { ProjectForm } from './components/ProjectForm';
import {
  decodeConfigFromSearchParams,
  downloadProjectZip,
  encodeConfigToSearchParams,
  generateProject,
} from './generator';

const REPO_URL = 'https://github.com/TheFlori4n/Coding-Agent-Initializer';

export default function App() {
  const [config, setConfig] = useState<ProjectConfig>(() =>
    typeof window !== 'undefined'
      ? decodeConfigFromSearchParams(window.location.search, DEFAULT_CONFIG)
      : DEFAULT_CONFIG,
  );
  const [showExplore, setShowExplore] = useState(false);
  const [sharedCopied, setSharedCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const result = useMemo(() => generateProject(config), [config]);

  const updateConfig = (patch: Partial<ProjectConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
    setDownloaded(false);
  };

  const handleStackChange = (stack: StackId) => {
    const info = STACK_MAP[stack];
    const defaultVerify = info.commands.typecheck.startsWith('#')
      ? info.commands.test
      : `${info.commands.typecheck} && ${info.commands.test}`;
    updateConfig({ stack, verifyCommand: defaultVerify });
  };

  const handleGenerate = async () => {
    await downloadProjectZip(config.projectName, result.files);
    setDownloaded(true);
  };

  const handleShare = async () => {
    const query = encodeConfigToSearchParams(config);
    const shareUrl = `${window.location.origin}${window.location.pathname}${query ? `?${query}` : ''}`;
    window.history.replaceState(null, '', shareUrl);
    await navigator.clipboard.writeText(shareUrl);
    setSharedCopied(true);
    setTimeout(() => setSharedCopied(false), 1800);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/90 bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-emerald-400" />
            <div>
              <h1 className="text-base font-bold tracking-tight text-white">
                Coding Agent Initializer
              </h1>
              <p className="text-xs text-slate-400">
                Bootstrap Claude Code, Codex &amp; Antigravity configs in one ZIP
              </p>
            </div>
          </div>

          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 px-3 py-1.5 text-xs text-slate-300 hover:border-slate-600 hover:text-white"
          >
            <Github className="h-4 w-4" />
            GitHub
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 pb-28">
        <div className="grid gap-5 lg:grid-cols-2">
          <ProjectForm
            config={config}
            onChange={updateConfig}
            onStackChange={handleStackChange}
          />
          <CapabilitiesPanel config={config} onChange={updateConfig} />
        </div>

        {(downloaded || result.warnings.length > 0) && (
          <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-xs">
            {result.warnings.map((warning) => (
              <p key={warning} className="mb-2 text-amber-300">
                Warning: {warning}
              </p>
            ))}
            {downloaded && (
              <div>
                <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
                  <Terminal className="h-4 w-4" />
                  Next Steps
                </div>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-slate-300">
                  {result.nextSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="fixed inset-x-0 bottom-0 border-t border-slate-800 bg-slate-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="text-xs text-slate-400">
            <span className="font-semibold text-white">{result.files.length}</span> files ready
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-500"
            >
              {sharedCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Link Copied
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  Share
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowExplore(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-500"
            >
              <FolderTree className="h-3.5 w-3.5" />
              Explore
            </button>

            <button
              type="button"
              onClick={handleGenerate}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              <Download className="h-3.5 w-3.5" />
              Generate ZIP
            </button>
          </div>
        </div>
      </footer>

      {showExplore && (
        <ExploreModal files={result.files} onClose={() => setShowExplore(false)} />
      )}
    </div>
  );
}
