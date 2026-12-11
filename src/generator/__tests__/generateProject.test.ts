import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../../catalog';
import type { ProjectConfig } from '../../catalog';
import {
  createProjectZipBuffer,
  decodeConfigFromSearchParams,
  encodeConfigToSearchParams,
  generateProject,
} from '../index';

function findFile(files: { path: string; content: string }[], path: string) {
  return files.find((f) => f.path === path);
}

describe('generateProject', () => {
  it('generates multi-agent files for Claude Code, Codex, and Antigravity without duplicates', () => {
    const result = generateProject(DEFAULT_CONFIG);
    const paths = result.files.map((f) => f.path);

    expect(new Set(paths).size).toBe(paths.length);
    expect(paths).toContain('AGENTS.md');
    expect(paths).toContain('CLAUDE.md');
    expect(paths).toContain('.claude/settings.json');
    expect(paths).toContain('.claude/skills/code-review/SKILL.md');
    expect(paths).toContain('.agents/skills/code-review/SKILL.md');
    expect(paths).toContain('.mcp.json');
    expect(paths).toContain('.codex/config.toml');
    expect(paths).toContain('.agents/plugins/project-mcp/plugin.json');
    expect(paths).toContain('.agents/plugins/project-mcp/mcp_config.json');

    const claudeMd = findFile(result.files, 'CLAUDE.md')!;
    expect(claudeMd.content).toContain('@AGENTS.md');

    const agentsMd = findFile(result.files, 'AGENTS.md')!;
    expect(agentsMd.content.split('\n').length).toBeLessThan(150);
  });

  it('produces strictly valid JSON for every generated .json file', () => {
    const result = generateProject(DEFAULT_CONFIG);
    const jsonFiles = result.files.filter((f) => f.path.endsWith('.json'));

    expect(jsonFiles.length).toBeGreaterThanOrEqual(4);
    for (const file of jsonFiles) {
      expect(() => JSON.parse(file.content)).not.toThrow();
    }
  });

  it('generates GitNexus local bootstrap scripts and gitignores .gitnexus/', () => {
    const result = generateProject(DEFAULT_CONFIG);

    const gitignore = findFile(result.files, '.gitignore')!;
    expect(gitignore.content).toContain('.gitnexus/');

    const ps1 = findFile(result.files, 'scripts/setup-agents.ps1')!;
    const sh = findFile(result.files, 'scripts/setup-agents.sh')!;
    expect(ps1.content).toContain('npx gitnexus analyze');
    expect(ps1.content).toContain('npx gitnexus setup -c claude-code,codex');
    expect(sh.content).toContain('npx gitnexus analyze');
    expect(sh.content).toContain('npx gitnexus setup -c claude-code,codex');
  });

  it('keeps API keys out of MCP configs in env mode and writes them to gitignored .env', () => {
    const config: ProjectConfig = {
      ...DEFAULT_CONFIG,
      mcps: ['context7', 'github'],
      secretMode: 'env',
      mcpSecrets: {
        CONTEXT7_API_KEY: 'ctx7-secret-123',
        GITHUB_PERSONAL_ACCESS_TOKEN: 'ghp_secret_456',
      },
    };

    const result = generateProject(config);
    const mcpJson = findFile(result.files, '.mcp.json')!;
    const dotEnv = findFile(result.files, '.env')!;
    const dotEnvExample = findFile(result.files, '.env.example')!;
    const gitignore = findFile(result.files, '.gitignore')!;

    expect(mcpJson.content).toContain('${CONTEXT7_API_KEY}');
    expect(mcpJson.content).toContain('${GITHUB_PERSONAL_ACCESS_TOKEN}');
    expect(mcpJson.content).not.toContain('ctx7-secret-123');
    expect(mcpJson.content).not.toContain('ghp_secret_456');

    expect(dotEnv.content).toContain('CONTEXT7_API_KEY=ctx7-secret-123');
    expect(dotEnv.content).toContain('GITHUB_PERSONAL_ACCESS_TOKEN=ghp_secret_456');
    expect(dotEnvExample.content).not.toContain('ctx7-secret-123');
    expect(gitignore.content).toContain('.env');
    expect(result.warnings).toHaveLength(0);
  });

  it('embeds API keys directly in embed mode and auto-gitignores secret-bearing MCP files', () => {
    const config: ProjectConfig = {
      ...DEFAULT_CONFIG,
      mcps: ['context7'],
      secretMode: 'embed',
      mcpSecrets: {
        CONTEXT7_API_KEY: 'ctx7-live-key-999',
      },
    };

    const result = generateProject(config);
    const mcpJson = findFile(result.files, '.mcp.json')!;
    const codexToml = findFile(result.files, '.codex/config.toml')!;
    const agyMcp = findFile(result.files, '.agents/plugins/project-mcp/mcp_config.json')!;
    const gitignore = findFile(result.files, '.gitignore')!;

    expect(mcpJson.content).toContain('ctx7-live-key-999');
    expect(codexToml.content).toContain('ctx7-live-key-999');
    expect(agyMcp.content).toContain('ctx7-live-key-999');
    expect(findFile(result.files, '.env')).toBeUndefined();

    expect(gitignore.content).toContain('.mcp.json');
    expect(gitignore.content).toContain('.codex/config.toml');
    expect(gitignore.content).toContain('.agents/plugins/project-mcp/mcp_config.json');
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it('supports Claude Code standalone without generating Codex or Antigravity files', () => {
    const config: ProjectConfig = {
      ...DEFAULT_CONFIG,
      agents: ['claude-code'],
      mcps: ['playwright'],
    };

    const result = generateProject(config);
    const paths = result.files.map((f) => f.path);

    expect(paths).toContain('CLAUDE.md');
    expect(paths).not.toContain('AGENTS.md');
    expect(paths).not.toContain('.codex/config.toml');
    expect(paths).not.toContain('.agents/plugins/project-mcp/mcp_config.json');
    expect(findFile(result.files, 'CLAUDE.md')!.content).toContain('## Commands');
  });
});

describe('urlState', () => {
  it('round-trips selections while strictly stripping API keys from Share URLs', () => {
    const config: ProjectConfig = {
      ...DEFAULT_CONFIG,
      projectName: 'acme-api',
      stack: 'python-fastapi',
      safety: 'strict',
      skills: ['tdd-workflow'],
      mcps: ['context7', 'gitnexus'],
      secretMode: 'embed',
      mcpSecrets: {
        CONTEXT7_API_KEY: 'super-secret-do-not-share',
      },
    };

    const query = encodeConfigToSearchParams(config);
    expect(query).not.toContain('super-secret-do-not-share');

    const decoded = decodeConfigFromSearchParams(query);
    expect(decoded.projectName).toBe('acme-api');
    expect(decoded.stack).toBe('python-fastapi');
    expect(decoded.safety).toBe('strict');
    expect(decoded.skills).toEqual(['tdd-workflow']);
    expect(decoded.mcps).toEqual(['context7', 'gitnexus']);
    expect(decoded.secretMode).toBe('embed');
    expect(decoded.mcpSecrets).toEqual({});
  });
});

describe('createProjectZipBuffer', () => {
  it('packages all generated files into a valid ZIP archive', async () => {
    const { files } = generateProject(DEFAULT_CONFIG);
    const buffer = await createProjectZipBuffer(files);
    const loaded = await JSZip.loadAsync(buffer);

    for (const file of files) {
      const entry = loaded.file(file.path);
      expect(entry).not.toBeNull();
      const text = await entry!.async('string');
      expect(text).toBe(file.content);
    }
  });
});
