import type { LoadedExternalCatalogs } from '../catalog/externalCatalog';
import type { ProjectConfig } from '../catalog';
import { EccRulesCard } from './EccRulesCard';
import { MattPocockSkillsCard } from './MattPocockSkillsCard';

interface ExternalCatalogSectionProps {
  config: ProjectConfig;
  catalogs: LoadedExternalCatalogs;
  loading: boolean;
  onChange: (patch: Partial<ProjectConfig>) => void;
}

export function ExternalCatalogSection({
  config,
  catalogs,
  loading,
  onChange,
}: ExternalCatalogSectionProps) {
  const toggleValue = (field: 'eccRuleLanguages' | 'mattPocockSkills', id: string) => {
    const list = config[field];
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    onChange({ [field]: next });
  };

  if (loading) {
    return (
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 text-xs text-slate-400">
        Loading external ECC rules &amp; mattpocock/skills catalog...
      </section>
    );
  }

  if (!catalogs.eccRules && !catalogs.mattPocockSkills) {
    return (
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 text-xs text-slate-400">
        External catalogs not synced yet. Run{' '}
        <code className="rounded bg-slate-800 px-1.5 py-0.5 text-emerald-300">
          npm run sync:catalog
        </code>{' '}
        to load ECC language rules and mattpocock/skills locally.
      </section>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {catalogs.eccRules && (
        <EccRulesCard
          manifest={catalogs.eccRules}
          selected={config.eccRuleLanguages}
          onToggle={(id) => toggleValue('eccRuleLanguages', id)}
          onSelectAll={() =>
            onChange({ eccRuleLanguages: catalogs.eccRules!.languages.map((l) => l.id) })
          }
          onClear={() => onChange({ eccRuleLanguages: [] })}
        />
      )}
      {catalogs.mattPocockSkills && (
        <MattPocockSkillsCard
          manifest={catalogs.mattPocockSkills}
          selected={config.mattPocockSkills}
          installMode={config.mattPocockInstallMode}
          onToggle={(id) => toggleValue('mattPocockSkills', id)}
          onSelectMany={(ids) =>
            onChange({
              mattPocockSkills: Array.from(new Set([...config.mattPocockSkills, ...ids])),
            })
          }
          onClear={() => onChange({ mattPocockSkills: [] })}
          onModeChange={(mode) => onChange({ mattPocockInstallMode: mode })}
        />
      )}
    </div>
  );
}
