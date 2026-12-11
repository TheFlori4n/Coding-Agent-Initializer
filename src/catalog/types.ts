export type AgentId = 'claude-code' | 'codex' | 'agy';

export type StackId = 'typescript-node' | 'python-fastapi' | 'java-spring' | 'generic';

export type SafetyProfile = 'strict' | 'balanced' | 'autonomous';

export type McpInstallType = 'remote' | 'local-stdio' | 'local-setup';

export type SecretStorageMode = 'env' | 'embed';

export type ExternalSkillInstallMode = 'bundle' | 'cli';

export type Prerequisite = 'node' | 'git' | 'python';

export interface ExternalFileRef {
  relativePath: string;
  assetPath: string;
}

export interface EccRuleLanguagePack {
  id: string;
  name: string;
  fileCount: number;
  files: ExternalFileRef[];
}

export interface EccRulesManifest {
  sourceRepo: string;
  repoUrl: string;
  commit: string;
  syncedAt: string;
  languages: EccRuleLanguagePack[];
}

export interface ExternalSkillItem {
  id: string;
  name: string;
  description: string;
  fileCount: number;
  files: ExternalFileRef[];
}

export interface ExternalSkillsManifest {
  sourceRepo: string;
  repoUrl: string;
  commit: string;
  syncedAt: string;
  skills: ExternalSkillItem[];
}

export interface ResolvedExternalFile {
  source: 'ecc-rule' | 'mattpocock-skill';
  groupId: string;
  relativePath: string;
  content: string;
}

export interface AgentDefinition {
  id: AgentId;
  name: string;
  tagline: string;
  instructionFile: string;
  skillsDir: string;
  mcpConfigPath: string;
  gitNexusClientFlag?: string;
}

export interface StackCommands {
  install: string;
  dev: string;
  test: string;
  lint: string;
  typecheck: string;
  build: string;
}

export interface StackDefinition {
  id: StackId;
  name: string;
  language: string;
  packageManager: string;
  commands: StackCommands;
  conventions: string[];
}

export interface SkillDefinition {
  id: string;
  name: string;
  category: 'quality' | 'testing' | 'workflow' | 'debugging';
  description: string;
  body: string;
}

export interface McpEnvVar {
  name: string;
  label: string;
  required: boolean;
  secret: boolean;
  placeholder: string;
  helpUrl?: string;
}

export interface McpStdioSpec {
  command: string;
  args: string[];
  apiKeyArgFlag?: string;
  apiKeyEnvVar?: string;
}

export interface McpHttpSpec {
  url: string;
  bearerEnvVar?: string;
}

export interface McpDefinition {
  id: string;
  name: string;
  category: 'docs' | 'codebase' | 'vcs' | 'browser';
  description: string;
  installType: McpInstallType;
  prerequisites: Prerequisite[];
  envVars: McpEnvVar[];
  gitignoreEntries: string[];
  stdio?: McpStdioSpec;
  http?: McpHttpSpec;
  postInstallDescription?: string;
  buildPostInstallCommands?: (agents: AgentId[]) => string[];
}

export interface ProjectConfig {
  projectName: string;
  description: string;
  agents: AgentId[];
  stack: StackId;
  safety: SafetyProfile;
  verifyCommand: string;
  skills: string[];
  eccRuleLanguages: string[];
  mattPocockSkills: string[];
  mattPocockInstallMode: ExternalSkillInstallMode;
  mcps: string[];
  mcpSecrets: Record<string, string>;
  secretMode: SecretStorageMode;
}

export interface GeneratedFile {
  path: string;
  content: string;
  language: 'markdown' | 'json' | 'toml' | 'shell' | 'powershell' | 'dotenv' | 'text';
  containsSecret?: boolean;
}

export interface GenerationResult {
  files: GeneratedFile[];
  warnings: string[];
  nextSteps: string[];
}
