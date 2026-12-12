/**
 * Claude Code PreToolUse hook, registered in .claude/settings.json. Blocks Bash
 * commands that commit or push while skipping the husky hooks, so an agent
 * can't push past the `npm run ci` in .husky/pre-push.
 *
 * Claude Code sends the tool call as JSON on stdin. Exit code 2 blocks the
 * command and shows stderr to Claude.
 *
 * It catches the usual ways of skipping the hooks, not every workaround. The
 * required CI check on `main` is still the real gate.
 */
const fs = require('fs');

// Commit messages can mention these flags harmlessly, so heredoc bodies and
// quoted strings are dropped before looking for them.
function stripQuoted(command) {
  return command
    .replace(/<<-?\s*(['"]?)(\w+)\1[\s\S]*?\n\s*\2\s*(?=\n|$)/g, '')
    .replace(/"(?:\\.|[^"\\])*"/g, '""')
    .replace(/'[^']*'/g, "''");
}

function findBypass(command) {
  const stripped = stripQuoted(command);
  const gitWrites = stripped
    .split(/&&|\|\||[;&|\n]/)
    .filter((segment) => /\bgit\b.*\s(commit|push)\b/.test(segment));
  if (gitWrites.length === 0) {
    return null;
  }
  for (const segment of gitWrites) {
    // Git accepts unambiguous abbreviations of long options.
    if (/\s--no-veri\w*/.test(segment)) {
      return '--no-verify';
    }
    // `git commit -n` is --no-verify; `git push -n` is --dry-run.
    if (
      /\bcommit\b/.test(segment) &&
      /\s-[a-zA-Z]*n[a-zA-Z]*(?=\s|$)/.test(segment)
    ) {
      return '`git commit -n`';
    }
  }
  if (/\bHUSKY=0\b/.test(stripped)) {
    return 'HUSKY=0';
  }
  if (/core\.hookspath/i.test(stripped)) {
    return 'core.hooksPath';
  }
  return null;
}

const input = JSON.parse(fs.readFileSync(0, 'utf8'));
const bypass = findBypass(input.tool_input?.command ?? '');
if (bypass) {
  console.error(
    `Blocked: ${bypass} skips the husky hooks, and the pre-push hook runs ` +
      '`npm run ci`. Run the command without it and fix what the hooks ' +
      'report. If a hook is broken rather than failing on the change, ask ' +
      'the user.'
  );
  process.exit(2);
}
