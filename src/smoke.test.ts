import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';

describe('project setup smoke test', () => {
  it('can create and read back a ZIP archive with JSZip', async () => {
    const zip = new JSZip();
    zip.file('AGENTS.md', '# Project Instructions\n');

    const buffer = await zip.generateAsync({ type: 'uint8array' });
    const loaded = await JSZip.loadAsync(buffer);
    const content = await loaded.file('AGENTS.md')?.async('string');

    expect(content).toBe('# Project Instructions\n');
  });
});
