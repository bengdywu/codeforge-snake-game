import { useState, useCallback, useRef, useEffect } from 'react';
import {
  Direction,
  Position,
  GameState,
  GRID_WIDTH,
  GRID_HEIGHT,
  BASE_SPEED,
  MIN_SPEED,
  SPEED_DECREMENT,
  DIRECTION_VECTORS,
  OPPOSITE_DIRECTIONS,
  KEY_DIRECTION_MAP,
} from '../types/game';

const HIGH_SCORE_KEY: string = 'snake-game-high-score';

/** 生成蛇的初始位置（水平居中，3 节） */
function createInitialSnake(): Position[] {
  const centerX: number = Math.floor(GRID_WIDTH / 2);
  const centerY: number = Math.floor(GRID_HEIGHT / 2);
  return [
    { x: centerX, y: centerY },
    { x: centerX - 1, y: centerY },
    { x: centerX - 2, y: centerY },
  ];
}

/** 在排除列表中随机生成食物坐标 */
function generateFood(snake: Position[]): Position {
  const occupied: Set<string> = new Set(snake.map((p) => `${p.x},${p.y}`));
  const available: Position[] = [];

  for (let x: number = 0; x < GRID_WIDTH; x++) {
    for (let y: number = 0; y < GRID_HEIGHT; y++) {
      if (!occupied.has(`${x},${y}`)) {
        available.push({ x, y });
      }
    }
  }

  if (available.length === 0) {
    return { x: 0, y: 0 };
  }

  return available[Math.floor(Math.random() * available.length)];
}

/** 检测是否撞墙 */
function isOutOfBounds(pos: Position): boolean {
  return pos.x < 0 || pos.x >= GRID_WIDTH || pos.y < 0 || pos.y >= GRID_HEIGHT;
}

/** 检测是否撞自身 */
function isCollidingWithSelf(head: Position, body: Position[]): boolean {
  return body.some((seg) => seg.x === head.x && seg.y === head.y);
}

/** 计算速度（毫秒） */
function calculateSpeed(score: number): number {
  return Math.max(MIN_SPEED, BASE_SPEED - score * SPEED_DECREMENT);
}

/** 读取 localStorage 最高分 */
function loadHighScore(): number {
  try {
    const stored: string | null = localStorage.getItem(HIGH_SCORE_KEY);
    if (stored !== null) {
      const parsed: number = parseInt(stored, 10);
      return isNaN(parsed) ? 0 : parsed;
    }
  } catch {
    // localStorage 不可用时静默忽略
  }
  return 0;
}

/** 保存最高分到 localStorage */
function saveHighScore(score: number): void {
  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(score));
  } catch {
    // localStorage 不可用时静默忽略
  }
}

export function useSnakeGame() {
  const [snake, setSnake] = useState<Position[]>(createInitialSnake);
  const [food, setFood] = useState<Position>(() => generateFood(createInitialSnake()));
  const [direction, setDirection] = useState<Direction>(Direction.RIGHT);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(loadHighScore);
  const [gameState, setGameState] = useState<GameState>('IDLE');

  // 用 ref 存最新的方向，避免闭包问题
  const directionRef = useRef<Direction>(direction);
  const gameStateRef = useRef<GameState>('IDLE');
  const gameLoopRef = useRef<number | null>(null);
  const pendingDirectionRef = useRef<Direction | null>(null);

  // 同步 ref
  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  /** 核心游戏步进 */
  const step = useCallback(() => {
    setSnake((prevSnake) => {
      // 处理待处理的方向变更
      if (pendingDirectionRef.current !== null) {
        const pending: Direction = pendingDirectionRef.current;
        const current: Direction = directionRef.current;
        if (pending !== OPPOSITE_DIRECTIONS[current]) {
          directionRef.current = pending;
          setDirection(pending);
        }
        pendingDirectionRef.current = null;
      }

      const currentDir: Direction = directionRef.current;
      const vector: Position = DIRECTION_VECTORS[currentDir];
      const head: Position = prevSnake[0];
      const newHead: Position = { x: head.x + vector.x, y: head.y + vector.y };

      // 碰墙检测
      if (isOutOfBounds(newHead)) {
        setGameState('GAME_OVER');
        return prevSnake;
      }

      // 碰自身检测（排除尾部，因为尾部即将移动）
      const bodyToCheck: Position[] = prevSnake.slice(0, -1);
      if (isCollidingWithSelf(newHead, bodyToCheck)) {
        setGameState('GAME_OVER');
        return prevSnake;
      }

      // 吃到了食物
      if (newHead.x === food.x && newHead.y === food.y) {
        const newSnake: Position[] = [newHead, ...prevSnake];
        setScore((s) => {
          const ns: number = s + 10;
          setHighScore((hs) => {
            if (ns > hs) {
              saveHighScore(ns);
              return ns;
            }
            return hs;
          });
          return ns;
        });
        setFood(generateFood(newSnake));
        return newSnake;
      }

      // 正常移动：去掉尾部
      return [newHead, ...prevSnake.slice(0, -1)];
    });
  }, [food, score]);

  /** 启动/停止游戏循环 */
  useEffect(() => {
    if (gameState !== 'PLAYING') {
      if (gameLoopRef.current !== null) {
        clearInterval(gameLoopRef.current);
        gameLoopRef.current = null;
      }
      return;
    }

    const speed: number = calculateSpeed(score);
    gameLoopRef.current = window.setInterval(step, speed);

    return () => {
      if (gameLoopRef.current !== null) {
        clearInterval(gameLoopRef.current);
        gameLoopRef.current = null;
      }
    };
  }, [gameState, score, step]);

  /** 键盘事件 */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      const newDir: Direction | undefined = KEY_DIRECTION_MAP[e.key];
      if (newDir === undefined) return;

      e.preventDefault();

      if (gameStateRef.current === 'IDLE') {
        directionRef.current = newDir;
        setDirection(newDir);
        setGameState('PLAYING');
        return;
      }

      if (gameStateRef.current !== 'PLAYING') return;

      const currentDir: Direction = directionRef.current;
      if (newDir === OPPOSITE_DIRECTIONS[currentDir]) return;
      if (newDir === currentDir) return;

      directionRef.current = newDir;
      setDirection(newDir);
      pendingDirectionRef.current = null;
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  /** 改变方向（供虚拟按键调用） */
  const changeDirection = useCallback((newDir: Direction): void => {
    if (gameStateRef.current === 'IDLE') {
      directionRef.current = newDir;
      setDirection(newDir);
      setGameState('PLAYING');
      return;
    }

    if (gameStateRef.current !== 'PLAYING') return;

    const currentDir: Direction = directionRef.current;
    if (newDir === OPPOSITE_DIRECTIONS[currentDir]) return;
    if (newDir === currentDir) return;

    pendingDirectionRef.current = newDir;
  }, []);

  /** 开始/重新开始游戏 */
  const startGame = useCallback((): void => {
    const initialSnake: Position[] = createInitialSnake();
    setSnake(initialSnake);
    setFood(generateFood(initialSnake));
    setDirection(Direction.RIGHT);
    directionRef.current = Direction.RIGHT;
    setScore(0);
    setGameState('PLAYING');
    pendingDirectionRef.current = null;
  }, []);

  /** 更新最高分 */
  useEffect(() => {
    if (gameState === 'GAME_OVER' && score > highScore) {
      const newHigh: number = score;
      setHighScore(newHigh);
      saveHighScore(newHigh);
    }
  }, [gameState, score, highScore]);

  return {
    snake,
    food,
    direction,
    score,
    highScore,
    gameState,
    changeDirection,
    startGame,
  };
}
