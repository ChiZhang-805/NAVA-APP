import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";

// Exercise the actual service with a transport double; no model or account calls.
registerHooks({ resolve(specifier, context, next) {
  const mock = specifier.endsWith("/supabaseClient")
    ? "export const supabase = globalThis.aiTestClient; export const authenticatedFunctionHeaders = async () => ({});"
    : specifier.endsWith("/demo") ? "export const isDemoMode = () => false; export const demoMessagesFor = () => [];" : null;
  if (mock) return { url: `data:text/javascript,${encodeURIComponent(mock)}`, shortCircuit: true };
  if (specifier.startsWith(".") && !/\.[a-z]+$/i.test(specifier)) return next(`${specifier}.ts`, context);
  return next(specifier, context);
} });
let response, beforeRead;
const writes = [];
globalThis.window = globalThis;
globalThis.aiTestClient = {
  functions: { invoke: async () => ({ data: response, error: null }) },
  from() {
    let inserted, signal;
    const query = {
      insert(row) { inserted = row; return this; }, select() { return this; }, eq() { return this; },
      single() { return this; }, maybeSingle() { return this; }, abortSignal(value) { signal = value; return this; },
      async then(resolve, reject) {
        try {
          if (!inserted) beforeRead?.();
          signal?.throwIfAborted();
          if (inserted) writes.push(inserted);
          return resolve({ data: inserted ?? { id: "user-message" }, error: null });
        } catch (error) { return reject(error); }
      },
    };
    return query;
  },
};
const { sendAiMessage } = await import("../src/services/ai.ts");
const input = { userId: "test-user", message: "hello", history: [], existingUserMessage: { id: "user-message", role: "user", content: "hello", created_at: new Date().toISOString() } };
const bytes = (value) => new TextEncoder().encode(value);
const sse = (stream) => new Response(stream, { headers: { "content-type": "text/event-stream" } });

test("recognized interruption after a delta stays AbortError and never saves the old reply", async () => {
  writes.length = 0; beforeRead = null;
  const controller = new AbortController();
  let cancelled = false;
  response = sse(new ReadableStream({ start(stream) { stream.enqueue(bytes('event: delta\ndata: {"text":"hello"}\n\n')); }, cancel() { cancelled = true; } }));
  await assert.rejects(sendAiMessage({ ...input, signal: controller.signal, onDelta: () => controller.abort() }), { name: "AbortError" });
  assert.equal(cancelled, true);
  assert.equal(writes.length, 0);
});

test("done completes without waiting for a proxy to close the connection", async () => {
  writes.length = 0; beforeRead = null;
  let cancelled = false;
  response = sse(new ReadableStream({ start(stream) { stream.enqueue(bytes('event: delta\ndata: {"text":"hello"}\n\nevent: done\ndata: {"reply":"hello"}\n\n')); }, cancel() { cancelled = true; } }));
  const result = await sendAiMessage(input);
  assert.equal(result.assistantMessage.content, "hello");
  assert.equal(cancelled, true);
  assert.equal(writes.length, 1);
});

test("cancellation during the post-stream cloud check prevents persistence", async () => {
  writes.length = 0;
  const controller = new AbortController();
  beforeRead = () => controller.abort();
  response = sse(new ReadableStream({ start(stream) { stream.enqueue(bytes('event: done\ndata: {"reply":"hello"}\n\n')); stream.close(); } }));
  await assert.rejects(sendAiMessage({ ...input, signal: controller.signal }), { name: "AbortError" });
  assert.equal(writes.length, 0);
  beforeRead = null;
});

test("real transport truncation preserves partial text as an error rather than success", async () => {
  writes.length = 0;
  response = sse(new ReadableStream({ start(stream) { stream.enqueue(bytes('event: delta\ndata: {"text":"partial"}\n\n')); stream.close(); } }));
  await assert.rejects(sendAiMessage(input), (error) => error.name === "AiStreamInterruptedError" && error.partialContent === "partial");
  assert.equal(writes.length, 0);
});

const event = (type, data) => `event: ${type}\ndata: ${JSON.stringify(data)}\n\n`;

test("invalid terminal events cannot save a partial or conflicting answer", async () => {
  const partial = event("delta", { text: "部分内容" });
  const done = event("done", { reply: "完整内容" });
  for (const tail of [
    event("done", {}), event("done", { reply: "" }), event("done", { reply: " " }),
    event("error", { message: "provider failed" }), done + done, done + partial,
    "event: done\ndata: {bad json}\n\n" + done, event("delta", null) + done,
    done + event("error", { message: "late error" }),
  ]) {
    writes.length = 0;
    response = sse(bytes(partial + tail));
    await assert.rejects(sendAiMessage(input), (e) => e.name === "AiStreamInterruptedError" && e.partialContent === "部分内容");
    assert.equal(writes.length, 0);
    assert.equal(response.body.locked, false);
  }
});

test("a valid structured reply alone can complete a turn without a legacy text field", async () => {
  writes.length = 0;
  const segments = [{ type: "text", text: "抱抱你" }, { type: "sticker", id: "hug" }];
  response = sse(bytes(event("done", { segments })));
  const result = await sendAiMessage(input);
  assert.equal(result.assistantMessage.content, "[nava-reply:v1]" + JSON.stringify(segments));
  assert.equal(writes.length, 1);
});

test("byte-split UTF-8 and CRLF framing preserve the final unterminated reply", async () => {
  writes.length = 0;
  const text = "你好🐱";
  const body = (event("delta", { text }) + event("done", { reply: text })).trimEnd().replaceAll("\n", "\r\n");
  response = sse(new ReadableStream({ start(stream) {
    for (const b of bytes(body)) stream.enqueue(Uint8Array.of(b));
    stream.close();
  } }));
  const chunks = [];
  const result = await sendAiMessage({ ...input, onDelta: (chunk) => chunks.push(chunk) });
  assert.deepEqual(chunks, [text]);
  assert.equal(result.assistantMessage.content, text);
  assert.equal(writes.length, 1);
  assert.equal(response.body.locked, false);
});

test("oversized SSE data is bounded across reads and cancels the reader before persistence", async () => {
  writes.length = 0;
  let cancelled = false;
  response = sse(new ReadableStream({
    start(stream) {
      stream.enqueue(bytes(":" + "汉".repeat(11000)));
      stream.enqueue(bytes("汉".repeat(11000) + "\n\n" + event("done", { reply: "ignored" })));
    },
    cancel() { cancelled = true; },
  }));
  await assert.rejects(sendAiMessage(input), /超出可接收范围/);
  assert.equal(cancelled, true);
  assert.equal(response.body.locked, false);
  assert.equal(writes.length, 0);
});
