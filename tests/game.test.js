import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { beatenBy, getResult, validateNames } from "../src/lib/rules.js";
import { createRound, generateKey, hmacSha256, secureRandomInt } from "../src/lib/fairness.js";
import { moveIcon, randomMoveName } from "../src/lib/names.js";

const RPS = ["Rock", "Paper", "Scissors"];

describe("rules", () => {
  it("plays classic rock paper scissors", () => {
    expect(getResult(1, 0, 3)).toBe("win");
    expect(getResult(2, 1, 3)).toBe("win");
    expect(getResult(0, 2, 3)).toBe("win");
    expect(getResult(0, 1, 3)).toBe("lose");
    expect(getResult(2, 2, 3)).toBe("draw");
  });

  it.each([3, 5, 7, 101])("is balanced and symmetric for %i moves", (n) => {
    for (let a = 0; a < n; a++) {
      const wins = [];
      for (let b = 0; b < n; b++) {
        const result = getResult(a, b, n);
        const opposite = { win: "lose", lose: "win", draw: "draw" }[result];
        expect(getResult(b, a, n)).toBe(opposite);
        if (result === "win") wins.push(b);
      }
      expect(wins).toHaveLength((n - 1) / 2);
      expect([...beatenBy(a, n)].sort()).toEqual([...wins].sort());
    }
  });

  it("rejects unplayable names", () => {
    expect(validateNames(RPS)).toEqual([]);
    expect(validateNames(["A"])).not.toEqual([]);
    expect(validateNames(["A", "B", "C", "D"])).not.toEqual([]);
    expect(validateNames(["A", " ", "C"])).not.toEqual([]);
    expect(validateNames(["Rock", " rock ", "C"])).not.toEqual([]);
  });
});

describe("fairness", () => {
  it("matches the Node HMAC implementation, including non-ASCII names", async () => {
    for (const name of ["Rock", "আগুন"]) {
      const key = generateKey();
      expect(key).toMatch(/^[0-9a-f]{64}$/);
      expect(await hmacSha256(key, name)).toBe(createHmac("sha256", key).update(name).digest("hex"));
    }
  });

  it("commits to the move that is revealed, with a new key every round", async () => {
    const rounds = await Promise.all(Array.from({ length: 20 }, () => createRound(RPS)));
    for (const round of rounds) {
      expect(await hmacSha256(round.key, RPS[round.computerIndex])).toBe(round.hmac);
    }
    expect(new Set(rounds.map((round) => round.key)).size).toBe(20);
  });

  it("covers the whole range evenly", () => {
    const counts = [0, 0, 0];
    for (let i = 0; i < 30_000; i++) counts[secureRandomInt(3)]++;
    for (const count of counts) expect(Math.abs(count - 10_000)).toBeLessThan(600);
  });
});

describe("names", () => {
  it("stays unique and valid far beyond the basic list", () => {
    const names = [...RPS];
    while (names.length < 701) names.push(randomMoveName(names));
    expect(validateNames(names)).toEqual([]);
  });

  it("has an icon for any name", () => {
    expect(moveIcon("Shadow Fire")).toBe("🔥");
    expect(moveIcon("xylo")).toBe("X");
  });
});
