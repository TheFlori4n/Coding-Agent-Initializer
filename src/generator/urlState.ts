import { AGENT_MAP, DEFAULT_CONFIG, MCP_MAP, SKILL_MAP, STACK_MAP } from '../catalog';
import type {
  AgentId,
  ExternalSkillInstallMode,
  ProjectConfig,
  SafetyProfile,
  SecretStorageMode,
  StackId,
} from '../catalog';

const VALID_SAFETY: Set<SafetyProfile> = new Set(['strict', 'balanced', 'autonomous']);
const VALID_SECRET_MODES: Set<SecretStorageMode> = new Set(['env', 'embed']);
const VALID_MP_MODES: Set<ExternalSkillInstallMode> = new Set(['bundle', 'cli']);
const SAFE_SLUG = /^[a-z0-9-]+$/i;

function parseSlugList(raw: string | null, fallback: string[]): string[] {
  if (raw === null) return fallback;
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => SAFE_SLUG.test(s));
}

/**
 * Serializes shareable configuration fields into URL query parameters.
 * API keys (`mcpSecrets`) are intentionally excluded and never leave memory.
 */
export function encodeConfigToSearchParams(config: ProjectConfig): string {
  const params = new URLSearchParams();
  if (config.projectName.trim()) params.set('name', config.projectName.trim());
  if (config.description.trim()) params.set('desc', config.description.trim());
  if (config.agents.length > 0) params.set('agents', config.agents.join(','));
  params.set('stack', config.stack);
  params.set('safety', config.safety);
  if (config.verifyCommand.trim()) params.set('verify', config.verifyCommand.trim());
  if (config.skills.length > 0) params.set('skills', config.skills.join(','));
  params.set('eccRules', config.eccRuleLanguages.join(','));
  if (config.mattPocockSkills.length > 0) {
    params.set('mpSkills', config.mattPocockSkills.join(','));
  }
  if (config.mattPocockInstallMode !== 'bundle') {
    params.set('mpMode', config.mattPocockInstallMode);
  }
  if (config.mcps.length > 0) params.set('mcps', config.mcps.join(','));
  if (config.secretMode !== 'env') params.set('secretMode', config.secretMode);
  return params.toString();
}

export function decodeConfigFromSearchParams(
  search: string,
  fallback: ProjectConfig = DEFAULT_CONFIG,
): ProjectConfig {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  if (Array.from(params.keys()).length === 0) {
    return { ...fallback, mcpSecrets: {} };
  }

  const rawAgents = params.get('agents');
  const agents = rawAgents
    ? (rawAgents.split(',').filter((id): id is AgentId => id in AGENT_MAP))
    : fallback.agents;

  const rawStack = params.get('stack');
  const stack: StackId =
    rawStack && rawStack in STACK_MAP ? (rawStack as StackId) : fallback.stack;

  const rawSafety = params.get('safety') as SafetyProfile | null;
  const safety: SafetyProfile =
    rawSafety && VALID_SAFETY.has(rawSafety) ? rawSafety : fallback.safety;

  const rawSecretMode = params.get('secretMode') as SecretStorageMode | null;
  const secretMode: SecretStorageMode =
    rawSecretMode && VALID_SECRET_MODES.has(rawSecretMode)
      ? rawSecretMode
      : fallback.secretMode;

  const rawSkills = params.get('skills');
  const skills =
    rawSkills !== null
      ? rawSkills.split(',').filter((id) => id in SKILL_MAP)
      : fallback.skills;

  const rawMcps = params.get('mcps');
  const mcps =
    rawMcps !== null
      ? rawMcps.split(',').filter((id) => id in MCP_MAP)
      : fallback.mcps;

  const rawMpMode = params.get('mpMode') as ExternalSkillInstallMode | null;
  const mattPocockInstallMode: ExternalSkillInstallMode =
    rawMpMode && VALID_MP_MODES.has(rawMpMode)
      ? rawMpMode
      : fallback.mattPocockInstallMode;

  return {
    projectName: params.get('name') ?? fallback.projectName,
    description: params.get('desc') ?? fallback.description,
    agents: agents.length > 0 ? agents : fallback.agents,
    stack,
    safety,
    verifyCommand: params.get('verify') ?? fallback.verifyCommand,
    skills,
    eccRuleLanguages: parseSlugList(params.get('eccRules'), fallback.eccRuleLanguages),
    mattPocockSkills: parseSlugList(params.get('mpSkills'), fallback.mattPocockSkills),
    mattPocockInstallMode,
    mcps,
    secretMode,
    mcpSecrets: {},
  };
}
