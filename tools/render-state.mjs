import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const root = new URL('../', import.meta.url);
const view = new URL('STATE.md', root);
const kinds = new Set(['progress', 'test', 'served', 'next', 'blocked', 'hold']);
const log = readFileSync(new URL('.daimon/log.jsonl', root), 'utf8').trim().split('\n')
  .map(line => JSON.parse(line));

const archiveRevision = execFileSync('git', ['log', '-1', '--format=%H', '--', 'docs/STATUS.md'], {
  cwd: fileURLToPath(root), encoding: 'utf8',
}).trim();
if (!archiveRevision) throw new Error('The historical status needs a Git revision');

const lines = [
  '# Holodeck state',
  '',
  'Generated from .daimon/log.jsonl and Git by `node tools/render-state.mjs`.',
  'The linked issues own the status of their work.',
  '',
  ...log.slice(-20).map(({kind, issue, text}) => {
    if (!kinds.has(kind) || !/^https:\/\/github\.com\/AlterMundi\/holodeck\/(issues|pull)\/\d+$/.test(issue)
      || typeof text !== 'string' || !text || /[\r\n]/.test(text)) {
      throw new Error('Each project entry needs a supported kind, issue or PR, and one line of text');
    }
    return `- **${kind}** · [${issue.includes('/issues/') ? 'Issue' : 'PR'} #${issue.split('/').at(-1)}](${issue}) · ${text}`;
  }),
  '',
  `[Historical status](https://github.com/AlterMundi/holodeck/blob/${archiveRevision}/docs/STATUS.md)`,
  '',
];
const result = lines.join('\n');
if (process.argv.includes('--check')) {
  if (readFileSync(view, 'utf8') !== result) throw new Error('Run node tools/render-state.mjs to refresh STATE.md');
} else {
  writeFileSync(view, result);
}
