import { SKILL_MAP, STACK_MAP } from '../../catalog';
import type { GeneratedFile, ProjectConfig, SafetyProfile, SkillDefinition } from '../../catalog';

function renderSkillMarkdown(skill: SkillDefinition): string {
  return [
    '---',
    `name: ${skill.id}`,
    `description: ${skill.description}`,
    '---',
    '',
    skill.body,
    '',
  ].join('\n');
}

function buildClaudeSettings(config: ProjectConfig): string {
  const stack = STACK_MAP[config.stack];
  const deny = [
    'Bash(rm -rf *)',
    'Bash(git reset --hard*)',
    'Bash(git push --force*)',
    'Read(.env)',
  ];

  const allowByProfile: Record<SafetyProfile, string[]> = {
    strict: [],
    balanced: [
      `Bash(${stack.commands.test})`,
      `Bash(${stack.commands.lint})`,
      `Bash(${stack.commands.typecheck})`,
    ].filter((cmd) => !cmd.includes('# add ')),
    autonomous: [
      'Read',
      'Edit',
      'Write',
      `Bash(${stack.commands.test})`,
      `Bash(${stack.commands.lint})`,
      `Bash(${stack.commands.typecheck})`,
      `Bash(${stack.commands.build})`,
    ].filter((cmd) => !cmd.includes('# add ')),
  };

  const settings = {
    $schema: 'https://json.schemastore.org/claude-code-settings.json',
    permissions: {
      allow: allowByProfile[config.safety],
      deny,
    },
  };

  return `${JSON.stringify(settings, null, 2)}\n`;
}

export function buildAgentConfigFiles(config: ProjectConfig): GeneratedFile[] {
  const files: GeneratedFile[] = [];
  const hasClaude = config.agents.includes('claude-code');
  const hasSharedSkillsAgent =
    config.agents.includes('codex') || config.agents.includes('agy');

  if (hasClaude) {
    files.push({
      path: '.claude/settings.json',
      content: buildClaudeSettings(config),
      language: 'json',
    });
  }

  const selectedSkills = config.skills
    .map((id) => SKILL_MAP[id])
    .filter((skill): skill is SkillDefinition => Boolean(skill));

  for (const skill of selectedSkills) {
    const content = renderSkillMarkdown(skill);
    if (hasSharedSkillsAgent) {
      files.push({
        path: `.agents/skills/${skill.id}/SKILL.md`,
        content,
        language: 'markdown',
      });
    }
    if (hasClaude) {
      files.push({
        path: `.claude/skills/${skill.id}/SKILL.md`,
        content,
        language: 'markdown',
      });
    }
  }

  return files;
}
