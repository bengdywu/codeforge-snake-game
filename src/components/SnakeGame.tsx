import { Button, Typography, Box } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import ReplayIcon from '@mui/icons-material/Replay';
import { useSnakeGame } from '../hooks/useSnakeGame';
import GameBoard from './GameBoard';
import GameControls from './GameControls';
import GameInfo from './GameInfo';

export default function SnakeGame() {
  const {
    snake,
    food,
    score,
    highScore,
    gameState,
    changeDirection,
    startGame,
  } = useSnakeGame();

  const isIdle: boolean = gameState === 'IDLE';
  const isPlaying: boolean = gameState === 'PLAYING';
  const isGameOver: boolean = gameState === 'GAME_OVER';

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
      }}
    >
      {/* 标题 */}
      <Typography
        variant="h4"
        component="h1"
        sx={{
          fontWeight: 800,
          background: 'linear-gradient(135deg, #00e676 0%, #76ff03 100%)',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          mb: 1,
          letterSpacing: '0.05em',
        }}
      >
        🐍 贪吃蛇
      </Typography>

      {/* 分数信息 */}
      {!isIdle && <GameInfo score={score} highScore={highScore} />}

      {/* 游戏面板 */}
      <GameBoard snake={snake} food={food} gameOver={isGameOver} />

      {/* 开始 / 重新开始 按钮 */}
      {(isIdle || isGameOver) && (
        <Box sx={{ mt: 2, animation: 'fade-in 0.3s ease-out' }}>
          <Button
            variant="contained"
            size="large"
            startIcon={isIdle ? <PlayArrowIcon /> : <ReplayIcon />}
            onClick={startGame}
            sx={{
              backgroundColor: '#00e676',
              color: '#000000',
              fontWeight: 700,
              px: 4,
              py: 1.2,
              borderRadius: '28px',
              fontSize: '1.05rem',
              textTransform: 'none',
              '&:hover': {
                backgroundColor: '#00c853',
                boxShadow: '0 0 20px rgba(0,230,118,0.5)',
              },
              transition: 'all 0.2s',
            }}
            aria-label={isIdle ? '开始游戏' : '重新开始'}
          >
            {isIdle ? '开始游戏' : '重新开始'}
          </Button>
        </Box>
      )}

      {/* 虚拟方向键（移动端） */}
      {isPlaying && <GameControls onDirectionChange={changeDirection} />}

      {/* 操作说明 */}
      <Box
        sx={{
          mt: isPlaying ? 2 : 1,
          textAlign: 'center',
          opacity: 0.6,
        }}
      >
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', display: 'block' }}>
          键盘操作：方向键 ↑ ↓ ← → 或 W/A/S/D
        </Typography>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', display: 'block', mt: 0.5 }}>
          吃食物变长，速度递增，避免碰墙或碰自己
        </Typography>
      </Box>
    </Box>
  );
}
