import type { McpDefinition, ProjectConfig, SafetyProfile } from '../../catalog';

function escapeTomlString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

const POLICY_BY_PROFILE: Record<SafetyProfile, { approval: string; sandbox: string }> = {
  strict: { approval: 'untrusted', sandbox: 'read-only' },
  balanced: { approval: 'on-request', sandbox: 'workspace-write' },
  autonomous: { approval: 'never', sandbox: 'workspace-write' },
};

export function buildCodexToml(
  mcps: McpDefinition[],
  config: ProjectConfig,
): { content: string; embeddedSecret: boolean } {
  const { approval, sandbox } = POLICY_BY_PROFILE[config.safety];
  const lines: string[] = [
    '# Project configuration for OpenAI Codex CLI',
    `approval_policy = "${approval}"`,
    `sandbox_mode = "${sandbox}"`,
  ];

  let embeddedSecret = false;

  for (const mcp of mcps) {
    lines.push('', `[mcp_servers.${mcp.id}]`);
    if (mcp.http && !mcp.stdio) {
      lines.push(`url = "${escapeTomlString(mcp.http.url)}"`);
      if (mcp.http.bearerEnvVar) {
        lines.push(`bearer_token_env_var = "${mcp.http.bearerEnvVar}"`);
      }
      continue;
    }

    if (!mcp.stdio) continue;

    const args = [...mcp.stdio.args];
    const envName = mcp.stdio.apiKeyEnvVar;
    const rawSecret = envName ? (config.mcpSecrets[envName] ?? '').trim() : '';
    const isRequired = envName
      ? mcp.envVars.some((v) => v.name === envName && v.required)
      : false;

    if (envName && mcp.stdio.apiKeyArgFlag && config.secretMode === 'embed' && rawSecret) {
      args.push(mcp.stdio.apiKeyArgFlag, rawSecret);
      embeddedSecret = true;
    }

    lines.push(`command = "${escapeTomlString(mcp.stdio.command)}"`);
    lines.push(`args = [${args.map((a) => `"${escapeTomlString(a)}"`).join(', ')}]`);

    if (envName && (isRequired || rawSecret)) {
      if (config.secretMode === 'embed' && rawSecret && !mcp.stdio.apiKeyArgFlag) {
        lines.push('', `[mcp_servers.${mcp.id}.env]`);
        lines.push(`${envName} = "${escapeTomlString(rawSecret)}"`);
        embeddedSecret = true;
      } else if (config.secretMode === 'env') {
        lines.push(`env_vars = ["${envName}"]`);
      }
    }
  }

  return { content: `${lines.join('\n')}\n`, embeddedSecret };
}
