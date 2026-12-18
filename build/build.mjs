import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { minify as minifyHtml } from 'html-minifier-terser';
import CleanCSS from 'clean-css';
import { build as esbuild } from 'esbuild';
import sharp from 'sharp';
import fse from 'fs-extra';
import { hashedName, rewriteHtml, copyStatic } from './hash.mjs';
import { buildReport } from './report.mjs';

const root = process.cwd();
const dist = path.join(root, 'dist');

async function cleanDist() {
  await fse.emptyDir(dist);
}

async function minifyCss(file, maps) {
  const content = await fs.readFile(file, 'utf8');
  const result = new CleanCSS({ level: 2 }).minify(content);
  if (result.errors.length) throw new Error(result.errors.join('\n'));
  const rel = path.relative(root, file).replaceAll('\\', '/');
  const destDir = path.dirname(path.join(dist, rel));
  await fse.ensureDir(destDir);
  const newName = await hashedName(destDir, path.basename(file), result.styles);
  maps.set(rel, path.relative(dist, path.join(destDir, newName)).replaceAll('\\', '/'));
}

async function minifyJs(file, maps) {
  const rel = path.relative(root, file).replaceAll('\\', '/');
  const destDir = path.dirname(path.join(dist, rel));
  await fse.ensureDir(destDir);
  const outfile = path.join(destDir, path.basename(file));
  await esbuild({
    entryPoints: [file],
    bundle: false,
    minify: true,
    format: 'esm',
    outfile,
    logLevel: 'silent',
  });
  const content = await fs.readFile(outfile);
  const newName = await hashedName(destDir, path.basename(file), content);
  await fs.unlink(outfile);
  maps.set(rel, path.relative(dist, path.join(destDir, newName)).replaceAll('\\', '/'));
}

async function processImage(file, maps) {
  const rel = path.relative(root, file).replaceAll('\\', '/');
  const destDir = path.dirname(path.join(dist, rel));
  await fse.ensureDir(destDir);
  const ext = path.extname(file).toLowerCase();

  if (['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) {
    const content = await sharp(file).webp({ quality: 80 }).toBuffer();
    const newName = await hashedName(destDir, path.basename(file, ext) + '.webp', content);
    maps.set(rel, path.relative(dist, path.join(destDir, newName)).replaceAll('\\', '/'));
    return;
  }

  const content = await fs.readFile(file);
  const newName = await hashedName(destDir, path.basename(file), content);
  maps.set(rel, path.relative(dist, path.join(destDir, newName)).replaceAll('\\', '/'));
}

export async function runBuild() {
  const started = Date.now();
  await cleanDist();

  const maps = new Map();

  const cssDir = path.join(root, 'css');
  const jsDir = path.join(root, 'js');
  const imagesDir = path.join(root, 'images');

  for (const file of await fse.readdir(cssDir)) {
    if (file.endsWith('.css')) await minifyCss(path.join(cssDir, file), maps);
  }

  for (const file of await fse.readdir(jsDir)) {
    if (file.endsWith('.js')) await minifyJs(path.join(jsDir, file), maps);
  }

  if (await fse.pathExists(imagesDir)) {
    const stack = [imagesDir];
    while (stack.length) {
      const dir = stack.pop();
      for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) stack.push(full);
        else await processImage(full, maps);
      }
    }
  }

  const htmlPath = path.join(root, 'index.html');
  const htmlRaw = await fs.readFile(htmlPath, 'utf8');
  const htmlWithHashes = await rewriteHtml(htmlRaw, maps);
  const htmlMin = await minifyHtml(htmlWithHashes, {
    collapseWhitespace: true,
    removeComments: true,
    removeRedundantAttributes: true,
    removeEmptyAttributes: true,
    minifyCSS: true,
    minifyJS: true,
    sortAttributes: true,
    sortClassName: true,
  });
  await fs.writeFile(path.join(dist, 'index.html'), htmlMin, 'utf8');

  await buildReport(root, dist);
  console.log(`Сборка завершена за ${Date.now() - started} мс`);
}

if (process.argv[1] && process.argv[1].endsWith('build.mjs')) {
  runBuild().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}