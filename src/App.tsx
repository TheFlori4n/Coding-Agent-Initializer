import { Github, Sparkles, Terminal } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_CONFIG,
  STACK_MAP,
  fetchSelectedExternalFiles,
  loadExternalCatalogs,
  recommendedEccLanguagesForStack,
} from './catalog';
import type { GeneratedFile, ProjectConfig, StackId } from './catalog';
import type { LoadedExternalCatalogs } from './catalog/externalCatalog';
import { ActionBar } from './components/ActionBar';
import { CapabilitiesPanel } from './components/CapabilitiesPanel';
import { ExploreModal } from './components/ExploreModal';
import { ExternalCatalogSection } from './components/ExternalCatalogSection';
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
  const [catalogs, setCatalogs] = useState<LoadedExternalCatalogs>({
    eccRules: null,
    mattPocockSkills: null,
  });
  const [catalogsLoading, setCatalogsLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<'explore' | 'generate' | null>(null);
  const [exploreFiles, setExploreFiles] = useState<GeneratedFile[] | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [sharedCopied, setSharedCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    loadExternalCatalogs().then((loaded) => {
      setCatalogs(loaded);
      setCatalogsLoading(false);
    });
  }, []);

  const baseResult = useMemo(() => generateProject(config), [config]);

  const estimatedTotalFiles = useMemo(() => {
    const targets =
      (config.agents.includes('claude-code') ? 1 : 0) +
      (config.agents.includes('codex') || config.agents.includes('agy') ? 1 : 0);
    let extra = 0;
    if (catalogs.eccRules) {
      const langSet = new Set(config.eccRuleLanguages);
      for (const pack of catalogs.eccRules.languages) {
        if (langSet.has(pack.id)) extra += pack.fileCount * targets;
      }
    }
    if (catalogs.mattPocockSkills && config.mattPocockInstallMode === 'bundle') {
      const skillSet = new Set(config.mattPocockSkills);
      for (const skill of catalogs.mattPocockSkills.skills) {
        if (skillSet.has(skill.id)) extra += skill.fileCount * targets;
      }
    }
    return baseResult.files.length + extra;
  }, [baseResult.files.length, catalogs, config]);

  const updateConfig = (patch: Partial<ProjectConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
    setDownloaded(false);
    setFetchError(null);
  };

  const handleStackChange = (stack: StackId) => {
    const info = STACK_MAP[stack];
    const defaultVerify = info.commands.typecheck.startsWith('#')
      ? info.commands.test
      : `${info.commands.typecheck} && ${info.commands.test}`;
    updateConfig({
      stack,
      verifyCommand: defaultVerify,
      eccRuleLanguages: recommendedEccLanguagesForStack(stack),
    });
  };

  const runWithExternalFiles = async (
    action: 'explore' | 'generate',
    task: (files: GeneratedFile[]) => Promise<void> | void,
  ) => {
    setBusyAction(action);
    setFetchError(null);
    try {
      const externalFiles = await fetchSelectedExternalFiles(config, catalogs);
      await task(generateProject(config, externalFiles).files);
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'Failed to load selected files');
    } finally {
      setBusyAction(null);
    }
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
          <ProjectForm config={config} onChange={updateConfig} onStackChange={handleStackChange} />
          <CapabilitiesPanel config={config} onChange={updateConfig} />
        </div>

        <ExternalCatalogSection
          config={config}
          catalogs={catalogs}
          loading={catalogsLoading}
          onChange={updateConfig}
        />

        {(downloaded || baseResult.warnings.length > 0 || fetchError) && (
          <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-xs">
            {fetchError && <p className="mb-2 text-rose-400">Error: {fetchError}</p>}
            {baseResult.warnings.map((warning) => (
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
                  {baseResult.nextSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            )}
          </section>
        )}
      </main>

      <ActionBar
        fileCount={estimatedTotalFiles}
        sharedCopied={sharedCopied}
        busyAction={busyAction}
        onShare={handleShare}
        onExplore={() => runWithExternalFiles('explore', (files) => setExploreFiles(files))}
        onGenerate={() =>
          runWithExternalFiles('generate', async (files) => {
            await downloadProjectZip(config.projectName, files);
            setDownloaded(true);
          })
        }
      />

      {exploreFiles && (
        <ExploreModal files={exploreFiles} onClose={() => setExploreFiles(null)} />
      )}
    </div>
  );
}
