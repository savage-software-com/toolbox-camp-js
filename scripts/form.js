// Copies the form (src/form.js and src/form.css, Camp's form/v1.js and its
// stylesheet) into dist, beside the compiled client.
import { copyFileSync, mkdirSync } from 'node:fs';

mkdirSync('dist', { recursive: true });

for (const file of ['form.js', 'form.css']) {
  copyFileSync(`src/${file}`, `dist/${file}`);
}
