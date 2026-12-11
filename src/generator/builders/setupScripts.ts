import type { Prerequisite } from '../../catalog';

export interface PostInstallStep {
  name: string;
  commands: string[];
}

export function buildPowerShellScript(
  prereqs: Prerequisite[],
  postInstallSteps: PostInstallStep[],
  envVarNames: string[],
): string {
  const lines = [
    '$ErrorActionPreference = "Stop"',
    'Write-Host "==> Coding Agent Local Setup" -ForegroundColor Cyan',
    '',
  ];

  if (prereqs.includes('node')) {
    lines.push(
      'if (-not (Get-Command npx -ErrorAction SilentlyContinue)) {',
      '  throw "Node.js (npx) is required. Install from https://nodejs.org/"',
      '}',
    );
  }
  if (prereqs.includes('git')) {
    lines.push(
      'if (-not (Get-Command git -ErrorAction SilentlyContinue)) {',
      '  throw "Git is required on PATH."',
      '}',
    );
  }

  for (const step of postInstallSteps) {
    lines.push('', `Write-Host "==> Setting up ${step.name}..." -ForegroundColor Green`);
    lines.push(...step.commands);
  }

  if (envVarNames.length > 0) {
    const joined = envVarNames.join(', ');
    lines.push(
      '',
      'if (Test-Path ".env") {',
      `  Write-Host "Detected .env file. Ensure your shell exports: ${joined}" -ForegroundColor Yellow`,
      '} else {',
      `  Write-Host "Tip: Copy .env.example to .env and fill in: ${joined}" -ForegroundColor Yellow`,
      '}',
    );
  }

  lines.push('', 'Write-Host "Done! Your coding agents are ready." -ForegroundColor Cyan', '');
  return lines.join('\n');
}

export function buildBashScript(
  prereqs: Prerequisite[],
  postInstallSteps: PostInstallStep[],
  envVarNames: string[],
): string {
  const lines = [
    '#!/usr/bin/env bash',
    'set -euo pipefail',
    '',
    'echo "==> Coding Agent Local Setup"',
    '',
  ];

  if (prereqs.includes('node')) {
    lines.push(
      'command -v npx >/dev/null 2>&1 || { echo "Error: Node.js (npx) is required." >&2; exit 1; }',
    );
  }
  if (prereqs.includes('git')) {
    lines.push(
      'command -v git >/dev/null 2>&1 || { echo "Error: git is required." >&2; exit 1; }',
    );
  }

  for (const step of postInstallSteps) {
    lines.push('', `echo "==> Setting up ${step.name}..."`);
    lines.push(...step.commands);
  }

  if (envVarNames.length > 0) {
    const joined = envVarNames.join(', ');
    lines.push(
      '',
      'if [ -f ".env" ]; then',
      `  echo "Detected .env. Export these variables before launching your agent: ${joined}"`,
      'else',
      `  echo "Tip: Copy .env.example to .env and fill in: ${joined}"`,
      'fi',
    );
  }

  lines.push('', 'echo "Done! Your coding agents are ready."', '');
  return lines.join('\n');
}
