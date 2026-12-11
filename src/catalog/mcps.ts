import { AGENT_MAP } from './agents';
import type { AgentId, McpDefinition } from './types';

function formatGitNexusSetupCommand(agents: AgentId[]): string {
  const clients = agents
    .map((id) => AGENT_MAP[id]?.gitNexusClientFlag)
    .filter((flag): flag is string => Boolean(flag));

  if (clients.length === 0) {
    return 'npx gitnexus setup';
  }
  return `npx gitnexus setup -c ${clients.join(',')}`;
}

export const MCPS: McpDefinition[] = [
  {
    id: 'context7',
    name: 'Context7',
    category: 'docs',
    description:
      'Up-to-date, version-specific library documentation and code examples via Upstash Context7 MCP.',
    installType: 'local-stdio',
    prerequisites: ['node'],
    envVars: [
      {
        name: 'CONTEXT7_API_KEY',
        label: 'Context7 API Key (optional, higher rate limits)',
        required: false,
        secret: true,
        placeholder: 'ctx7sk-...',
        helpUrl: 'https://context7.com/dashboard',
      },
    ],
    gitignoreEntries: [],
    stdio: {
      command: 'npx',
      args: ['-y', '@upstash/context7-mcp'],
      apiKeyArgFlag: '--api-key',
      apiKeyEnvVar: 'CONTEXT7_API_KEY',
    },
    http: {
      url: 'https://mcp.context7.com/mcp',
      bearerEnvVar: 'CONTEXT7_API_KEY',
    },
  },
  {
    id: 'gitnexus',
    name: 'GitNexus',
    category: 'codebase',
    description:
      'Local AST knowledge graph & symbol impact analysis for large repositories. Runs locally and indexes into .gitnexus/.',
    installType: 'local-setup',
    prerequisites: ['node', 'git'],
    envVars: [],
    gitignoreEntries: ['.gitnexus/'],
    stdio: {
      command: 'npx',
      args: ['-y', 'gitnexus@latest', 'mcp'],
    },
    postInstallDescription:
      'Index local codebase into .gitnexus/ and register GitNexus MCP hooks',
    buildPostInstallCommands: (agents) => [
      'npx gitnexus analyze',
      formatGitNexusSetupCommand(agents),
    ],
  },
  {
    id: 'github',
    name: 'GitHub MCP',
    category: 'vcs',
    description:
      'Inspect issues, pull requests, branches, and repository metadata directly from your coding agent.',
    installType: 'local-stdio',
    prerequisites: ['node'],
    envVars: [
      {
        name: 'GITHUB_PERSONAL_ACCESS_TOKEN',
        label: 'GitHub Personal Access Token',
        required: true,
        secret: true,
        placeholder: 'ghp_...',
        helpUrl: 'https://github.com/settings/tokens',
      },
    ],
    gitignoreEntries: [],
    stdio: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-github'],
      apiKeyEnvVar: 'GITHUB_PERSONAL_ACCESS_TOKEN',
    },
  },
  {
    id: 'playwright',
    name: 'Playwright MCP',
    category: 'browser',
    description:
      'Browser automation and UI verification tools powered by Playwright. Zero API keys required.',
    installType: 'local-stdio',
    prerequisites: ['node'],
    envVars: [],
    gitignoreEntries: [],
    stdio: {
      command: 'npx',
      args: ['-y', '@playwright/mcp@latest'],
    },
  },
];

export const MCP_MAP: Record<string, McpDefinition> = Object.fromEntries(
  MCPS.map((mcp) => [mcp.id, mcp]),
);
