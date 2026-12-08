import { test } from "node:test";
import assert from "node:assert/strict";
import { DEMO_PROJECT } from "./demoProject.ts";
import { isOutgoing, getContact } from "./selectors.ts";

test("demo project has a valid self participant and sender ids", () => {
  const ids = new Set(DEMO_PROJECT.participants.map((p) => p.id));
  assert.ok(ids.has(DEMO_PROJECT.selfParticipantId));
  for (const m of DEMO_PROJECT.messages) assert.ok(ids.has(m.senderId), `unknown sender on ${m.id}`);
});

test("message ids are unique and delays are non-negative", () => {
  const ids = DEMO_PROJECT.messages.map((m) => m.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const m of DEMO_PROJECT.messages) assert.ok(m.delayBeforeMs >= 0);
});

test("receipt states appear only on outgoing messages", () => {
  for (const m of DEMO_PROJECT.messages) {
    if (m.receiptState !== undefined) assert.ok(isOutgoing(DEMO_PROJECT, m), m.id);
  }
});

test("contact is the non-self participant", () => {
  assert.equal(getContact(DEMO_PROJECT)?.id, "sam");
});
