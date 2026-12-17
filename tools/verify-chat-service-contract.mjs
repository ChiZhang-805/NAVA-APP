import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, webkit } from '@playwright/test';
import { createServer } from './web-server.mjs';
import { applyProjectPublicEnv } from './project-env.mjs';

const output = 'Q:/NAVA-Workspace/App/Build/TestRuns/App-Checks/wardrobe-feedback/chat';
await mkdir(output, { recursive: true });
applyProjectPublicEnv(process.cwd());
const server = await createServer({ server: { host: '127.0.0.1', port: 5313, strictPort: true }, logLevel: 'silent' });
await server.listen();
const results = [];
try {
  for (const [engine, type] of [['chromium', chromium], ['webkit', webkit]]) {
    const browser = await type.launch();
    try {
      const page = await browser.newPage();
      await page.route('**/contract?demo=0', route => route.fulfill({ contentType: 'text/html', body: '<html><body>Local service contract</body></html>' }));
      await page.goto('http://127.0.0.1:5313/contract?demo=0');
      const result = await page.evaluate(async () => {
        const { supabase } = await import('/src/services/supabaseClient.ts');
        const { sendAiMessage, loadConversation } = await import('/src/services/ai.ts');
        const { loadProfile } = await import('/src/services/profile.ts');
        const owner = '00000000-0000-4000-8000-000000000001';
        const writes = [], calls = [], deltas = [], statuses = [], queries = [];
        const archiveId = '10000000-0000-4000-8000-000000000001';
        let archiveRow = { id: archiveId, created_at: '2026-11-10T12:00:00Z', updated_at: 'v1', messages: [{ __navaArchive: { version: 1, title: 'Saved', dayKey: '2026-11-10' } }] };
        let revision = 1;
        let currentMutations = 0;
        let signedAvatar;
        let replyMode = 'success';
        Object.defineProperty(supabase, 'storage', { value: { from: bucket => ({ createSignedUrl: async (path, seconds) => {
          signedAvatar = { bucket, path, seconds };
          return { data: { signedUrl: 'https://local-fixture.invalid/uploaded-avatar.png?token=test' }, error: null };
        } }) } });
        supabase.auth.getSession = async () => ({ data: { session: { access_token: 'test-token-not-a-secret' } }, error: null });
        Object.defineProperty(supabase, 'functions', { value: { invoke: async (name, options) => {
          calls.push({ name, body: options.body });
          if (name !== 'ai-chat-reply') throw new Error('A sticker must not reach health extraction');
          if (replyMode === 'interrupt') return { data: new Response([
            `event: delta\ndata: ${JSON.stringify({ text: '已经收到一部分' })}\n\n`,
            `event: error\ndata: ${JSON.stringify({ message: '上游连接中断，可以重试' })}\n\n`,
          ].join(''), { headers: { 'Content-Type': 'text/event-stream' } }), error: null };
          // Real deltas must reach the UI before done. Deliberately omit the
          // terminal blank line from done to cover proxy/native tail handling.
          return { data: new Response([
            `event: delta\ndata: ${JSON.stringify({ text: '抱抱你～' })}\n\n`,
            `event: delta\ndata: ${JSON.stringify({ text: '\n\n慢慢来呀。' })}\n\n`,
            `event: done\ndata: ${JSON.stringify({ reply: '抱抱你～\n\n慢慢来呀。', segments: [{ type: 'text', text: '抱抱你～' }, { type: 'sticker', id: 'hug' }, { type: 'text', text: '慢慢来呀。' }] })}`,
          ].join(''), { headers: { 'Content-Type': 'text/event-stream' } }), error: null };
        } } });
        supabase.from = (table) => {
          if (table === 'profiles') return { select: () => ({ eq: (key, id) => ({ maybeSingle: async () => {
            if (key !== 'id' || id !== owner) throw new Error('Wrong profile owner');
            return { data: { id: owner, avatar_url: `storage://profile-avatars/${owner}/avatar-current` }, error: null };
          } }) }) };
          if (table === 'ai_conversation_archives') {
            return {
              select: () => {
                const filters = {};
                const query = { eq: (key, value) => { filters[key] = value; return query; }, maybeSingle: async () => {
                  if (filters.user_id !== owner || filters.id !== archiveId) throw new Error('Missing owner scope');
                  return { data: structuredClone(archiveRow), error: null };
                } };
                return query;
              },
              update: (payload) => {
                const filters = {};
                const query = { eq: (key, value) => { filters[key] = value; return query; }, select: () => query, maybeSingle: async () => {
                  if (filters.user_id !== owner || filters.id !== archiveId) throw new Error('Missing owner scope');
                  if (filters.updated_at !== archiveRow.updated_at) return { data: null, error: null };
                  writes.push(structuredClone(payload));
                  archiveRow = { ...archiveRow, ...payload, updated_at: `v${++revision}` };
                  return { data: { id: archiveId }, error: null };
                } };
                return query;
              },
            };
          }
          if (table !== 'ai_conversations') throw new Error('Unexpected table');
          return {
            insert: (payload) => {
              currentMutations++;
              return { select: () => ({ single: async () => ({ data: { ...payload, id: crypto.randomUUID(), created_at: new Date().toISOString() }, error: null }) }) };
            },
            select: () => {
              const query = {
                eq: (key, value) => { queries.push([key, value]); return query; },
                order: () => query,
                range: async (start) => ({ data: Array.from({ length: start === 0 ? 500 : 2 }, (_, index) => ({ id: `${start + index}`, role: 'user', content: 'saved', created_at: new Date().toISOString() })), error: null }),
              };
              return query;
            },
          };
        };
        const started = performance.now();
        const reply = await sendAiMessage({ userId: owner, archiveId, message: '[nava-sticker:hug]', displayMessage: '[nava-sticker:hug]', history: [], lang: 'zh', onDelta: content => deltas.push(content), onStatus: status => statuses.push(status?.id ?? null) });
        replyMode = 'interrupt';
        let interrupted, failedUser;
        const writesBeforeFailure = writes.length;
        try {
          await sendAiMessage({ userId: owner, archiveId, message: '你好呀', history: [], lang: 'zh', onUserMessage: message => { failedUser = message; } });
        } catch (error) {
          interrupted = { name: error.name, partialContent: error.partialContent, message: error.message };
        }
        const failureWrites = writes.length - writesBeforeFailure;
        replyMode = 'success';
        const writesBeforeRetry = writes.length;
        const retry = await sendAiMessage({ userId: owner, archiveId, message: '你好呀', existingUserMessage: failedUser, history: [], lang: 'zh' });
        const retryWrites = writes.length - writesBeforeRetry;
        const milliseconds = performance.now() - started;
        const loaded = await loadConversation(owner);
        const profile = await loadProfile(owner);
        return { milliseconds, writes, calls, deltas, statuses, archiveRow, currentMutations, loaded: loaded.length, queries, reply: reply.assistantMessage.content, retry: retry.assistantMessage.content, interrupted, failureWrites, retryWrites, profile, signedAvatar };
      });
      assert.equal(result.calls.length, 3);
      assert.equal(result.calls[0].name, 'ai-chat-reply');
      assert.equal(result.calls[0].body.message, '[nava-sticker:hug]');
      assert.equal(result.writes.length, 4);
      assert.equal(result.failureWrites, 1, 'Interrupted generation must keep only the already-persisted user turn');
      assert.equal(result.retryWrites, 1, 'Retry must persist only a new assistant reply, not duplicate the user turn');
      assert.deepEqual(result.interrupted, { name: 'AiStreamInterruptedError', partialContent: '已经收到一部分', message: '上游连接中断，可以重试' });
      assert.equal(result.archiveRow.messages[1].content, '[nava-sticker:hug]');
      assert(result.archiveRow.messages[2].content.startsWith('[nava-reply:v1]'));
      assert.equal(JSON.parse(result.archiveRow.messages[2].content.slice('[nava-reply:v1]'.length)).length, 3);
      assert.deepEqual(result.deltas, ['抱抱你～', '抱抱你～\n\n慢慢来呀。']);
      assert.equal(result.statuses.at(-1), null);
      assert(result.milliseconds < 650, `Reply waited for decorative processing steps: ${result.milliseconds}ms`);
      assert.equal(result.currentMutations, 0);
      assert.equal(result.calls[0].body.archiveId, result.archiveRow.id);
      assert.equal(result.calls[0].body.messageId, result.archiveRow.messages[1].id);
      assert.equal(result.profile.avatar_url, 'https://local-fixture.invalid/uploaded-avatar.png?token=test');
      assert.deepEqual(result.signedAvatar, { bucket: 'profile-avatars', path: '00000000-0000-4000-8000-000000000001/avatar-current', seconds: 3600 });
      assert.equal(result.loaded, 502, 'Long conversations must not silently truncate at 80 messages');
      assert(result.queries.every(([key, value]) => key === 'user_id' && value === '00000000-0000-4000-8000-000000000001'));
      results.push({ engine, ...result });
    } finally { await browser.close(); }
  }
} finally { await server.close(); }
await writeFile(`${output}/service-contract.json`, JSON.stringify({ passed: true, scope: 'Actual client service in browser with fully mocked Supabase transport; no production messages or credentials used.', results }, null, 2));
console.log('Chat service contract: both engines passed real delta-before-done streaming, unterminated tail handling, retry without duplicate user writes, sticker persistence, owner scoping, and pagination.');
