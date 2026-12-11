import type { AgentDefinition, AgentId } from './types';

export const AGENTS: AgentDefinition[] = [
  {
    id: 'claude-code',
    name: 'Claude Code',
    tagline: 'Anthropic CLI agent with CLAUDE.md, .claude/ rules, skills & .mcp.json',
    instructionFile: 'CLAUDE.md',
    skillsDir: '.claude/skills',
    mcpConfigPath: '.mcp.json',
    gitNexusClientFlag: 'claude-code',
  },
  {
    id: 'codex',
    name: 'OpenAI Codex CLI',
    tagline: 'Open-standard AGENTS.md, .codex/config.toml & .agents/skills',
    instructionFile: 'AGENTS.md',
    skillsDir: '.agents/skills',
    mcpConfigPath: '.codex/config.toml',
    gitNexusClientFlag: 'codex',
  },
  {
    id: 'agy',
    name: 'Antigravity (agy)',
    tagline: 'AGENTS.md, .agents/skills & workspace plugins (.agents/plugins/)',
    instructionFile: 'AGENTS.md',
    skillsDir: '.agents/skills',
    mcpConfigPath: '.agents/plugins/project-mcp/mcp_config.json',
  },
];

export const AGENT_MAP: Record<AgentId, AgentDefinition> = Object.fromEntries(
  AGENTS.map((agent) => [agent.id, agent]),
) as Record<AgentId, AgentDefinition>;
