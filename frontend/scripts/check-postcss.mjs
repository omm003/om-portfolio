// Angular only applies Tailwind if it can see .postcssrc.json as a regular file.
// OneDrive (Files On-Demand) turns files into reparse points that Node reports as
// non-files, so Angular silently skips Tailwind and the site renders unstyled.
import { readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const entry = readdirSync(root, { withFileTypes: true }).find((e) => e.name === '.postcssrc.json');

if (!entry) {
  console.error('[check-postcss] .postcssrc.json is missing; Tailwind will not run.');
  process.exit(1);
}
if (!entry.isFile()) {
  console.error(
    [
      '',
      '[check-postcss] Tailwind CSS cannot be loaded from this folder.',
      `  ${root}`,
      '  The project is inside OneDrive, which converts files into "reparse points" that',
      '  Angular does not recognise, so the site would build WITHOUT its styles.',
      '',
      '  Fix: move the project out of OneDrive, e.g. to C:\\dev\\om-portfolio, then run',
      '  npm install there. (Vercel builds are not affected.)',
      '',
    ].join('\n'),
  );
  process.exit(1);
}
