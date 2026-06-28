import { describe, expect, it } from "vitest";
import { canArrowExit, createGameState, getVisibleArrows, moveArrow } from "./engine";
import type { Level } from "./types";

function makeLevel(overrides: Partial<Level>): Level {
  return {
    id: 1,
    name: "测试关",
    size: { rows: 4, cols: 4 },
    waitingSlots: 1,
    gateQueue: ["blue"],
    arrows: [],
    ...overrides
  };
}

describe("game engine", () => {
  it("blocks an arrow when another visible arrow is in its path", () => {
    const state = createGameState(
      makeLevel({
        arrows: [
          { id: "a", x: 0, y: 1, direction: "right", color: "blue", layer: 0 },
          { id: "b", x: 2, y: 1, direction: "up", color: "red", layer: 0 }
        ]
      })
    );

    expect(canArrowExit(state, "a")).toBe(false);
    expect(canArrowExit(state, "b")).toBe(true);
  });

  it("passes a matching arrow through the gate and wins", () => {
    const state = createGameState(
      makeLevel({
        gateQueue: ["blue"],
        arrows: [{ id: "a", x: 0, y: 1, direction: "left", color: "blue", layer: 0 }]
      })
    );

    const result = moveArrow(state, "a");

    expect(result.changed).toBe(true);
    expect(result.state.gateIndex).toBe(1);
    expect(result.state.status).toBe("won");
  });

  it("puts a non-matching arrow into waiting and releases it later", () => {
    const state = createGameState(
      makeLevel({
        waitingSlots: 2,
        gateQueue: ["blue", "red"],
        arrows: [
          { id: "red", x: 0, y: 0, direction: "left", color: "red", layer: 0 },
          { id: "blue", x: 3, y: 0, direction: "right", color: "blue", layer: 0 }
        ]
      })
    );

    const afterWait = moveArrow(state, "red").state;
    const afterBlue = moveArrow(afterWait, "blue").state;

    expect(afterWait.waiting.map((arrow) => arrow.id)).toEqual(["red"]);
    expect(afterBlue.waiting).toEqual([]);
    expect(afterBlue.status).toBe("won");
  });

  it("rejects non-matching arrows when waiting is full", () => {
    const state = createGameState(
      makeLevel({
        waitingSlots: 1,
        gateQueue: ["blue", "red", "yellow"],
        arrows: [
          { id: "red", x: 0, y: 0, direction: "left", color: "red", layer: 0 },
          { id: "yellow", x: 3, y: 0, direction: "right", color: "yellow", layer: 0 }
        ]
      })
    );

    const afterRed = moveArrow(state, "red").state;
    const yellowResult = moveArrow(afterRed, "yellow");

    expect(afterRed.waiting).toHaveLength(1);
    expect(yellowResult.changed).toBe(false);
    expect(yellowResult.state.waiting).toHaveLength(1);
  });

  it("reveals the next layer after a stacked arrow leaves", () => {
    const state = createGameState(
      makeLevel({
        gateQueue: ["blue", "red"],
        arrows: [
          { id: "bottom", x: 0, y: 0, direction: "left", color: "red", layer: 0 },
          { id: "top", x: 0, y: 0, direction: "left", color: "blue", layer: 1 }
        ]
      })
    );

    expect(getVisibleArrows(state.arrows).map((arrow) => arrow.id)).toEqual(["top"]);

    const next = moveArrow(state, "top").state;

    expect(getVisibleArrows(next.arrows).map((arrow) => arrow.id)).toEqual(["bottom"]);
  });
});
