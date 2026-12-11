import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_ROOT = path.join(ROOT, 'public', 'external');

const ECC_REPO = 'https://github.com/affaan-m/everything-claude-code.git';
const MP_REPO = 'https://github.com/mattpocock/skills.git';

function cloneShallow(repoUrl, targetDir) {
  execFileSync('git', ['clone', '--depth', '1', '--quiet', repoUrl, targetDir], {
    stdio: 'inherit',
  });
  return execFileSync('git', ['-C', targetDir, 'rev-parse', '--short', 'HEAD'], {
    encoding: 'utf8',
  }).trim();
}

function walkFiles(dir, baseDir = dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.git')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, baseDir));
    } else if (entry.isFile()) {
      results.push(path.relative(baseDir, full).replace(/\\/g, '/'));
    }
  }
  return results.sort();
}

function copyFileEnsured(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  const meta = {};
  const lines = match[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (!m) continue;
    const key = m[1];
    let val = m[2].trim();
    if (val === '>' || val === '|-' || val === '|') {
      const parts = [];
      while (i + 1 < lines.length && /^\s+/.test(lines[i + 1])) {
        i++;
        parts.push(lines[i].trim());
      }
      val = parts.join(' ');
    }
    meta[key] = val.replace(/^["']|["']$/g, '').replace(/\\"/g, '"');
  }
  return meta;
}

const LANGUAGE_LABELS = {
  common: 'Common (Universal)', typescript: 'TypeScript', javascript: 'JavaScript',
  python: 'Python', golang: 'Go', go: 'Go', java: 'Java', kotlin: 'Kotlin',
  rust: 'Rust', cpp: 'C++', csharp: 'C#', php: 'PHP', swift: 'Swift', web: 'Web / Frontend',
};

function formatLanguageLabel(id) {
  return LANGUAGE_LABELS[id] ?? id.charAt(0).toUpperCase() + id.slice(1);
}

function syncEccRules(tmpBase) {
  const repoDir = path.join(tmpBase, 'ecc');
  const commit = cloneShallow(ECC_REPO, repoDir);
  const rulesRoot = path.join(repoDir, 'rules');
  const outDir = path.join(OUT_ROOT, 'ecc-rules');
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const languages = [];
  if (fs.existsSync(rulesRoot)) {
    const dirs = fs
      .readdirSync(rulesRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort((a, b) => (a === 'common' ? -1 : b === 'common' ? 1 : a.localeCompare(b)));

    for (const lang of dirs) {
      const langSrc = path.join(rulesRoot, lang);
      const mdFiles = walkFiles(langSrc).filter((f) => f.endsWith('.md'));
      if (mdFiles.length === 0) continue;

      const files = [];
      for (const rel of mdFiles) {
        copyFileEnsured(path.join(langSrc, rel), path.join(outDir, lang, rel));
        files.push({
          relativePath: rel,
          assetPath: `external/ecc-rules/${lang}/${rel}`,
        });
      }

      languages.push({
        id: lang,
        name: formatLanguageLabel(lang),
        fileCount: files.length,
        files,
      });
    }
  }

  const manifest = {
    sourceRepo: 'affaan-m/everything-claude-code',
    repoUrl: 'https://github.com/affaan-m/everything-claude-code',
    commit,
    syncedAt: new Date().toISOString(),
    languages,
  };
  fs.writeFileSync(path.join(outDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`[sync] ECC rules: ${languages.length} language packs (commit ${commit})`);
}

function findSkillDirs(repoDir) {
  const skillDirs = [];
  const allFiles = walkFiles(repoDir);
  for (const rel of allFiles) {
    if (rel === 'SKILL.md' || rel.endsWith('/SKILL.md')) {
      const dir = path.posix.dirname(rel);
      if (dir !== '.' && !dir.startsWith('.')) {
        skillDirs.push(dir);
      }
    }
  }
  return Array.from(new Set(skillDirs)).sort();
}

function syncMattPocockSkills(tmpBase) {
  const repoDir = path.join(tmpBase, 'mattpocock-skills');
  const commit = cloneShallow(MP_REPO, repoDir);
  const outDir = path.join(OUT_ROOT, 'mattpocock-skills');
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const skillDirs = findSkillDirs(repoDir);
  const skills = [];

  for (const relDir of skillDirs) {
    const id = path.posix.basename(relDir);
    const srcDir = path.join(repoDir, relDir);
    const skillMdPath = path.join(srcDir, 'SKILL.md');
    const meta = parseFrontmatter(fs.readFileSync(skillMdPath, 'utf8'));
    const subFiles = walkFiles(srcDir);

    const files = [];
    for (const rel of subFiles) {
      copyFileEnsured(path.join(srcDir, rel), path.join(outDir, id, rel));
      files.push({
        relativePath: rel,
        assetPath: `external/mattpocock-skills/${id}/${rel}`,
      });
    }

    skills.push({
      id,
      name: meta.name || id,
      description: meta.description || `Skill from mattpocock/skills (${id})`,
      fileCount: files.length,
      files,
    });
  }

  const manifest = {
    sourceRepo: 'mattpocock/skills',
    repoUrl: 'https://github.com/mattpocock/skills',
    commit,
    syncedAt: new Date().toISOString(),
    skills,
  };
  fs.writeFileSync(path.join(outDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`[sync] mattpocock/skills: ${skills.length} skills (commit ${commit})`);
}

function main() {
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'cai-sync-'));
  try {
    syncEccRules(tmpBase);
    syncMattPocockSkills(tmpBase);
  } finally {
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }
}

main();
