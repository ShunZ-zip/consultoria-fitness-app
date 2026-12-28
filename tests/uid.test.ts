import { afterEach, describe, expect, it, vi } from "vitest";
import { uid } from "../src/lib/uid";

const V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("uid", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("gera UUID v4 mesmo sem crypto.randomUUID (http na rede local)", () => {
    const real = globalThis.crypto;
    vi.stubGlobal("crypto", { getRandomValues: real.getRandomValues.bind(real) });
    const a = uid();
    expect(a).toMatch(V4);
    expect(uid()).not.toBe(a);
  });
});
