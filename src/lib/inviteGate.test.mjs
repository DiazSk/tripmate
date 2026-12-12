import { test } from "node:test";
import assert from "node:assert/strict";
import { inviteGate, inviteOnly } from "./inviteGate.ts";

test("signed out: pages go to sign-in, model routes answer 401", () => {
  assert.equal(inviteGate("/", false), "signin");
  assert.equal(inviteGate("/trip/abc", false), "signin");
  assert.equal(inviteGate("/api/itinerary", false), "401");
  assert.equal(inviteGate("/api/trip-edit", false), "401");
});

test("signed out: sign-in, shared trips, webhooks and static files stay open", () => {
  for (const p of ["/signin", "/signin/finish", "/sso-callback", "/s/tok", "/api/shared/tok", "/api/webhooks/clerk", "/maplibre/maplibre-gl-worker.mjs", "/manifest.webmanifest"]) {
    assert.equal(inviteGate(p, false), "open", p);
  }
});

test("signed in: everything is open", () => {
  assert.equal(inviteGate("/", true), "open");
  assert.equal(inviteGate("/api/itinerary", true), "open");
});

test("only INVITE_ONLY=1 turns it on", () => {
  assert.equal(inviteOnly({}), false);
  assert.equal(inviteOnly({ INVITE_ONLY: "0" }), false);
  assert.equal(inviteOnly({ INVITE_ONLY: "1" }), true);
});
