export type Direction = "up" | "right" | "down" | "left";

export type ArrowColor = "blue" | "red" | "yellow" | "green";

export type GameStatus = "playing" | "won" | "failed";

export interface BoardSize {
  rows: number;
  cols: number;
}

export interface ArrowTile {
  id: string;
  x: number;
  y: number;
  direction: Direction;
  color: ArrowColor;
  layer: number;
}

export interface Level {
  id: number;
  name: string;
  size: BoardSize;
  gateQueue: ArrowColor[];
  waitingSlots: number;
  arrows: ArrowTile[];
}

export interface Snapshot {
  arrows: ArrowTile[];
  waiting: ArrowTile[];
  gateIndex: number;
  moveCount: number;
  bonusSlots: number;
}

export interface GameState extends Snapshot {
  level: Level;
  history: Snapshot[];
  status: GameStatus;
  message: string;
  highlightedArrowId?: string;
}

export interface MoveResult {
  state: GameState;
  changed: boolean;
  reason?: string;
}
