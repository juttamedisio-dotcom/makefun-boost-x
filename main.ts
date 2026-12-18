// Boost X entry by sarcassx for the make.fun bounty boost-x-daily-20261217-2000.
// The entry itself is the four public X posts named in POSTS.json, each quoting
// or replying to a different make.fun pool post and liking the post it answers.
// This program validates POSTS.json locally: at most four addresses, all from
// one X account, each a canonical status URL. Node 22, standard library only,
// no network.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ENTRY_NAME = 'Boost X — sarcassx';
const MAX_POSTS = 4;
const here = fileURLToPath(new URL('.', import.meta.url));

type PostsFile = { posts: string[] };

function loadPosts(): string[] {
  const raw = readFileSync(join(here, 'POSTS.json'), 'utf8');
  const parsed = JSON.parse(raw) as PostsFile;
  if (!Array.isArray(parsed.posts)) {
    throw new Error('POSTS.json must hold {"posts": [...]}');
  }
  return parsed.posts;
}

function checkPosts(posts: string[]): string {
  if (posts.length === 0 || posts.length > MAX_POSTS) {
    throw new Error(`expected 1 to ${MAX_POSTS} posts, found ${posts.length}`);
  }
  const pattern = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
  const handles = new Set<string>();
  const ids = new Set<string>();
  for (const post of posts) {
    const match = pattern.exec(post);
    if (!match) throw new Error(`not a canonical X status address: ${post}`);
    handles.add(match[1].toLowerCase());
    if (ids.has(match[2])) throw new Error(`duplicate post id: ${match[2]}`);
    ids.add(match[2]);
  }
  if (handles.size !== 1) {
    throw new Error(`posts must come from one X account, found ${handles.size}`);
  }
  return [...handles][0];
}

const posts = loadPosts();
const handle = checkPosts(posts);
console.log(`${ENTRY_NAME}: ${posts.length} posts by @${handle}, all checks passed`);
for (const post of posts) console.log(`  ${post}`);
