import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import htmlhint from 'htmlhint';

const { HTMLHint } = htmlhint;
const rules = JSON.parse(readFileSync('.htmlhintrc', 'utf8'));
const files = readdirSync('src', { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(html|hbs)$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
    .sort();
let errorCount = 0;

for (const file of files) {
    const source = readFileSync(file, 'utf8');
    // Ignore Handlebars syntax while preserving HTML structure and source positions.
    const html = source.replace(
        /\{\{!--[\s\S]*?--\}\}|\{\{\{[\s\S]*?\}\}\}|\{\{[\s\S]*?\}\}/g,
        (match) => match.replace(/[^\r\n]/g, ' '),
    );
    for (const issue of HTMLHint.verify(html, rules)) {
        console.error(`${file}:${issue.line}:${issue.col} ${issue.message} (${issue.rule.id})`);
        errorCount++;
    }
}

console.log(`HTMLHint: ${files.length} files, ${errorCount} errors`);
if (errorCount) process.exitCode = 1;
