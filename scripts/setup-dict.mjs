import { copyFileSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

try {
  // Use direct node_modules path — require.resolve respects exports map and would fail
  const pkgDir = resolve(__dirname, '../node_modules/dictionary-en');
  const destDir = resolve(__dirname, '../public/dictionaries');
  mkdirSync(destDir, { recursive: true });

  copyFileSync(resolve(pkgDir, 'index.aff'), resolve(destDir, 'en_US.aff'));
  copyFileSync(resolve(pkgDir, 'index.dic'), resolve(destDir, 'en_US.dic'));
  console.log('✓ Dictionary files copied to public/dictionaries/');
} catch (e) {
  console.warn('⚠ Could not copy dictionary files:', e.message);
}
