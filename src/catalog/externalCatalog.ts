import type {
  EccRulesManifest,
  ExternalSkillsManifest,
  ProjectConfig,
  ResolvedExternalFile,
  StackId,
} from './types';

const assetContentCache = new Map<string, string>();

function withBase(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${relativePath.replace(/^\/+/, '')}`;
}

async function fetchJson<T>(relativePath: string): Promise<T | null> {
  try {
    const res = await fetch(withBase(relativePath));
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function fetchAssetText(assetPath: string): Promise<string> {
  const cached = assetContentCache.get(assetPath);
  if (cached !== undefined) return cached;

  const res = await fetch(withBase(assetPath));
  if (!res.ok) {
    throw new Error(`Failed to fetch external asset: ${assetPath} (${res.status})`);
  }
  const text = await res.text();
  assetContentCache.set(assetPath, text);
  return text;
}

export interface LoadedExternalCatalogs {
  eccRules: EccRulesManifest | null;
  mattPocockSkills: ExternalSkillsManifest | null;
}

export async function loadExternalCatalogs(): Promise<LoadedExternalCatalogs> {
  const [eccRules, mattPocockSkills] = await Promise.all([
    fetchJson<EccRulesManifest>('external/ecc-rules/manifest.json'),
    fetchJson<ExternalSkillsManifest>('external/mattpocock-skills/manifest.json'),
  ]);
  return { eccRules, mattPocockSkills };
}

export function recommendedEccLanguagesForStack(stack: StackId): string[] {
  const map: Record<StackId, string[]> = {
    'typescript-node': ['common', 'typescript'],
    'python-fastapi': ['common', 'python'],
    'java-spring': ['common', 'java'],
    generic: ['common'],
  };
  return map[stack];
}

export async function fetchSelectedExternalFiles(
  config: ProjectConfig,
  catalogs: LoadedExternalCatalogs,
): Promise<ResolvedExternalFile[]> {
  const tasks: Promise<ResolvedExternalFile>[] = [];

  if (catalogs.eccRules) {
    const langSet = new Set(config.eccRuleLanguages);
    for (const pack of catalogs.eccRules.languages) {
      if (!langSet.has(pack.id)) continue;
      for (const file of pack.files) {
        tasks.push(
          fetchAssetText(file.assetPath).then((content) => ({
            source: 'ecc-rule',
            groupId: pack.id,
            relativePath: file.relativePath,
            content,
          })),
        );
      }
    }
  }

  if (catalogs.mattPocockSkills && config.mattPocockInstallMode === 'bundle') {
    const skillSet = new Set(config.mattPocockSkills);
    for (const skill of catalogs.mattPocockSkills.skills) {
      if (!skillSet.has(skill.id)) continue;
      for (const file of skill.files) {
        tasks.push(
          fetchAssetText(file.assetPath).then((content) => ({
            source: 'mattpocock-skill',
            groupId: skill.id,
            relativePath: file.relativePath,
            content,
          })),
        );
      }
    }
  }

  return Promise.all(tasks);
}
