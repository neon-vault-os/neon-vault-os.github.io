import fs from 'fs';
import path from 'path';

// Copy index.html to 404.html for GitHub Pages SPA routing fallback
const distPath = path.resolve(process.cwd(), 'dist');
const indexPath = path.join(distPath, 'index.html');
const notFoundPath = path.join(distPath, '404.html');

if (fs.existsSync(indexPath)) {
  fs.copyFileSync(indexPath, notFoundPath);
  console.log('✓ Copied index.html → 404.html for GitHub Pages SPA routing');
} else {
  console.warn('⚠ index.html not found in dist/');
}
