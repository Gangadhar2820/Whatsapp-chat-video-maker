import { test } from "node:test";
import assert from "node:assert/strict";
import { DEMO_PROJECT } from "./demoProject.ts";
import { addMessage, createProject, deleteMessage, moveMessage, nextSenderId, updateMessage, updateParticipant } from "./projectOps.ts";
import { validateProject } from "./validation.ts";
import type { ChatProject } from "./models.ts";

const NOW = "2026-12-08T10:00:00.000Z";
const ids = (p: ChatProject) => p.messages.map((m) => m.id);

test("createProject creates a valid empty 9:16 project", () => {
  const project = createProject(NOW);
  assert.equal(project.schemaVersion, 1);
  assert.equal(project.participants.length, 2);
  assert.equal(project.messages.length, 0);
  assert.equal(project.settings.width, 1080);
  assert.equal(project.settings.height, 1920);
  assert.equal(project.createdAt, NOW);
});

test("addMessage appends with the given sender and default timing", () => {
  const next = addMessage(DEMO_PROJECT, "sam", NOW);
  const added = next.messages.at(-1);
  assert.equal(next.messages.length, DEMO_PROJECT.messages.length + 1);
  assert.equal(added?.senderId, "sam");
  assert.equal(added?.receiptState, undefined, "incoming messages have no receipt");
  assert.equal(next.updatedAt, NOW);
});

test("outgoing messages get a receipt state by default", () => {
  const next = addMessage(DEMO_PROJECT, "alex", NOW);
  assert.equal(next.messages.at(-1)?.receiptState, "sent");
});

test("changing sender updates receipt state", () => {
  const id = DEMO_PROJECT.messages[0]!.id; // incoming (sam)
  const toSelf = updateMessage(DEMO_PROJECT, id, { senderId: "alex" }, NOW);
  assert.equal(toSelf.messages[0]?.receiptState, "sent");
  const toContact = updateMessage(DEMO_PROJECT, DEMO_PROJECT.messages[1]!.id, { senderId: "sam" }, NOW);
  assert.equal(toContact.messages[1]?.receiptState, undefined);
});

test("updateMessage never changes the id", () => {
  const id = DEMO_PROJECT.messages[2]!.id;
  const next = updateMessage(DEMO_PROJECT, id, { id: "hacked", text: "edited" } as never, NOW);
  assert.ok(ids(next).includes(id));
  assert.equal(next.messages[2]?.text, "edited");
});

test("deleteMessage removes only the target", () => {
  const id = DEMO_PROJECT.messages[0]!.id;
  const next = deleteMessage(DEMO_PROJECT, id, NOW);
  assert.equal(next.messages.length, DEMO_PROJECT.messages.length - 1);
  assert.ok(!ids(next).includes(id));
});

test("moveMessage swaps neighbours and ignores out-of-range moves", () => {
  const first = DEMO_PROJECT.messages[0]!.id;
  const second = DEMO_PROJECT.messages[1]!.id;
  const moved = moveMessage(DEMO_PROJECT, first, 1, NOW);
  assert.equal(ids(moved)[0], second);
  assert.equal(ids(moved)[1], first);
  assert.equal(moveMessage(DEMO_PROJECT, first, -1, NOW), DEMO_PROJECT);
});

test("moveMessage keeps the original project unchanged (immutability)", () => {
  const before = ids(DEMO_PROJECT).join();
  moveMessage(DEMO_PROJECT, DEMO_PROJECT.messages[0]!.id, 1, NOW);
  assert.equal(ids(DEMO_PROJECT).join(), before);
});

test("updateParticipant edits only the target", () => {
  const next = updateParticipant(DEMO_PROJECT, "sam", { name: "Jordan" }, NOW);
  assert.equal(next.participants.find((p) => p.id === "sam")?.name, "Jordan");
  assert.equal(next.participants.find((p) => p.id === "alex")?.name, "Alex");
});

test("nextSenderId alternates between participants", () => {
  assert.equal(nextSenderId(DEMO_PROJECT), "alex"); // last message is from sam
  const empty = { ...DEMO_PROJECT, messages: [] };
  assert.equal(nextSenderId(empty), "alex");
});

test("validateProject accepts the demo project", () => {
  assert.deepEqual(validateProject(DEMO_PROJECT), []);
});

test("validateProject reports empty text, bad delay, and empty project", () => {
  const broken = updateMessage(DEMO_PROJECT, DEMO_PROJECT.messages[0]!.id, { text: "  ", delayBeforeMs: -5 }, NOW);
  const issues = validateProject(broken);
  assert.ok(issues.some((i) => i.text.includes("text is empty")));
  assert.ok(issues.some((i) => i.text.includes("Delay")));
  const empty = validateProject({ ...DEMO_PROJECT, messages: [] });
  assert.ok(empty.some((i) => i.scope === "project"));
});

test("validateProject rejects blank participant names", () => {
  const issues = validateProject(updateParticipant(DEMO_PROJECT, "sam", { name: " " }, NOW));
  assert.ok(issues.some((i) => i.scope === "participant" && i.targetId === "sam"));
});
