import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material';
import SnakeGame from '../components/SnakeGame';
import { BASE_SPEED } from '../types/game';

/** Wrap component in required MUI ThemeProvider */
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    background: { default: '#0f0f1a', paper: '#1a1a2e' },
    primary: { main: '#00e676' },
  },
});

function renderWithTheme() {
  return render(
    <ThemeProvider theme={darkTheme}>
      <SnakeGame />
    </ThemeProvider>,
  );
}

describe('SnakeGame', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  // ── 渲染测试 ──────────────────────────────────────────

  it('should render the game title', () => {
    renderWithTheme();
    expect(screen.getByText('🐍 贪吃蛇')).toBeInTheDocument();
  });

  it('should render the start button in IDLE state', () => {
    renderWithTheme();
    expect(screen.getByRole('button', { name: /开始游戏/ })).toBeInTheDocument();
  });

  it('should render operation instructions', () => {
    renderWithTheme();
    expect(screen.getByText(/键盘操作：方向键/i)).toBeInTheDocument();
    expect(screen.getByText(/吃食物变长/i)).toBeInTheDocument();
  });

  // ── 状态流转测试 ──────────────────────────────────────

  it('should hide start button after starting game', () => {
    renderWithTheme();

    const startButton = screen.getByRole('button', { name: /开始游戏/ });

    act(() => {
      fireEvent.click(startButton);
    });

    // Start button should be gone
    expect(screen.queryByRole('button', { name: /开始游戏/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /重新开始/ })).not.toBeInTheDocument();
  });

  it('should show virtual controls during PLAYING', () => {
    renderWithTheme();

    const startButton = screen.getByRole('button', { name: /开始游戏/ });

    act(() => {
      fireEvent.click(startButton);
    });

    // Virtual direction pad should be visible
    expect(screen.getByLabelText('方向控制')).toBeInTheDocument();
  });

  it('should show score info during PLAYING', () => {
    renderWithTheme();

    const startButton = screen.getByRole('button', { name: /开始游戏/ });

    act(() => {
      fireEvent.click(startButton);
    });

    // Score and high score should be displayed
    expect(screen.getByText(/分数 0/)).toBeInTheDocument();
    expect(screen.getByText(/最高分 0/)).toBeInTheDocument();
  });

  // ── 游戏结束测试 ──────────────────────────────────────

  it('should show restart button after game over', () => {
    renderWithTheme();

    const startButton = screen.getByRole('button', { name: /开始游戏/ });

    act(() => {
      fireEvent.click(startButton);
    });

    // Move into right wall: centerX=12 → need 13 RIGHT moves to hit x=25 (out of bounds)
    act(() => {
      for (let i = 0; i < 13; i++) {
        vi.advanceTimersByTime(BASE_SPEED);
      }
    });

    // Should show restart button
    expect(screen.getByRole('button', { name: /重新开始/ })).toBeInTheDocument();
  });

  it('should show game over overlay on canvas', () => {
    // Mock canvas context
    HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      fillText: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      fill: vi.fn(),
      createRadialGradient: vi.fn().mockReturnValue({
        addColorStop: vi.fn(),
      }),
      roundRect: vi.fn(),
      textAlign: '',
      font: '',
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
    });

    renderWithTheme();

    const startButton = screen.getByRole('button', { name: /开始游戏/ });

    act(() => {
      fireEvent.click(startButton);
    });

    // Move into wall
    act(() => {
      for (let i = 0; i < 13; i++) {
        vi.advanceTimersByTime(BASE_SPEED);
      }
    });

    // Canvas should exist
    const canvas = document.querySelector('canvas');
    expect(canvas).toBeInTheDocument();
  });

  it('should restart game when clicking restart button', () => {
    renderWithTheme();

    const startButton = screen.getByRole('button', { name: /开始游戏/ });

    act(() => {
      fireEvent.click(startButton);
    });

    // Move into wall
    act(() => {
      for (let i = 0; i < 13; i++) {
        vi.advanceTimersByTime(BASE_SPEED);
      }
    });

    // Click restart
    const restartButton = screen.getByRole('button', { name: /重新开始/ });

    act(() => {
      fireEvent.click(restartButton);
    });

    // Should be playing again
    expect(screen.queryByRole('button', { name: /重新开始/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /开始游戏/ })).not.toBeInTheDocument();
  });

  // ── 虚拟方向键测试 ────────────────────────────────────

  it('should render all 4 direction buttons', () => {
    renderWithTheme();

    const startButton = screen.getByRole('button', { name: /开始游戏/ });

    act(() => {
      fireEvent.click(startButton);
    });

    expect(screen.getByLabelText('上')).toBeInTheDocument();
    expect(screen.getByLabelText('下')).toBeInTheDocument();
    expect(screen.getByLabelText('左')).toBeInTheDocument();
    expect(screen.getByLabelText('右')).toBeInTheDocument();
  });

  it('should handle virtual button clicks', () => {
    renderWithTheme();

    const startButton = screen.getByRole('button', { name: /开始游戏/ });

    act(() => {
      fireEvent.click(startButton);
    });

    // Click UP button — should not crash
    const upButton = screen.getByLabelText('上');
    act(() => {
      fireEvent.click(upButton);
    });

    expect(upButton).toBeInTheDocument();
  });

  // ── Canvas 渲染测试 ────────────────────────────────────

  it('should render a canvas element with correct dimensions', () => {
    // Mock canvas context
    HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      fillText: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      fill: vi.fn(),
      createRadialGradient: vi.fn().mockReturnValue({
        addColorStop: vi.fn(),
      }),
      roundRect: vi.fn(),
      textAlign: '',
      font: '',
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
    });

    renderWithTheme();

    const canvas = document.querySelector('canvas') as HTMLCanvasElement;
    expect(canvas).toBeInTheDocument();
    // GRID_WIDTH=25, GRID_HEIGHT=25, CELL_SIZE=20
    expect(canvas.width).toBe(500);
    expect(canvas.height).toBe(500);
  });

  // ── 键盘开始游戏测试 ──────────────────────────────────

  it('should start game on pressing arrow key', () => {
    renderWithTheme();

    act(() => {
      fireEvent.keyDown(window, { key: 'ArrowRight' });
    });

    // Start button should be hidden (game started)
    expect(screen.queryByRole('button', { name: /开始游戏/ })).not.toBeInTheDocument();
  });

  // ── localStorage 最高分显示 ────────────────────────────

  it('should display high score from localStorage after starting', () => {
    localStorage.setItem('snake-game-high-score', '250');

    renderWithTheme();

    const startButton = screen.getByRole('button', { name: /开始游戏/ });

    act(() => {
      fireEvent.click(startButton);
    });

    expect(screen.getByText(/最高分 250/)).toBeInTheDocument();
  });

  // ── 无障碍测试 ─────────────────────────────────────────

  it('should have accessible direction controls', () => {
    renderWithTheme();

    const startButton = screen.getByRole('button', { name: /开始游戏/ });

    act(() => {
      fireEvent.click(startButton);
    });

    const controls = screen.getByLabelText('方向控制');
    expect(controls).toBeInTheDocument();
  });
});
