import fs from 'node:fs';
import path from 'node:path';

const SECRET_RULES: { name: string; regex: RegExp }[] = [
  {
    name: 'Private Cryptographic Key',
    regex: /-----BEGIN (?:RSA|EC|DSA|OPENSSH|PGP) PRIVATE KEY-----/,
  },
  {
    name: 'AWS Access Key ID',
    regex: /\bAKIA[0-9A-Z]{16}\b/,
  },
  {
    name: 'Google API / OAuth Key',
    regex: /\bAIzaSy[0-9A-Za-z\-_]{33}\b/,
  },
  {
    name: 'Midtrans Server Key',
    regex: /\b(?:SB-Mid-server|Mid-server)-[a-zA-Z0-9_-]{20,}\b/,
  },
  {
    name: 'Stripe Live Secret Key',
    regex: /\b(?:sk_live|rk_live)_[0-9a-zA-Z]{24,}\b/,
  },
  {
    name: 'Slack Incoming Webhook',
    regex: /https:\/\/hooks\.slack\.com\/services\/T[0-9A-Za-z_]+\/B[0-9A-Za-z_]+\/[0-9A-Za-z_]+/,
  },
  {
    name: 'Hardcoded Database Connection String',
    regex: /postgres(?:ql)?:\/\/[a-zA-Z0-9_]+:(?!password|dummy|\$)[^@\s\/"']+@[a-zA-Z0-9.-]+/,
  },
  {
    name: 'Hardcoded High-Entropy Secret',
    regex: /(?:JWT_SECRET|API_KEY|APP_SECRET)\s*[:=]\s*["'][a-zA-Z0-9_\-]{32,}["']/i,
  },
];

const IGNORED_PATHS = new Set([
  'node_modules',
  '.git',
  'dist',
  'coverage',
  'logs',
  '.env',
  'package-lock.json',
  'scanSecrets.ts',
]);

const TEXT_EXTENSIONS = new Set(['.ts', '.js', '.json', '.yml', '.yaml', '.sql', '.md']);

type Finding = {
  file: string;
  line: number;
  rule: string;
  snippet: string;
};

function isIgnored(relativePath: string): boolean {
  return relativePath.split(path.sep).some((part) => IGNORED_PATHS.has(part));
}

function scanDirectory(directory: string, findings: Finding[]): void {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    const relativePath = path.relative(process.cwd(), fullPath);

    if (isIgnored(relativePath)) continue;

    if (entry.isDirectory()) {
      scanDirectory(fullPath, findings);
      continue;
    }

    if (!entry.isFile() || !TEXT_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      continue;
    }

    let lines: string[];
    try {
      lines = fs.readFileSync(fullPath, 'utf8').split('\n');
    } catch {
      continue;
    }

    lines.forEach((line, index) => {
      for (const rule of SECRET_RULES) {
        const match = line.match(rule.regex);
        if (!match) continue;

        const rawMatch = match[0];
        const maskedMatch = `${rawMatch.slice(0, 4)}...${rawMatch.slice(-4)}`;
        findings.push({
          file: relativePath,
          line: index + 1,
          rule: rule.name,
          snippet: line.replace(rawMatch, `[MASKED: ${maskedMatch}]`).trim().slice(0, 120),
        });
      }
    });
  }
}

const findings: Finding[] = [];
scanDirectory(process.cwd(), findings);

if (findings.length === 0) {
  console.log('No potential secrets found.');
  process.exit(0);
}

console.error(`Found ${findings.length} potential secret(s):`);
for (const finding of findings) {
  console.error(`- [${finding.rule}] ${finding.file}:${finding.line}`);
  console.error(`  ${finding.snippet}`);
}
process.exit(1);
