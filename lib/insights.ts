/**
 * MDX insights loader. Posts live in /content/insights/*.mdx.
 * Files that start with "_" (like _template.mdx) are ignored.
 */
import fs from 'node:fs';
import path from 'node:path';

const DIR = path.join(process.cwd(), 'content', 'insights');

export type InsightMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
};

function parseFrontmatter(raw: string) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!match) return { data: {} as Record<string, string>, body: raw };
  const data: Record<string, string> = {};
  for (const line of match[1]!.split(/\r?\n/)) {
    const m = /^([A-Za-z0-9_]+):\s*(.*)$/.exec(line.trim());
    if (m) data[m[1]!] = m[2]!.replace(/^["']|["']$/g, '');
  }
  return { data, body: match[2]! };
}

function files() {
  try {
    return fs.readdirSync(DIR).filter((f) => f.endsWith('.mdx') && !f.startsWith('_'));
  } catch {
    return [];
  }
}

export function getInsight(slug: string): { meta: InsightMeta; body: string } | null {
  const file = path.join(DIR, `${slug}.mdx`);
  if (!/^[a-z0-9-]+$/.test(slug) || !fs.existsSync(file)) return null;
  const { data, body } = parseFrontmatter(fs.readFileSync(file, 'utf8'));
  return {
    meta: {
      slug,
      title: data.title ?? slug,
      description: data.description ?? '',
      date: data.date ?? '',
      tags: (data.tags ?? '')
        .replace(/^\[|\]$/g, '')
        .split(',')
        .map((t) => t.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean),
    },
    body,
  };
}

export function getAllInsights(): InsightMeta[] {
  return files()
    .map((f) => getInsight(f.replace(/\.mdx$/, ''))?.meta)
    .filter((m): m is InsightMeta => Boolean(m))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}
