import { MCP_MAP, SKILL_MAP, STACK_MAP } from '../../catalog';
import type { GeneratedFile, ProjectConfig, SafetyProfile } from '../../catalog';

const SAFETY_RULES: Record<SafetyProfile, string[]> = {
  strict: [
    'Ask for confirmation before running shell commands that modify files, install packages, or access the network.',
    'Never run destructive git commands (`git reset --hard`, `git clean -fd`, `git push --force`).',
  ],
  balanced: [
    'You may edit workspace files and run read-only or test/lint commands freely; confirm before destructive operations or external network writes.',
    'Never commit secrets, `.env` files, or run `rm -rf` / `git reset --hard` without explicit approval.',
  ],
  autonomous: [
    'Execute workspace edits, tests, and linters end-to-end inside the repo sandbox.',
    'Still confirm before force-pushing, deleting branches, or modifying production infrastructure.',
  ],
};

function renderCoreInstructions(config: ProjectConfig): string {
  const stack = STACK_MAP[config.stack];
  const verifyCmd = config.verifyCommand.trim() || stack.commands.test;
  const skillNames = config.skills
    .map((id) => SKILL_MAP[id]?.name)
    .filter((name): name is string => Boolean(name));
  const mcpNames = config.mcps
    .map((id) => MCP_MAP[id]?.name)
    .filter((name): name is string => Boolean(name));

  const lines: string[] = [
    `# ${config.projectName || 'Project'} — Agent Instructions`,
    '',
    config.description.trim() || 'Repository configured for AI coding agents.',
    '',
    '## Commands',
    '',
    `- **Install**: \`${stack.commands.install}\``,
    `- **Dev**: \`${stack.commands.dev}\``,
    `- **Test**: \`${stack.commands.test}\``,
    `- **Lint**: \`${stack.commands.lint}\``,
    `- **Typecheck**: \`${stack.commands.typecheck}\``,
    `- **Verify before finishing**: \`${verifyCmd}\``,
    '',
    '## Engineering Rules',
    '',
    '- Keep changes minimal, scoped strictly to the request, and consistent with existing style.',
    '- Do not refactor unrelated code or add unrequested dependencies.',
    '- Reproduce bugs with a failing test before fixing; run the verify command after edits.',
    ...stack.conventions.map((rule) => `- ${rule}`),
    '',
    `## Safety Guardrails (${config.safety})`,
    '',
    ...SAFETY_RULES[config.safety].map((rule) => `- ${rule}`),
  ];

  const allSkills = [...skillNames, ...config.mattPocockSkills];

  if (
    allSkills.length > 0 ||
    mcpNames.length > 0 ||
    config.eccRuleLanguages.length > 0
  ) {
    lines.push('', '## Installed Capabilities', '');
    if (config.eccRuleLanguages.length > 0) {
      lines.push(
        `- **ECC Rules**: ${config.eccRuleLanguages.join(', ')} (see \`.claude/rules/ecc/\` / \`.agents/rules/\`)`,
      );
    }
    if (allSkills.length > 0) {
      lines.push(`- **Skills**: ${allSkills.join(', ')}`);
    }
    if (mcpNames.length > 0) {
      lines.push(`- **MCP Servers**: ${mcpNames.join(', ')}`);
    }
  }

  return `${lines.join('\n')}\n`;
}

export function buildInstructionFiles(config: ProjectConfig): GeneratedFile[] {
  const hasClaude = config.agents.includes('claude-code');
  const hasOpenStandard =
    config.agents.includes('codex') || config.agents.includes('agy');

  const files: GeneratedFile[] = [];
  const coreBody = renderCoreInstructions(config);

  if (hasOpenStandard || !hasClaude) {
    files.push({
      path: 'AGENTS.md',
      content: coreBody,
      language: 'markdown',
    });
  }

  if (hasClaude) {
    const claudeContent = hasOpenStandard
      ? [
          '# CLAUDE.md',
          '',
          'See @AGENTS.md for shared project rules, commands, and safety guardrails.',
          '',
          '## Claude Code Notes',
          '',
          '- Project permissions are configured in `.claude/settings.json`.',
          '- Keep personal overrides in `.claude/settings.local.json` (gitignored).',
          '- Project MCP servers are defined in `.mcp.json`.',
          '',
        ].join('\n')
      : coreBody;

    files.push({
      path: 'CLAUDE.md',
      content: claudeContent,
      language: 'markdown',
    });
  }

  return files;
}
