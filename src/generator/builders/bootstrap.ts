import { AGENT_MAP, MCP_MAP } from '../../catalog';
import type { GeneratedFile, McpDefinition, Prerequisite, ProjectConfig } from '../../catalog';
import { buildBashScript, buildPowerShellScript } from './setupScripts';

export interface BootstrapBuildOutput {
  files: GeneratedFile[];
  nextSteps: string[];
}

function collectPrerequisites(mcps: McpDefinition[]): Prerequisite[] {
  const set = new Set<Prerequisite>();
  for (const mcp of mcps) {
    for (const prereq of mcp.prerequisites) set.add(prereq);
  }
  return Array.from(set);
}

function buildMattPocockCliCommands(config: ProjectConfig): string[] {
  if (config.mattPocockSkills.length === 0 || config.mattPocockInstallMode !== 'cli') {
    return [];
  }
  const skillFlags = config.mattPocockSkills.map((id) => `--skill ${id}`).join(' ');
  const commands: string[] = [];
  if (config.agents.includes('claude-code')) {
    commands.push(`npx --yes skills add mattpocock/skills ${skillFlags} --agent claude-code`);
  }
  if (config.agents.includes('codex') || config.agents.includes('agy')) {
    commands.push(`npx --yes skills add mattpocock/skills ${skillFlags} --agent codex`);
  }
  return commands;
}

export function buildBootstrapFiles(
  config: ProjectConfig,
  secretBearingFiles: string[],
): BootstrapBuildOutput {
  const files: GeneratedFile[] = [];
  const nextSteps: string[] = [];
  const mcps = config.mcps
    .map((id) => MCP_MAP[id])
    .filter((mcp): mcp is McpDefinition => Boolean(mcp));
  const mattPocockCliCommands = buildMattPocockCliCommands(config);
  const prereqs = collectPrerequisites(mcps);
  if (mattPocockCliCommands.length > 0 && !prereqs.includes('node')) {
    prereqs.push('node');
  }

  const envVars = mcps.flatMap((mcp) => mcp.envVars);
  const envVarNames = Array.from(new Set(envVars.map((v) => v.name)));

  if (envVarNames.length > 0) {
    files.push({
      path: '.env.example',
      content: [
        '# Environment variables for configured MCP servers',
        '# Copy to .env (gitignored) and populate your values.',
        '',
        ...envVars.map((v) => `# ${v.label}\n${v.name}=`),
        '',
      ].join('\n'),
      language: 'dotenv',
    });

    const providedEntries = envVarNames
      .map((name) => [name, (config.mcpSecrets[name] ?? '').trim()] as const)
      .filter(([, value]) => value.length > 0);

    if (config.secretMode === 'env' && providedEntries.length > 0) {
      files.push({
        path: '.env',
        content: `${providedEntries.map(([k, v]) => `${k}=${v}`).join('\n')}\n`,
        language: 'dotenv',
        containsSecret: true,
      });
    }
  }

  const gitignoreSet = new Set<string>(['.env', '.env.local', '.claude/settings.local.json']);
  for (const mcp of mcps) {
    for (const entry of mcp.gitignoreEntries) gitignoreSet.add(entry);
  }
  for (const secretPath of secretBearingFiles) gitignoreSet.add(secretPath);

  files.push({
    path: '.gitignore',
    content: [
      '# Coding Agent Initializer — local & secret files',
      ...Array.from(gitignoreSet),
      '',
    ].join('\n'),
    language: 'text',
  });

  const postInstallSteps = mcps
    .filter((mcp) => Boolean(mcp.buildPostInstallCommands))
    .map((mcp) => ({
      name: mcp.name,
      commands: mcp.buildPostInstallCommands!(config.agents),
    }));

  if (mattPocockCliCommands.length > 0) {
    postInstallSteps.push({
      name: 'mattpocock/skills CLI',
      commands: mattPocockCliCommands,
    });
  }

  if (postInstallSteps.length > 0 || envVarNames.length > 0) {
    files.push({
      path: 'scripts/setup-agents.ps1',
      content: buildPowerShellScript(prereqs, postInstallSteps, envVarNames),
      language: 'powershell',
    });
    files.push({
      path: 'scripts/setup-agents.sh',
      content: buildBashScript(prereqs, postInstallSteps, envVarNames),
      language: 'shell',
    });
  }

  nextSteps.push('Extract the archive into the root of your repository.');
  if (postInstallSteps.length > 0) {
    nextSteps.push(
      'Run the local setup script once (Windows: `.\\scripts\\setup-agents.ps1` | macOS/Linux: `bash scripts/setup-agents.sh`).',
    );
  }
  if (config.mattPocockSkills.length > 0) {
    nextSteps.push(
      'Optional for mattpocock/skills workflows: invoke `/setup-matt-pocock-skills` inside your agent to configure labels and project docs.',
    );
  }
  if (envVarNames.length > 0 && config.secretMode === 'env') {
    nextSteps.push(
      `Ensure environment variables are exported in your shell: ${envVarNames.join(', ')}.`,
    );
  }

  const agentNames = config.agents.map((id) => AGENT_MAP[id]?.name ?? id);
  const sourcesLines: string[] = [];
  if (config.eccRuleLanguages.length > 0) {
    sourcesLines.push(
      `- **ECC Rules (${config.eccRuleLanguages.join(', ')})**: https://github.com/affaan-m/everything-claude-code`,
    );
  }
  if (config.mattPocockSkills.length > 0) {
    sourcesLines.push(
      `- **Matt Pocock Skills (${config.mattPocockSkills.join(', ')})**: https://github.com/mattpocock/skills`,
    );
  }

  files.push({
    path: 'AGENT_SETUP.md',
    content: [
      `# Agent Setup — ${config.projectName || 'Project'}`,
      '',
      `- **Target Agents**: ${agentNames.join(', ')}`,
      `- **MCP Servers**: ${mcps.length > 0 ? mcps.map((m) => m.name).join(', ') : 'None'}`,
      `- **Secret Handling**: ${config.secretMode === 'env' ? 'Environment variables (.env gitignored)' : 'Embedded directly in MCP config (MCP files gitignored)'}`,
      ...sourcesLines,
      '',
      '## Quick Start',
      '',
      ...nextSteps.map((step, index) => `${index + 1}. ${step}`),
      '',
    ].join('\n'),
    language: 'markdown',
  });

  return { files, nextSteps };
}
