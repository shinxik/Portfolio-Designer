import path from 'node:path';
import process from 'node:process';
import chokidar from 'chokidar';
import { runBuild } from './build.mjs';

const root = process.cwd();

const watcher = chokidar.watch(
  [
    path.join(root, 'index.html'),
    path.join(root, 'css'),
    path.join(root, 'js'),
    path.join(root, 'images'),
  ],
  {
    ignoreInitial: true,
    awaitWriteFinish: { stabilityThreshold: 150, pollInterval: 50 },
  },
);

let timer = null;

watcher.on('all', (event, file) => {
  console.log(`[watch] ${event}: ${path.relative(root, file)}`);
  clearTimeout(timer);
  timer = setTimeout(() => {
    runBuild().catch((error) => console.error(error));
  }, 150);
});

console.log('[watch] Ожидание изменений...');
runBuild().catch((error) => console.error(error));