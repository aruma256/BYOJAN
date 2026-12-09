import { describe, expect, it } from "vitest";
import { cpuChoice } from "./cpu";
import { applyChoices, applyRons, phaseOf, startRound, type Choice } from "./round";

describe("cpu", () => {
  it.each(["weak", "strong"] as const)("%s CPUs can finish a round", (level) => {
    let r = startRound(Math.random);
    while (phaseOf(r) !== "over") {
      if (phaseOf(r) === "choose") {
        const choices: Choice[] = r.players.map((_, seat) => cpuChoice(r, seat, level, Math.random));
        r = applyChoices(r, choices);
      } else {
        r = applyRons(r, [null, null, null]);
      }
    }
    expect(r.result).not.toBeNull();
  });

  it("strong CPU wins more often than weak CPU", () => {
    const wins = { weak: 0, strong: 0 };
    for (let game = 0; game < 300; game++) {
      let r = startRound(Math.random);
      const levels = ["weak", "strong", game % 2 ? "weak" : "strong"] as const;
      while (phaseOf(r) === "choose") {
        r = applyChoices(r, r.players.map((_, seat) => cpuChoice(r, seat, levels[seat], Math.random)));
        if (phaseOf(r) === "ron") r = applyRons(r, [null, null, null]);
      }
      for (const w of r.result!.wins) if (w.seat < 2) wins[levels[w.seat]]++;
    }
    expect(wins.strong).toBeGreaterThan(wins.weak);
  });
});
