import { Direction } from '../types/game';

interface GameControlsProps {
  onDirectionChange: (dir: Direction) => void;
}

/** 方向按钮配置 */
interface DirButton {
  dir: Direction;
  label: string;
  symbol: string;
  gridArea: string;
}

const DIR_BUTTONS: DirButton[] = [
  { dir: Direction.UP, label: '上', symbol: '▲', gridArea: 'up' },
  { dir: Direction.LEFT, label: '左', symbol: '◀', gridArea: 'left' },
  { dir: Direction.DOWN, label: '下', symbol: '▼', gridArea: 'down' },
  { dir: Direction.RIGHT, label: '右', symbol: '▶', gridArea: 'right' },
];

export default function GameControls({ onDirectionChange }: GameControlsProps) {
  const handleTouch = (dir: Direction) => (e: React.MouseEvent | React.TouchEvent): void => {
    e.preventDefault();
    onDirectionChange(dir);
  };

  return (
    <div
      className="game-controls"
      style={{
        display: 'grid',
        gridTemplateAreas: `
          ". up ."
          "left . right"
          ". down ."
        `,
        gridTemplateColumns: '60px 60px 60px',
        gridTemplateRows: '60px 60px 60px',
        gap: '6px',
        justifyContent: 'center',
        marginTop: '16px',
        userSelect: 'none',
        touchAction: 'manipulation',
      }}
      aria-label="方向控制"
    >
      {DIR_BUTTONS.map((btn) => (
        <button
          key={btn.dir}
          onClick={handleTouch(btn.dir)}
          onTouchStart={handleTouch(btn.dir)}
          aria-label={btn.label}
          style={{
            gridArea: btn.gridArea,
            backgroundColor: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: '12px',
            color: '#ffffff',
            fontSize: '22px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background-color 0.15s, transform 0.1s',
            WebkitTapHighlightColor: 'transparent',
          }}
          onMouseDown={(e) => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'rgba(255,255,255,0.18)';
            (e.currentTarget as HTMLButtonElement).style.transform = 'scale(0.92)';
          }}
          onMouseUp={(e) => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'rgba(255,255,255,0.08)';
            (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'rgba(255,255,255,0.08)';
            (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)';
          }}
        >
          {btn.symbol}
        </button>
      ))}
    </div>
  );
}
