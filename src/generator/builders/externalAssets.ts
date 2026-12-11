import type { GeneratedFile, ProjectConfig, ResolvedExternalFile } from '../../catalog';

function detectLanguage(path: string): GeneratedFile['language'] {
  if (path.endsWith('.md')) return 'markdown';
  if (path.endsWith('.json')) return 'json';
  if (path.endsWith('.toml')) return 'toml';
  if (path.endsWith('.sh')) return 'shell';
  if (path.endsWith('.ps1')) return 'powershell';
  return 'text';
}

export function buildExternalAssetFiles(
  config: ProjectConfig,
  externalFiles: ResolvedExternalFile[],
): GeneratedFile[] {
  const files: GeneratedFile[] = [];
  const hasClaude = config.agents.includes('claude-code');
  const hasSharedAgent = config.agents.includes('codex') || config.agents.includes('agy');

  for (const item of externalFiles) {
    const language = detectLanguage(item.relativePath);

    if (item.source === 'ecc-rule') {
      if (hasClaude) {
        files.push({
          path: `.claude/rules/ecc/${item.groupId}/${item.relativePath}`,
          content: item.content,
          language,
        });
      }
      if (hasSharedAgent) {
        const flattened = item.relativePath.replace(/\//g, '-');
        files.push({
          path: `.agents/rules/ecc-${item.groupId}-${flattened}`,
          content: item.content,
          language,
        });
      }
      continue;
    }

    if (item.source === 'mattpocock-skill' && config.mattPocockInstallMode === 'bundle') {
      if (hasSharedAgent) {
        files.push({
          path: `.agents/skills/${item.groupId}/${item.relativePath}`,
          content: item.content,
          language,
        });
      }
      if (hasClaude) {
        files.push({
          path: `.claude/skills/${item.groupId}/${item.relativePath}`,
          content: item.content,
          language,
        });
      }
    }
  }

  return files;
}
