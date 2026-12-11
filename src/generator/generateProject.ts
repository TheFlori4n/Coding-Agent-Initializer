import type {
  GeneratedFile,
  GenerationResult,
  ProjectConfig,
  ResolvedExternalFile,
} from '../catalog';
import { buildAgentConfigFiles } from './builders/agentConfigs';
import { buildBootstrapFiles } from './builders/bootstrap';
import { buildExternalAssetFiles } from './builders/externalAssets';
import { buildInstructionFiles } from './builders/instructions';
import { buildMcpConfigFiles } from './builders/mcpConfigs';

export function generateProject(
  config: ProjectConfig,
  externalFiles: ResolvedExternalFile[] = [],
): GenerationResult {
  const instructionFiles = buildInstructionFiles(config);
  const agentFiles = buildAgentConfigFiles(config);
  const externalAssetFiles = buildExternalAssetFiles(config, externalFiles);
  const mcpOutput = buildMcpConfigFiles(config);
  const bootstrapOutput = buildBootstrapFiles(config, mcpOutput.secretBearingFiles);

  const byPath = new Map<string, GeneratedFile>();
  for (const file of [
    ...instructionFiles,
    ...agentFiles,
    ...externalAssetFiles,
    ...mcpOutput.files,
    ...bootstrapOutput.files,
  ]) {
    byPath.set(file.path, file);
  }

  const files = Array.from(byPath.values()).sort((a, b) =>
    a.path.localeCompare(b.path),
  );

  return {
    files,
    warnings: mcpOutput.warnings,
    nextSteps: bootstrapOutput.nextSteps,
  };
}
