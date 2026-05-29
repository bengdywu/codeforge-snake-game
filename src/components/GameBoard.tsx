import { useRef, useEffect } from 'react';
import { Position, CELL_SIZE, GRID_WIDTH, GRID_HEIGHT } from '../types/game';

interface GameBoardProps {
  snake: Position[];
  food: Position;
  gameOver: boolean;
}

/** 将 HSL 转为 CSS 颜色字符串 */
function hslToCss(h: number, s: number, l: number): string {
  return `hsl(${h}, ${s}%, ${l}%)`;
}

/** 绘制蛇身 */
function drawSnake(ctx: CanvasRenderingContext2D, snake: Position[]): void {
  const len: number = snake.length;

  snake.forEach((segment, index) => {
    const progress: number = len > 1 ? index / (len - 1) : 0;

    // 渐变色：蛇头亮绿 → 蛇尾深绿
    const hue: number = 120;
    const saturation: number = 70 + Math.floor(30 * (1 - progress));
    const lightness: number = 55 + Math.floor(20 * (1 - progress));
    const color: string = hslToCss(hue, saturation, lightness);

    const x: number = segment.x * CELL_SIZE;
    const y: number = segment.y * CELL_SIZE;
    const padding: number = 1;

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x + padding, y + padding, CELL_SIZE - padding * 2, CELL_SIZE - padding * 2, 4);
    ctx.fill();

    // 蛇头加亮边
    if (index === 0) {
      ctx.strokeStyle = hslToCss(hue, saturation, lightness + 15);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x + padding, y + padding, CELL_SIZE - padding * 2, CELL_SIZE - padding * 2, 4);
      ctx.stroke();
    }
  });
}

/** 绘制食物（带动画时间参数） */
function drawFood(ctx: CanvasRenderingContext2D, food: Position, frame: number): void {
  const x: number = food.x * CELL_SIZE + CELL_SIZE / 2;
  const y: number = food.y * CELL_SIZE + CELL_SIZE / 2;

  // 脉冲缩放
  const pulse: number = 1 + 0.1 * Math.sin(frame * 0.1);
  const radius: number = (CELL_SIZE / 2 - 2) * pulse;

  // 光晕
  const glowGradient: CanvasGradient = ctx.createRadialGradient(x, y, radius * 0.5, x, y, radius * 1.8);
  glowGradient.addColorStop(0, 'rgba(255, 23, 68, 0.4)');
  glowGradient.addColorStop(1, 'rgba(255, 23, 68, 0)');

  ctx.fillStyle = glowGradient;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.8, 0, Math.PI * 2);
  ctx.fill();

  // 主体
  const foodGradient: CanvasGradient = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.3, 0, x, y, radius);
  foodGradient.addColorStop(0, '#ff5252');
  foodGradient.addColorStop(1, '#d50000');

  ctx.fillStyle = foodGradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  // 高光
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.arc(x - radius * 0.25, y - radius * 0.3, radius * 0.35, 0, Math.PI * 2);
  ctx.fill();
}

/** 绘制网格背景 */
function drawGrid(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 0.5;

  for (let x: number = 0; x <= GRID_WIDTH; x++) {
    ctx.beginPath();
    ctx.moveTo(x * CELL_SIZE, 0);
    ctx.lineTo(x * CELL_SIZE, height);
    ctx.stroke();
  }

  for (let y: number = 0; y <= GRID_HEIGHT; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * CELL_SIZE);
    ctx.lineTo(width, y * CELL_SIZE);
    ctx.stroke();
  }
}

export default function GameBoard({ snake, food, gameOver }: GameBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<number>(0);
  const animRef = useRef<number | null>(null);

  const width: number = GRID_WIDTH * CELL_SIZE;
  const height: number = GRID_HEIGHT * CELL_SIZE;

  useEffect(() => {
    const canvas: HTMLCanvasElement | null = canvasRef.current;
    if (canvas === null) return;

    const ctx: CanvasRenderingContext2D | null = canvas.getContext('2d');
    if (ctx === null) return;

    const render = (): void => {
      frameRef.current++;

      // 清除画布
      ctx.clearRect(0, 0, width, height);

      // 背景
      ctx.fillStyle = '#12122a';
      ctx.fillRect(0, 0, width, height);

      // 网格
      drawGrid(ctx, width, height);

      // 食物
      drawFood(ctx, food, frameRef.current);

      // 蛇
      drawSnake(ctx, snake);

      // 游戏结束遮罩
      if (gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 28px "Segoe UI", Roboto, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('游戏结束', width / 2, height / 2 - 10);
        ctx.font = '14px "Segoe UI", Roboto, sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.fillText('按方向键或点击「开始」重新游戏', width / 2, height / 2 + 25);
      }

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);

    return () => {
      if (animRef.current !== null) {
        cancelAnimationFrame(animRef.current);
        animRef.current = null;
      }
    };
  }, [snake, food, gameOver, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{
        width: 'min(100%, 500px)',
        height: 'auto',
        aspectRatio: `${width} / ${height}`,
        borderRadius: '8px',
        border: '2px solid rgba(255,255,255,0.1)',
        display: 'block',
        margin: '0 auto',
        imageRendering: 'pixelated',
      }}
    />
  );
}
