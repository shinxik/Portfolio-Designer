import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import fse from 'fs-extra';

export function makeHash(content) {
  return crypto.createHash('sha256').update(content).digest('hex').slice(0, 8);
}

export async function hashedName(destDir, originalName, content) {
  const ext = path.extname(originalName);
  const base = path.basename(originalName, ext);
  const hash = makeHash(content);
  const newName = `${base}.${hash}${ext}`;
  await fs.writeFile(path.join(destDir, newName), content);
  return newName;
}

export async function rewriteHtml(html, maps) {
  let result = html;

  for (const [oldRel, newRel] of maps.entries()) {
    const oldName = oldRel.replaceAll('\\', '/');
    const newName = newRel.replaceAll('\\', '/');

    result = result
      .replaceAll(`"${oldName}"`, `"${newName}"`)
      .replaceAll(`'${oldName}'`, `'${newName}'`)
      .replaceAll(`url(${oldName})`, `url(${newName})`)
      .replaceAll(`url("${oldName}")`, `url("${newName}")`)
      .replaceAll(`url('${oldName}')`, `url('${newName}')`);
  }

  return result;
}

export async function copyStatic(srcDir, destDir) {
  await fse.ensureDir(destDir);
  await fse.copy(srcDir, destDir, { overwrite: true });
}