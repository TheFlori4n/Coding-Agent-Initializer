import JSZip from 'jszip';
import type { GeneratedFile } from '../catalog';

function buildZipInstance(files: GeneratedFile[]): JSZip {
  const zip = new JSZip();
  for (const file of files) {
    const isExecutableShell = file.path.endsWith('.sh');
    zip.file(file.path, file.content, isExecutableShell ? { unixPermissions: '755' } : undefined);
  }
  return zip;
}

export async function createProjectZipBuffer(files: GeneratedFile[]): Promise<Uint8Array> {
  return buildZipInstance(files).generateAsync({ type: 'uint8array' });
}

export async function createProjectZipBlob(files: GeneratedFile[]): Promise<Blob> {
  return buildZipInstance(files).generateAsync({ type: 'blob' });
}

export function sanitizeArchiveName(projectName: string): string {
  const slug = projectName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${slug || 'coding-agent-starter'}.zip`;
}

export async function downloadProjectZip(
  projectName: string,
  files: GeneratedFile[],
): Promise<void> {
  const blob = await createProjectZipBlob(files);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = sanitizeArchiveName(projectName);
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
