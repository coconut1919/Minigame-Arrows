import type { ArrowColor, ArrowTile, Direction, GameState, Level, MoveResult, Snapshot } from "./types";

const directionVector: Record<Direction, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  right: { dx: 1, dy: 0 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 }
};

export function createGameState(level: Level): GameState {
  return evaluateState({
    level,
    arrows: cloneArrows(level.arrows),
    waiting: [],
    gateIndex: 0,
    moveCount: 0,
    bonusSlots: 0,
    history: [],
    status: "playing",
    message: "点击路径畅通的箭头，让它们按闸机颜色通过。"
  });
}

export function currentGateColor(state: GameState): ArrowColor | undefined {
  return state.level.gateQueue[state.gateIndex];
}

export function waitingCapacity(state: GameState): number {
  return state.level.waitingSlots + state.bonusSlots;
}

export function getVisibleArrows(arrows: ArrowTile[]): ArrowTile[] {
  const byCell = new Map<string, ArrowTile>();

  for (const arrow of arrows) {
    const key = cellKey(arrow.x, arrow.y);
    const current = byCell.get(key);

    if (!current || arrow.layer > current.layer) {
      byCell.set(key, arrow);
    }
  }

  return [...byCell.values()].sort((a, b) => a.y - b.y || a.x - b.x || b.layer - a.layer);
}

export function canArrowExit(state: GameState, arrowId: string): boolean {
  const visibleArrows = getVisibleArrows(state.arrows);
  const arrow = visibleArrows.find((item) => item.id === arrowId);

  if (!arrow) {
    return false;
  }

  const blockers = visibleArrows.filter((item) => item.id !== arrow.id);
  const vector = directionVector[arrow.direction];
  let x = arrow.x + vector.dx;
  let y = arrow.y + vector.dy;

  while (x >= 0 && x < state.level.size.cols && y >= 0 && y < state.level.size.rows) {
    if (blockers.some((item) => item.x === x && item.y === y)) {
      return false;
    }

    x += vector.dx;
    y += vector.dy;
  }

  return true;
}

export function moveArrow(state: GameState, arrowId: string): MoveResult {
  if (state.status !== "playing") {
    return { state, changed: false, reason: "关卡已结束" };
  }

  const visibleArrow = getVisibleArrows(state.arrows).find((arrow) => arrow.id === arrowId);

  if (!visibleArrow) {
    return { state: withMessage(state, "这个箭头还在队列后面，前面的箭头离开后才会露出。"), changed: false };
  }

  if (!canArrowExit(state, arrowId)) {
    return { state: withMessage(state, "前方被挡住了，先放行其他箭头。"), changed: false };
  }

  const gateColor = currentGateColor(state);
  const snapshot = toSnapshot(state);
  let next: GameState = {
    ...state,
    arrows: state.arrows.filter((arrow) => arrow.id !== arrowId),
    waiting: state.waiting,
    history: [...state.history, snapshot],
    moveCount: state.moveCount + 1,
    highlightedArrowId: undefined
  };

  if (visibleArrow.color === gateColor) {
    next = {
      ...next,
      gateIndex: next.gateIndex + 1,
      message: "通行成功，闸机切到下一种颜色。"
    };
  } else {
    if (state.waiting.length >= waitingCapacity(state)) {
      return { state: withMessage(state, "等待区满了，不能再临时停靠。"), changed: false };
    }

    next = {
      ...next,
      waiting: [...state.waiting, visibleArrow],
      message: "颜色暂时不匹配，先放入等待区。"
    };
  }

  next = releaseWaitingArrows(next);
  next = evaluateState(next);

  return { state: next, changed: true };
}

export function findHintArrowId(state: GameState): string | undefined {
  const visibleArrows = getVisibleArrows(state.arrows).filter((arrow) => canArrowExit(state, arrow.id));
  const gateColor = currentGateColor(state);
  const directMatch = visibleArrows.find((arrow) => arrow.color === gateColor);

  if (directMatch) {
    return directMatch.id;
  }

  if (state.waiting.length < waitingCapacity(state)) {
    return visibleArrows[0]?.id;
  }

  return undefined;
}

export function requestHint(state: GameState): GameState {
  const hintId = findHintArrowId(state);

  if (!hintId) {
    return withMessage(state, "暂时没有安全提示，可以尝试撤回或续关。");
  }

  return {
    ...state,
    highlightedArrowId: hintId,
    message: "已高亮一个推荐放行的箭头。"
  };
}

export function undoMove(state: GameState, steps = 1): GameState {
  if (state.history.length === 0) {
    return withMessage(state, "还没有可以撤回的操作。");
  }

  const clampedSteps = Math.min(steps, state.history.length);
  const snapshot = state.history[state.history.length - clampedSteps];
  const history = state.history.slice(0, state.history.length - clampedSteps);

  return evaluateState({
    ...state,
    ...cloneSnapshot(snapshot),
    history,
    status: "playing",
    highlightedArrowId: undefined,
    message: clampedSteps === 1 ? "已撤回上一步。" : "已回退到更安全的位置。"
  });
}

export function addBonusWaitingSlot(state: GameState): GameState {
  if (state.bonusSlots >= 1) {
    return withMessage(state, "本关已经领取过额外等待位。");
  }

  return evaluateState({
    ...state,
    bonusSlots: state.bonusSlots + 1,
    status: "playing",
    message: "本关等待区 +1。"
  });
}

export function continueAfterAd(state: GameState): GameState {
  if (state.history.length === 0) {
    return addBonusWaitingSlot(state);
  }

  return undoMove(state, 2);
}

export function countHiddenLayers(state: GameState, arrow: ArrowTile): number {
  return state.arrows.filter((item) => item.x === arrow.x && item.y === arrow.y && item.layer < arrow.layer).length;
}

function releaseWaitingArrows(state: GameState): GameState {
  let gateIndex = state.gateIndex;
  let waiting = [...state.waiting];
  let released = 0;
  let currentColor = state.level.gateQueue[gateIndex];
  let matchIndex = waiting.findIndex((arrow) => arrow.color === currentColor);

  while (currentColor && matchIndex >= 0) {
    waiting = waiting.filter((_, index) => index !== matchIndex);
    gateIndex += 1;
    released += 1;
    currentColor = state.level.gateQueue[gateIndex];
    matchIndex = waiting.findIndex((arrow) => arrow.color === currentColor);
  }

  if (released === 0) {
    return state;
  }

  return {
    ...state,
    gateIndex,
    waiting,
    message: released > 1 ? `等待区连锁放行 ${released} 个箭头。` : "等待区箭头自动通行。"
  };
}

function evaluateState(state: GameState): GameState {
  if (state.arrows.length === 0 && state.waiting.length === 0 && state.gateIndex >= state.level.gateQueue.length) {
    return {
      ...state,
      status: "won",
      highlightedArrowId: undefined,
      message: "全部放行完成！"
    };
  }

  if (state.waiting.length >= waitingCapacity(state) && !hasDirectGateMove(state)) {
    return {
      ...state,
      status: "failed",
      highlightedArrowId: undefined,
      message: "等待区已满，当前闸机颜色没有可通行箭头。"
    };
  }

  return {
    ...state,
    status: "playing"
  };
}

function hasDirectGateMove(state: GameState): boolean {
  const gateColor = currentGateColor(state);

  if (!gateColor) {
    return false;
  }

  return getVisibleArrows(state.arrows).some((arrow) => arrow.color === gateColor && canArrowExit(state, arrow.id));
}

function withMessage(state: GameState, message: string): GameState {
  return {
    ...state,
    message
  };
}

function toSnapshot(state: GameState): Snapshot {
  return {
    arrows: cloneArrows(state.arrows),
    waiting: cloneArrows(state.waiting),
    gateIndex: state.gateIndex,
    moveCount: state.moveCount,
    bonusSlots: state.bonusSlots
  };
}

function cloneSnapshot(snapshot: Snapshot): Snapshot {
  return {
    ...snapshot,
    arrows: cloneArrows(snapshot.arrows),
    waiting: cloneArrows(snapshot.waiting)
  };
}

function cloneArrows(arrows: ArrowTile[]): ArrowTile[] {
  return arrows.map((arrow) => ({ ...arrow }));
}

function cellKey(x: number, y: number): string {
  return `${x}:${y}`;
}
