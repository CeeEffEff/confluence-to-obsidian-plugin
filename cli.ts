#!/usr/bin/env node
/**
 * CLI wrapper for confluence-to-obsidian plugin
 * Enables headless Node.js invocation without Obsidian runtime
 *
 * Uses the Bootstrap class from confluence-to-markdown dependency which provides
 * 17+ Obsidian-specific post-processing steps (callouts, wikilinks, space hierarchy,
 * attachment cleanup, index generation).
 */

import path from 'path';
import { Bootstrap } from 'confluence-to-markdown/src/Bootstrap';
import { Options } from 'confluence-to-markdown/src/options';

const args = process.argv.slice(2);

const inputIdx = args.indexOf('--input');
const outputIdx = args.indexOf('--output');
const pandocIdx = args.indexOf('--pandoc-path');

if (args.includes('--help') || args.includes('-h')) {
  console.log(`
confluence-to-obsidian CLI wrapper

Usage:
  node cli.js --input <dir> --output <dir> [--pandoc-path <path>]

Options:
  --input <dir>        Directory containing HTML files exported from Confluence
  --output <dir>       Directory to write converted Obsidian Markdown files
  --pandoc-path <dir>  Path to pandoc binary directory (default: /usr/local/bin on macOS)
  --help               Show this help message

Notes:
  - Input HTML files should have page body wrapped in <div id="main-content">...</div>
  - Converts Confluence panels to Obsidian callouts (> [!type])
  - Converts internal links to wikilinks
  - Cleans up attachment references
  - Generates space hierarchy and index files
  - ac:structured-macro XML tags are NOT converted — plugin uses CSS class detection
    (confluence-information-macro-*) which requires the HTML export format
`);
  process.exit(0);
}

if (inputIdx === -1 || outputIdx === -1) {
  console.error('Error: --input and --output are required');
  console.error('Run with --help for usage');
  process.exit(1);
}

const inputDir = path.resolve(args[inputIdx + 1]);
const outputDir = path.resolve(args[outputIdx + 1]);

const options = new Options();
// Set pandoc path — allow override, default to macOS homebrew location
if (pandocIdx !== -1) {
  options.pandocPath = args[pandocIdx + 1];
} else {
  options.pandocPath = '/usr/local/bin';
}

console.log(`Input:       ${inputDir}`);
console.log(`Output:      ${outputDir}`);
console.log(`Pandoc path: ${options.pandocPath}`);
console.log('Converting...');

const bootstrap = new Bootstrap();
const result = bootstrap.run(inputDir, outputDir, options);

if (result && typeof (result as any).then === 'function') {
  (result as any).then(() => {
    console.log('Conversion complete.');
  }).catch((e: Error) => {
    console.error('Conversion error:', e.message);
    process.exit(1);
  });
} else {
  console.log('Conversion complete.');
}
