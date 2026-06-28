import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Lightbulb, Plus, RotateCcw, Undo2 } from "lucide-react";
import {
  addBonusWaitingSlot,
  continueAfterAd,
  countHiddenLayers,
  createGameState,
  currentGateColor,
  findHintArrowId,
  getVisibleArrows,
  moveArrow,
  requestHint,
  undoMove,
  waitingCapacity
} from "./game/engine";
import { levels } from "./game/levels";
import type { ArrowColor, ArrowTile, Direction, GameState } from "./game/types";

const colorMeta: Record<ArrowColor, { label: string; css: string }> = {
  blue: { label: "蓝", css: "var(--blue)" },
  red: { label: "红", css: "var(--red)" },
  yellow: { label: "黄", css: "var(--yellow)" },
  green: { label: "绿", css: "var(--green)" }
};

const directionSymbol: Record<Direction, string> = {
  up: "N",
  right: "E",
  down: "S",
  left: "W"
};

function App() {
  const [levelIndex, setLevelIndex] = useState(0);
  const [game, setGame] = useState<GameState>(() => createGameState(levels[0]));
  const visibleArrows = useMemo(() => getVisibleArrows(game.arrows), [game.arrows]);
  const gateColor = currentGateColor(game);
  const completion = Math.round((game.gateIndex / game.level.gateQueue.length) * 100);

  function loadLevel(nextIndex: number) {
    const safeIndex = (nextIndex + levels.length) % levels.length;
    setLevelIndex(safeIndex);
    setGame(createGameState(levels[safeIndex]));
  }

  function handleArrowClick(arrowId: string) {
    setGame((current) => moveArrow(current, arrowId).state);
  }

  function goNextLevel() {
    loadLevel(levelIndex + 1);
  }

  return (
    <main className="app-shell">
      <section className="phone-stage" aria-label="箭头请通行可玩原型">
        <header className="game-header">
          <div>
            <h1>箭头请通行</h1>
            <p>{game.level.name}</p>
          </div>
          <div className="level-switcher" aria-label="关卡切换">
            <button type="button" onClick={() => loadLevel(levelIndex - 1)} aria-label="上一关">
              <ChevronLeft size={18} />
            </button>
            <span>第 {game.level.id} 关</span>
            <button type="button" onClick={() => loadLevel(levelIndex + 1)} aria-label="下一关">
              <ChevronRight size={18} />
            </button>
          </div>
        </header>

        <GateQueue game={game} />

        <div className="status-strip">
          <div className="traffic-light" style={{ "--active-color": gateColor ? colorMeta[gateColor].css : "var(--teal)" } as React.CSSProperties}>
            <span />
            <span />
            <span />
          </div>
          <p>{game.message}</p>
          <strong>{completion}%</strong>
        </div>

        <WaitingSlots game={game} />

        <GameBoard game={game} visibleArrows={visibleArrows} onArrowClick={handleArrowClick} />

        <Toolbar
          game={game}
          onHint={() => setGame((current) => requestHint(current))}
          onUndo={() => setGame((current) => undoMove(current))}
          onBonus={() => setGame((current) => addBonusWaitingSlot(current))}
          onRestart={() => setGame(createGameState(game.level))}
        />

        {(game.status === "won" || game.status === "failed") && (
          <ResultSheet game={game} onRestart={() => setGame(createGameState(game.level))} onContinue={() => setGame((current) => continueAfterAd(current))} onNext={goNextLevel} />
        )}
      </section>
    </main>
  );
}

interface GateQueueProps {
  game: GameState;
}

function GateQueue({ game }: GateQueueProps) {
  const upcoming = game.level.gateQueue.slice(game.gateIndex, game.gateIndex + 7);

  return (
    <section className="gate-panel" aria-label="闸机通行色队列">
      <div className="gate-label">
        <span>当前闸机</span>
        <strong>{upcoming[0] ? `${colorMeta[upcoming[0]].label}色通行` : "全部完成"}</strong>
      </div>
      <div className="gate-queue">
        {upcoming.map((color, index) => (
          <span
            className={index === 0 ? "gate-chip active" : "gate-chip"}
            key={`${color}-${game.gateIndex + index}`}
            style={{ "--chip-color": colorMeta[color].css } as React.CSSProperties}
            aria-label={`${colorMeta[color].label}色`}
          />
        ))}
      </div>
    </section>
  );
}

interface WaitingSlotsProps {
  game: GameState;
}

function WaitingSlots({ game }: WaitingSlotsProps) {
  const slots = Array.from({ length: waitingCapacity(game) }, (_, index) => game.waiting[index]);

  return (
    <section className="waiting-panel" aria-label="等待区">
      <div className="waiting-title">
        <span>等待区</span>
        <strong>
          {game.waiting.length}/{waitingCapacity(game)}
        </strong>
      </div>
      <div className="waiting-slots">
        {slots.map((arrow, index) => (
          <div className={arrow ? "waiting-slot filled" : "waiting-slot"} key={arrow?.id ?? `empty-${index}`}>
            {arrow ? <MiniArrow arrow={arrow} /> : <span className="slot-plus">+</span>}
          </div>
        ))}
      </div>
    </section>
  );
}

interface GameBoardProps {
  game: GameState;
  visibleArrows: ArrowTile[];
  onArrowClick: (arrowId: string) => void;
}

function GameBoard({ game, visibleArrows, onArrowClick }: GameBoardProps) {
  const cells = [];

  for (let y = 0; y < game.level.size.rows; y += 1) {
    for (let x = 0; x < game.level.size.cols; x += 1) {
      const arrow = visibleArrows.find((item) => item.x === x && item.y === y);
      cells.push(
        <div className="board-cell" key={`${x}:${y}`}>
          {arrow ? (
            <button
              className={game.highlightedArrowId === arrow.id ? "arrow-tile hinted" : "arrow-tile"}
              type="button"
              onClick={() => onArrowClick(arrow.id)}
              style={
                {
                  "--tile-color": colorMeta[arrow.color].css,
                  "--rotation": rotationForDirection(arrow.direction)
                } as React.CSSProperties
              }
              aria-label={`${colorMeta[arrow.color].label}色${directionSymbol[arrow.direction]}向箭头`}
            >
              <ArrowGlyph />
              {countHiddenLayers(game, arrow) > 0 && <span className="layer-badge">x{countHiddenLayers(game, arrow) + 1}</span>}
            </button>
          ) : (
            <span className="cell-dot" />
          )}
        </div>
      );
    }
  }

  return (
    <section
      className="board"
      style={{ "--cols": game.level.size.cols, "--rows": game.level.size.rows } as React.CSSProperties}
      aria-label="箭头棋盘"
    >
      {cells}
    </section>
  );
}

interface ToolbarProps {
  game: GameState;
  onHint: () => void;
  onUndo: () => void;
  onBonus: () => void;
  onRestart: () => void;
}

function Toolbar({ game, onHint, onUndo, onBonus, onRestart }: ToolbarProps) {
  const hintAvailable = Boolean(findHintArrowId(game));

  return (
    <footer className="toolbar" aria-label="道具栏">
      <button type="button" onClick={onHint} disabled={!hintAvailable && game.status !== "playing"}>
        <Lightbulb size={18} />
        <span>提示</span>
      </button>
      <button type="button" onClick={onUndo} disabled={game.history.length === 0}>
        <Undo2 size={18} />
        <span>撤回</span>
      </button>
      <button type="button" onClick={onBonus} disabled={game.bonusSlots >= 1}>
        <Plus size={18} />
        <span>+1</span>
      </button>
      <button type="button" onClick={onRestart}>
        <RotateCcw size={18} />
        <span>重来</span>
      </button>
    </footer>
  );
}

interface ResultSheetProps {
  game: GameState;
  onRestart: () => void;
  onContinue: () => void;
  onNext: () => void;
}

function ResultSheet({ game, onRestart, onContinue, onNext }: ResultSheetProps) {
  const won = game.status === "won";

  return (
    <div className="result-sheet" role="dialog" aria-modal="true" aria-label={won ? "通关结果" : "失败结果"}>
      <div className="result-card">
        <span className={won ? "result-mark win" : "result-mark fail"}>{won ? "✓" : "!"}</span>
        <h2>{won ? "通行完成" : "等待区堵住了"}</h2>
        <p>{won ? `用了 ${game.moveCount} 步完成本关。` : "模拟激励视频后可以回退两步继续挑战。"}</p>
        <div className="result-actions">
          {won ? (
            <button type="button" onClick={onNext}>
              下一关
            </button>
          ) : (
            <button type="button" onClick={onContinue}>
              续关
            </button>
          )}
          <button type="button" className="ghost" onClick={onRestart}>
            重来
          </button>
        </div>
      </div>
    </div>
  );
}

function MiniArrow({ arrow }: { arrow: ArrowTile }) {
  return (
    <span
      className="mini-arrow"
      style={
        {
          "--tile-color": colorMeta[arrow.color].css,
          "--rotation": rotationForDirection(arrow.direction)
        } as React.CSSProperties
      }
    >
      <ArrowGlyph />
    </span>
  );
}

function ArrowGlyph() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M27.9 7.2 43.8 23.1a1.9 1.9 0 0 1 0 2.8L27.9 41.8a2 2 0 0 1-3.4-1.4v-8.2H7.2a2 2 0 0 1-2-2V18.8a2 2 0 0 1 2-2h17.3V8.6a2 2 0 0 1 3.4-1.4Z" />
    </svg>
  );
}

function rotationForDirection(direction: Direction): string {
  const rotation: Record<Direction, string> = {
    right: "0deg",
    down: "90deg",
    left: "180deg",
    up: "270deg"
  };

  return rotation[direction];
}

export default App;
