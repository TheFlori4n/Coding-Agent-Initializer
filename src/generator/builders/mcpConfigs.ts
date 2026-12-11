import { MCP_MAP } from '../../catalog';
import type { GeneratedFile, McpDefinition, ProjectConfig } from '../../catalog';
import { buildCodexToml } from './codexToml';

export interface McpBuildOutput {
  files: GeneratedFile[];
  secretBearingFiles: string[];
  warnings: string[];
}

interface JsonMcpEntry {
  command?: string;
  args?: string[];
  env?: Record<string, string>;
  url?: string;
  headers?: Record<string, string>;
}

function resolveEnvValue(
  envName: string,
  config: ProjectConfig,
  syntax: 'claude-env' | 'raw-placeholder',
): { value: string; embedded: boolean } {
  const raw = (config.mcpSecrets[envName] ?? '').trim();
  if (config.secretMode === 'embed' && raw.length > 0) {
    return { value: raw, embedded: true };
  }
  return {
    value: syntax === 'claude-env' ? `\${${envName}}` : `YOUR_${envName}`,
    embedded: false,
  };
}

function buildJsonServerEntry(
  mcp: McpDefinition,
  config: ProjectConfig,
  syntax: 'claude-env' | 'raw-placeholder',
): { entry: JsonMcpEntry; embeddedSecret: boolean } {
  let embeddedSecret = false;

  if (mcp.stdio) {
    const args = [...mcp.stdio.args];
    const env: Record<string, string> = {};

    if (mcp.stdio.apiKeyEnvVar) {
      const envName = mcp.stdio.apiKeyEnvVar;
      const hasSecretInput = (config.mcpSecrets[envName] ?? '').trim().length > 0;
      const isRequired = mcp.envVars.some((v) => v.name === envName && v.required);

      if (isRequired || hasSecretInput) {
        const resolved = resolveEnvValue(envName, config, syntax);
        embeddedSecret = resolved.embedded;
        if (mcp.stdio.apiKeyArgFlag) {
          args.push(mcp.stdio.apiKeyArgFlag, resolved.value);
        } else {
          env[envName] = resolved.value;
        }
      }
    }

    const entry: JsonMcpEntry = { command: mcp.stdio.command, args };
    if (Object.keys(env).length > 0) entry.env = env;
    return { entry, embeddedSecret };
  }

  if (mcp.http) {
    const entry: JsonMcpEntry = { url: mcp.http.url };
    if (mcp.http.bearerEnvVar) {
      const resolved = resolveEnvValue(mcp.http.bearerEnvVar, config, syntax);
      embeddedSecret = resolved.embedded;
      entry.headers = { Authorization: `Bearer ${resolved.value}` };
    }
    return { entry, embeddedSecret };
  }

  return { entry: {}, embeddedSecret: false };
}

function buildJsonMcpMap(
  mcps: McpDefinition[],
  config: ProjectConfig,
  syntax: 'claude-env' | 'raw-placeholder',
): { content: string; hasSecret: boolean } {
  const mcpServers: Record<string, JsonMcpEntry> = {};
  let hasSecret = false;
  for (const mcp of mcps) {
    const { entry, embeddedSecret } = buildJsonServerEntry(mcp, config, syntax);
    mcpServers[mcp.id] = entry;
    hasSecret = hasSecret || embeddedSecret;
  }
  return { content: `${JSON.stringify({ mcpServers }, null, 2)}\n`, hasSecret };
}

export function buildMcpConfigFiles(config: ProjectConfig): McpBuildOutput {
  const files: GeneratedFile[] = [];
  const secretBearingFiles: string[] = [];
  const warnings: string[] = [];

  const selectedMcps = config.mcps
    .map((id) => MCP_MAP[id])
    .filter((mcp): mcp is McpDefinition => Boolean(mcp));

  if (config.agents.includes('claude-code') && selectedMcps.length > 0) {
    const claude = buildJsonMcpMap(selectedMcps, config, 'claude-env');
    files.push({
      path: '.mcp.json',
      content: claude.content,
      language: 'json',
      containsSecret: claude.hasSecret,
    });
    if (claude.hasSecret) secretBearingFiles.push('.mcp.json');
  }

  if (config.agents.includes('codex')) {
    const codex = buildCodexToml(selectedMcps, config);
    files.push({
      path: '.codex/config.toml',
      content: codex.content,
      language: 'toml',
      containsSecret: codex.embeddedSecret,
    });
    if (codex.embeddedSecret) secretBearingFiles.push('.codex/config.toml');
  }

  if (config.agents.includes('agy') && selectedMcps.length > 0) {
    const agy = buildJsonMcpMap(selectedMcps, config, 'raw-placeholder');
    const agyPath = '.agents/plugins/project-mcp/mcp_config.json';
    files.push({
      path: '.agents/plugins/project-mcp/plugin.json',
      content: `${JSON.stringify({ name: `${config.projectName || 'project'}-mcp` }, null, 2)}\n`,
      language: 'json',
    });
    files.push({
      path: agyPath,
      content: agy.content,
      language: 'json',
      containsSecret: agy.hasSecret,
    });
    if (agy.hasSecret) secretBearingFiles.push(agyPath);
  }

  if (secretBearingFiles.length > 0) {
    warnings.push(
      `Direct API key embedding is enabled. Added ${secretBearingFiles.join(', ')} to .gitignore to prevent accidental secret leaks.`,
    );
  }

  return { files, secretBearingFiles, warnings };
}
