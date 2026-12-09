import { expect, it } from "vitest";
import type { Kind } from "./game/tiles";
import { tileLabel } from "./labels";

it("shows numbers as kanji and keeps dragons", () => {
  const kinds: Kind[] = ["1", "6", "9", "白", "發", "中"];
  expect(kinds.map(tileLabel)).toEqual(["一", "六", "九", "白", "發", "中"]);
});
