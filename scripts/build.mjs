// Compose the release from local sources, preserving embedded manual plates.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const read = name => readFileSync(new URL('src/' + name, root), 'utf8');
const modules = ['stool', 'cabinet', 'steps', 'illustrations', 'icons', 'inventory', 'app'];
const code = modules.map(name => read(name + '.js')).join('\n');
new Function(code); // Catch syntax errors before replacing a working copy.
const html = read('shell.html')
  .replace('/*CSS*/', () => read('style.css'))
  .replace('/*JS*/', () => '\n' + code + '\n');
const output = new URL('index.html', root);
writeFileSync(output, html);
console.log('Built', fileURLToPath(output));
