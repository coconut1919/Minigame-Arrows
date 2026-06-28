import type { ArrowColor, Direction, Level } from "./types";

interface LevelSeed {
  size: number;
  waitingSlots?: number;
  cells: Array<[number, number, Direction, ArrowColor]>;
  stacks?: Array<[number, number, Direction, ArrowColor, number]>;
}

const levelSeeds: LevelSeed[] = [
  {
    size: 6,
    cells: [
      [0, 1, "left", "blue"],
      [5, 1, "right", "red"],
      [2, 4, "down", "yellow"],
      [3, 4, "down", "blue"]
    ]
  },
  {
    size: 6,
    cells: [
      [0, 0, "left", "blue"],
      [5, 0, "right", "yellow"],
      [2, 2, "up", "red"],
      [3, 2, "down", "green"],
      [1, 5, "left", "blue"],
      [4, 5, "right", "red"]
    ]
  },
  {
    size: 6,
    cells: [
      [0, 2, "right", "red"],
      [2, 2, "up", "blue"],
      [5, 1, "left", "yellow"],
      [1, 4, "down", "green"],
      [4, 4, "right", "red"],
      [3, 0, "up", "blue"]
    ]
  },
  {
    size: 6,
    cells: [
      [0, 1, "left", "blue"],
      [5, 1, "right", "green"],
      [1, 3, "down", "yellow"],
      [4, 3, "up", "red"],
      [2, 5, "left", "blue"],
      [3, 5, "right", "yellow"],
      [2, 2, "up", "green"]
    ]
  },
  {
    size: 6,
    cells: [
      [0, 0, "down", "yellow"],
      [0, 4, "left", "blue"],
      [5, 0, "right", "red"],
      [5, 4, "up", "green"],
      [2, 1, "left", "blue"],
      [3, 1, "right", "yellow"],
      [2, 5, "down", "red"],
      [3, 5, "down", "green"]
    ]
  },
  {
    size: 7,
    cells: [
      [0, 1, "right", "green"],
      [2, 1, "up", "blue"],
      [6, 1, "right", "yellow"],
      [1, 3, "left", "red"],
      [5, 3, "right", "green"],
      [3, 5, "down", "blue"],
      [0, 6, "left", "yellow"],
      [6, 6, "right", "red"]
    ]
  },
  {
    size: 7,
    cells: [
      [0, 2, "right", "blue"],
      [2, 2, "up", "red"],
      [4, 2, "down", "yellow"],
      [6, 2, "left", "green"],
      [1, 5, "left", "blue"],
      [3, 5, "down", "yellow"],
      [5, 5, "right", "red"],
      [3, 0, "up", "green"]
    ]
  },
  {
    size: 7,
    cells: [
      [0, 0, "left", "green"],
      [6, 0, "right", "blue"],
      [1, 2, "down", "red"],
      [5, 2, "up", "yellow"],
      [0, 4, "left", "blue"],
      [6, 4, "right", "green"],
      [2, 6, "down", "yellow"],
      [4, 6, "down", "red"]
    ]
  },
  {
    size: 7,
    cells: [
      [0, 1, "right", "yellow"],
      [2, 1, "up", "green"],
      [4, 1, "down", "blue"],
      [6, 1, "left", "red"],
      [1, 4, "left", "yellow"],
      [3, 4, "down", "red"],
      [5, 4, "right", "green"],
      [3, 6, "down", "blue"]
    ]
  },
  {
    size: 7,
    cells: [
      [0, 2, "right", "red"],
      [2, 2, "left", "blue"],
      [4, 2, "right", "yellow"],
      [6, 2, "left", "green"],
      [1, 0, "up", "blue"],
      [5, 0, "up", "red"],
      [1, 6, "down", "yellow"],
      [5, 6, "down", "green"],
      [3, 4, "down", "blue"]
    ]
  },
  {
    size: 7,
    cells: [
      [0, 1, "left", "blue"],
      [6, 1, "right", "red"],
      [1, 3, "down", "yellow"],
      [5, 3, "up", "green"],
      [0, 5, "left", "red"],
      [6, 5, "right", "blue"],
      [3, 0, "up", "yellow"],
      [3, 6, "down", "green"],
      [2, 2, "left", "blue"]
    ]
  },
  {
    size: 7,
    cells: [
      [0, 0, "left", "green"],
      [6, 0, "right", "yellow"],
      [1, 2, "up", "red"],
      [5, 2, "down", "blue"],
      [2, 4, "left", "green"],
      [4, 4, "right", "red"],
      [0, 6, "down", "yellow"],
      [6, 6, "down", "blue"],
      [3, 3, "up", "green"]
    ]
  },
  {
    size: 8,
    cells: [
      [0, 1, "right", "blue"],
      [2, 1, "up", "yellow"],
      [5, 1, "down", "red"],
      [7, 1, "left", "green"],
      [1, 4, "left", "blue"],
      [3, 4, "down", "green"],
      [5, 4, "up", "yellow"],
      [7, 4, "right", "red"],
      [2, 7, "down", "blue"],
      [6, 7, "down", "green"]
    ]
  },
  {
    size: 8,
    cells: [
      [0, 0, "down", "red"],
      [7, 0, "down", "blue"],
      [1, 2, "left", "yellow"],
      [3, 2, "right", "green"],
      [4, 2, "left", "red"],
      [6, 2, "right", "blue"],
      [2, 5, "up", "yellow"],
      [5, 5, "down", "green"],
      [0, 7, "left", "red"],
      [7, 7, "right", "blue"]
    ]
  },
  {
    size: 8,
    cells: [
      [0, 3, "right", "green"],
      [2, 3, "left", "blue"],
      [4, 3, "right", "yellow"],
      [7, 3, "left", "red"],
      [1, 0, "up", "green"],
      [3, 0, "up", "red"],
      [5, 0, "up", "blue"],
      [2, 7, "down", "yellow"],
      [4, 7, "down", "green"],
      [6, 7, "down", "red"]
    ]
  }
];

const layeredSeeds: LevelSeed[] = [
  {
    size: 8,
    cells: [
      [0, 1, "left", "blue"],
      [7, 1, "right", "red"],
      [1, 4, "down", "yellow"],
      [6, 4, "up", "green"],
      [3, 6, "down", "red"],
      [5, 6, "right", "blue"]
    ],
    stacks: [
      [3, 3, "up", "green", 0],
      [3, 3, "right", "blue", 1],
      [4, 3, "down", "yellow", 0],
      [4, 3, "left", "red", 1]
    ]
  },
  {
    size: 8,
    cells: [
      [0, 0, "left", "yellow"],
      [7, 0, "right", "green"],
      [0, 7, "down", "blue"],
      [7, 7, "down", "red"],
      [2, 2, "up", "yellow"],
      [5, 2, "down", "blue"]
    ],
    stacks: [
      [2, 5, "left", "red", 0],
      [2, 5, "up", "green", 1],
      [5, 5, "right", "blue", 0],
      [5, 5, "down", "yellow", 1]
    ]
  },
  {
    size: 8,
    cells: [
      [0, 2, "left", "green"],
      [7, 2, "right", "blue"],
      [1, 6, "down", "red"],
      [6, 6, "down", "yellow"],
      [3, 0, "up", "green"],
      [4, 0, "up", "blue"]
    ],
    stacks: [
      [3, 3, "right", "yellow", 0],
      [3, 3, "left", "red", 1],
      [3, 3, "up", "blue", 2],
      [4, 4, "left", "green", 0],
      [4, 4, "down", "yellow", 1]
    ]
  }
];

export const levels: Level[] = [...levelSeeds, ...layeredSeeds].map((seed, index) => buildLevel(seed, index + 1));

function buildLevel(seed: LevelSeed, id: number): Level {
  const cells = seed.cells.map(([x, y, direction, color], index) => ({
    id: `L${id}-A${index + 1}`,
    x,
    y,
    direction,
    color,
    layer: 0
  }));

  const stacks =
    seed.stacks?.map(([x, y, direction, color, layer], index) => ({
      id: `L${id}-S${index + 1}`,
      x,
      y,
      direction,
      color,
      layer
    })) ?? [];

  const arrows = [...cells, ...stacks];

  return {
    id,
    name: id <= 5 ? "闸机入门" : id <= 15 ? "等待区练习" : "队列叠层",
    size: { rows: seed.size, cols: seed.size },
    waitingSlots: seed.waitingSlots ?? 3,
    arrows,
    gateQueue: buildGateQueue(arrows.map((arrow) => arrow.color), id)
  };
}

function buildGateQueue(colors: ArrowColor[], id: number): ArrowColor[] {
  const offset = id % colors.length;
  const rotated = [...colors.slice(offset), ...colors.slice(0, offset)];
  const buckets: Record<ArrowColor, ArrowColor[]> = {
    blue: [],
    red: [],
    yellow: [],
    green: []
  };

  for (const color of rotated) {
    buckets[color].push(color);
  }

  const colorOrder: ArrowColor[] = id % 2 === 0 ? ["blue", "yellow", "red", "green"] : ["blue", "red", "yellow", "green"];
  const queue: ArrowColor[] = [];

  while (queue.length < colors.length) {
    for (const color of colorOrder) {
      const next = buckets[color].shift();

      if (next) {
        queue.push(next);
      }
    }
  }

  return queue;
}
