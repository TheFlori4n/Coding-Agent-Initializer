export * from './types';
export { AGENTS, AGENT_MAP } from './agents';
export { STACKS, STACK_MAP } from './stacks';
export { SKILLS, SKILL_MAP } from './skills';
export { MCPS, MCP_MAP } from './mcps';
export {
  loadExternalCatalogs,
  fetchSelectedExternalFiles,
  recommendedEccLanguagesForStack,
} from './externalCatalog';

import type { ProjectConfig } from './types';

export const DEFAULT_CONFIG: ProjectConfig = {
  projectName: 'my-agent-project',
  description: 'Project pre-configured for AI coding agents.',
  agents: ['claude-code', 'codex', 'agy'],
  stack: 'typescript-node',
  safety: 'balanced',
  verifyCommand: 'pnpm typecheck && pnpm test',
  skills: ['code-review', 'tdd-workflow'],
  eccRuleLanguages: ['common', 'python'],
  mattPocockSkills: [],
  mattPocockInstallMode: 'bundle',
  mcps: ['context7', 'tavily', 'gitnexus'],
  mcpSecrets: {},
  secretMode: 'env',
};
