import { test } from "node:test";
import assert from "node:assert/strict";
import { addBlock, nextFreeStart } from "./schedule.js";

const b = (id, start, end, locked = false, extra = {}) => ({ id, title: id, start, end, locked, ...extra });

test("flexible blocks shift later to make room", () => {
  const day = [b("museum", "14:00", "16:00"), b("walk", "16:00", "17:00"), b("dinner-res", "19:30", "21:00", true)];
  const r = addBlock(day, b("concert", "15:00", "17:00"));
  assert.equal(r.ok, true);
  const get = (id) => r.blocks.find((x) => x.id === id);
  assert.deepEqual([get("museum").start, get("museum").end], ["17:00", "19:00"]);
  // The walk can't go into the locked dinner, so it goes after it.
  assert.deepEqual([get("walk").start, get("walk").end], ["21:00", "22:00"]);
  assert.deepEqual([get("dinner-res").start, get("dinner-res").end], ["19:30", "21:00"]);
  assert.equal(r.moved.length, 2);
});

test("a clash with a locked block suggests another time and changes nothing", () => {
  const day = [b("train", "10:00", "12:30", true), b("lunch", "13:00", "14:00")];
  const r = addBlock(day, b("tour", "11:00", "12:00"));
  assert.equal(r.ok, false);
  assert.equal(r.clash.id, "train");
  assert.equal(r.suggestion, "12:30");
});

test("locked blocks also can't overlap each other", () => {
  const r = addBlock([b("flight", "08:00", "11:00", true)], b("show", "10:00", "11:30", true));
  assert.equal(r.ok, false);
  assert.equal(r.suggestion, "11:00");
});

test("no clash, nothing moves", () => {
  const r = addBlock([b("a", "09:00", "10:00")], b("c", "10:00", "11:00"));
  assert.equal(r.ok, true);
  assert.deepEqual(r.moved, []);
});

test("blocks pushed past midnight are reported", () => {
  const r = addBlock([b("late", "22:00", "23:30")], b("party", "21:00", "23:59"));
  assert.equal(r.overflow.length, 1);
});

test("end must be after start", () => {
  assert.equal(addBlock([], b("x", "10:00", "09:00")).ok, false);
});

test("timeless blocks are ignored for clashes", () => {
  const r = addBlock([b("flight", "00:00", "00:01", true, { timeless: true })], b("a", "00:00", "01:00"));
  assert.equal(r.ok, true);
});

test("nextFreeStart finds the gap", () => {
  assert.equal(nextFreeStart([b("x", "09:00", "10:00"), b("y", "10:30", "12:00")], 540, 30), 600);
  assert.equal(nextFreeStart([b("x", "09:00", "10:00"), b("y", "10:15", "12:00")], 540, 30), 720);
});
