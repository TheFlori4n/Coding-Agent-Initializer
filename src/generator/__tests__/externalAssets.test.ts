import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../../catalog';
import type { ProjectConfig, ResolvedExternalFile } from '../../catalog';
import {
  decodeConfigFromSearchParams,
  encodeConfigToSearchParams,
  generateProject,
} from '../index';

function findFile(files: { path: string; content: string }[], path: string) {
  return files.find((f) => f.path === path);
}

describe('ECC language rules & mattpocock/skills integration', () => {
  it('bundles only the resolved ECC language rules and Matt Pocock skills into agent paths', () => {
    const config: ProjectConfig = {
      ...DEFAULT_CONFIG,
      eccRuleLanguages: ['common', 'typescript'],
      mattPocockSkills: ['tdd'],
      mattPocockInstallMode: 'bundle',
    };

    const externalFiles: ResolvedExternalFile[] = [
      {
        source: 'ecc-rule',
        groupId: 'typescript',
        relativePath: 'coding-style.md',
        content: '# TS Rules\n',
      },
      {
        source: 'mattpocock-skill',
        groupId: 'tdd',
        relativePath: 'SKILL.md',
        content: '---\nname: tdd\n---\n# TDD\n',
      },
      {
        source: 'mattpocock-skill',
        groupId: 'tdd',
        relativePath: 'references/checklist.md',
        content: '# Checklist\n',
      },
    ];

    const result = generateProject(config, externalFiles);
    const paths = result.files.map((f) => f.path);

    expect(paths).toContain('.claude/rules/ecc/typescript/coding-style.md');
    expect(paths).toContain('.agents/rules/ecc-typescript-coding-style.md');
    expect(paths).toContain('.claude/skills/tdd/SKILL.md');
    expect(paths).toContain('.claude/skills/tdd/references/checklist.md');
    expect(paths).toContain('.agents/skills/tdd/SKILL.md');
    expect(paths).toContain('.agents/skills/tdd/references/checklist.md');

    const agentsMd = findFile(result.files, 'AGENTS.md')!;
    expect(agentsMd.content).toContain('ECC Rules');
    expect(agentsMd.content).toContain('typescript');

    const setupDoc = findFile(result.files, 'AGENT_SETUP.md')!;
    expect(setupDoc.content).toContain('affaan-m/everything-claude-code');
    expect(setupDoc.content).toContain('mattpocock/skills');
  });

  it('generates targeted npx skills add commands in cli mode without bundling skill files', () => {
    const config: ProjectConfig = {
      ...DEFAULT_CONFIG,
      agents: ['claude-code', 'codex'],
      mcps: [],
      mattPocockSkills: ['tdd', 'grilling'],
      mattPocockInstallMode: 'cli',
    };

    const ignoredBundled: ResolvedExternalFile[] = [
      {
        source: 'mattpocock-skill',
        groupId: 'tdd',
        relativePath: 'SKILL.md',
        content: '# Should not be bundled in CLI mode\n',
      },
    ];

    const result = generateProject(config, ignoredBundled);
    const paths = result.files.map((f) => f.path);

    expect(paths).not.toContain('.claude/skills/tdd/SKILL.md');
    expect(paths).not.toContain('.agents/skills/tdd/SKILL.md');

    const ps1 = findFile(result.files, 'scripts/setup-agents.ps1')!;
    const sh = findFile(result.files, 'scripts/setup-agents.sh')!;
    expect(ps1.content).toContain(
      'npx --yes skills add mattpocock/skills --skill tdd --skill grilling --agent claude-code',
    );
    expect(ps1.content).toContain(
      'npx --yes skills add mattpocock/skills --skill tdd --skill grilling --agent codex',
    );
    expect(sh.content).toContain(
      'npx --yes skills add mattpocock/skills --skill tdd --skill grilling --agent claude-code',
    );
  });

  it('preserves ECC rule languages and Matt Pocock skills in Share URLs', () => {
    const config: ProjectConfig = {
      ...DEFAULT_CONFIG,
      eccRuleLanguages: ['common', 'golang'],
      mattPocockSkills: ['tdd', 'domain-modeling'],
      mattPocockInstallMode: 'cli',
      mcpSecrets: { CONTEXT7_API_KEY: 'never-leak-this' },
    };

    const query = encodeConfigToSearchParams(config);
    expect(query).not.toContain('never-leak-this');

    const decoded = decodeConfigFromSearchParams(query);
    expect(decoded.eccRuleLanguages).toEqual(['common', 'golang']);
    expect(decoded.mattPocockSkills).toEqual(['tdd', 'domain-modeling']);
    expect(decoded.mattPocockInstallMode).toBe('cli');
    expect(decoded.mcpSecrets).toEqual({});
  });
});
