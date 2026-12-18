import fs from 'node:fs/promises';
import path from 'node:path';
import fse from 'fs-extra';

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full)));
    } else {
      files.push(full);
    }
  }
  return files;
}

async function sizeOf(file) {
  try {
    const stat = await fs.stat(file);
    return stat.size;
  } catch {
    return 0;
  }
}

export async function buildReport(srcRoot, distRoot) {
  const srcFiles = (await walk(srcRoot)).filter((f) => !f.includes('node_modules') && !f.includes(`${path.sep}build${path.sep}`) && !f.includes(`${path.sep}dist${path.sep}`) && !f.endsWith('.mjs') && !f.endsWith('package-lock.json') && !f.includes(`${path.sep}.git${path.sep}`));
  const distFiles = await walk(distRoot);

  const distByBase = new Map();
  for (const file of distFiles) {
    const rel = path.relative(distRoot, file);
    distByBase.set(rel, file);
  }

  const rows = [];
  let totalBefore = 0;
  let totalAfter = 0;

  for (const srcFile of srcFiles) {
    const rel = path.relative(srcRoot, srcFile).replaceAll('\\', '/');
    const before = await sizeOf(srcFile);
    const candidates = [...distByBase.entries()].filter(([distRel]) => {
      const distBase = path.basename(distRel, path.extname(distRel)).replace(/\.[0-9a-f]{8}$/, '');
      const srcBase = path.basename(rel, path.extname(rel));
      return distBase === srcBase && path.extname(distRel) === path.extname(rel);
    });
    const after = candidates.length ? await sizeOf(candidates[0][1]) : 0;

    totalBefore += before;
    totalAfter += after;

    rows.push({
      file: rel,
      before,
      after,
      saved: before - after,
      percent: before ? Math.round(((before - after) / before) * 10000) / 100 : 0,
    });
  }

  const format = (bytes) => `${(bytes / 1024).toFixed(2)} KB`;

  const lines = [
    '| Файл | До | После | Экономия | % |',
    '| --- | ---: | ---: | ---: | ---: |',
    ...rows.map((r) => `| ${r.file} | ${format(r.before)} | ${format(r.after)} | ${format(r.saved)} | ${r.percent}% |`),
    `| **Итого** | **${format(totalBefore)}** | **${format(totalAfter)}** | **${format(totalBefore - totalAfter)}** | **${totalBefore ? Math.round(((totalBefore - totalAfter) / totalBefore) * 10000) / 100 : 0}%** |`,
  ];

  const md = lines.join('\n');
  console.log('\n' + md + '\n');

  await fse.ensureDir(distRoot);
  await fs.writeFile(path.join(distRoot, 'report.md'), md, 'utf8');
  await fs.writeFile(path.join(distRoot, 'report.json'), JSON.stringify(rows, null, 2), 'utf8');

  return rows;
}