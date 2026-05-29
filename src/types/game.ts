/** 游戏常量 */
export const CELL_SIZE: number = 20;
export const GRID_WIDTH: number = 25;
export const GRID_HEIGHT: number = 25;
export const BASE_SPEED: number = 150;
export const MIN_SPEED: number = 50;
export const SPEED_DECREMENT: number = 4;

/** 方向枚举 */
export enum Direction {
  UP = 'UP',
  DOWN = 'DOWN',
  LEFT = 'LEFT',
  RIGHT = 'RIGHT',
}

/** 坐标位置 */
export interface Position {
  x: number;
  y: number;
}

/** 游戏状态 */
export type GameState = 'IDLE' | 'PLAYING' | 'GAME_OVER';

/** 游戏数据 */
export interface GameData {
  snake: Position[];
  food: Position;
  direction: Direction;
  score: number;
  highScore: number;
  gameState: GameState;
  speed: number;
}

/** 方向键映射 */
export const DIRECTION_VECTORS: Record<Direction, Position> = {
  [Direction.UP]: { x: 0, y: -1 },
  [Direction.DOWN]: { x: 0, y: 1 },
  [Direction.LEFT]: { x: -1, y: 0 },
  [Direction.RIGHT]: { x: 1, y: 0 },
};

/** 相反方向映射 */
export const OPPOSITE_DIRECTIONS: Record<Direction, Direction> = {
  [Direction.UP]: Direction.DOWN,
  [Direction.DOWN]: Direction.UP,
  [Direction.LEFT]: Direction.RIGHT,
  [Direction.RIGHT]: Direction.LEFT,
};

/** 键盘方向键映射 */
export const KEY_DIRECTION_MAP: Record<string, Direction> = {
  ArrowUp: Direction.UP,
  ArrowDown: Direction.DOWN,
  ArrowLeft: Direction.LEFT,
  ArrowRight: Direction.RIGHT,
  w: Direction.UP,
  W: Direction.UP,
  s: Direction.DOWN,
  S: Direction.DOWN,
  a: Direction.LEFT,
  A: Direction.LEFT,
  d: Direction.RIGHT,
  D: Direction.RIGHT,
};
