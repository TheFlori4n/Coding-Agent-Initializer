import { AGENT_MAP, DEFAULT_CONFIG, MCP_MAP, SKILL_MAP, STACK_MAP } from '../catalog';
import type { AgentId, ProjectConfig, SafetyProfile, SecretStorageMode, StackId } from '../catalog';

const VALID_SAFETY: Set<SafetyProfile> = new Set(['strict', 'balanced', 'autonomous']);
const VALID_SECRET_MODES: Set<SecretStorageMode> = new Set(['env', 'embed']);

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

  return {
    projectName: params.get('name') ?? fallback.projectName,
    description: params.get('desc') ?? fallback.description,
    agents: agents.length > 0 ? agents : fallback.agents,
    stack,
    safety,
    verifyCommand: params.get('verify') ?? fallback.verifyCommand,
    skills,
    mcps,
    secretMode,
    mcpSecrets: {},
  };
}
