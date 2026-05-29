import { Chip } from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import StarsIcon from '@mui/icons-material/Stars';

interface GameInfoProps {
  score: number;
  highScore: number;
}

export default function GameInfo({ score, highScore }: GameInfoProps) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '16px',
        marginBottom: '12px',
        flexWrap: 'wrap',
      }}
    >
      <Chip
        icon={<StarsIcon />}
        label={`分数 ${score}`}
        variant="outlined"
        sx={{
          color: '#ffffff',
          borderColor: 'rgba(255,255,255,0.3)',
          fontSize: '1rem',
          fontWeight: 600,
          padding: '4px 8px',
          '& .MuiChip-icon': { color: '#ffd54f' },
        }}
      />
      <Chip
        icon={<EmojiEventsIcon />}
        label={`最高分 ${highScore}`}
        variant="outlined"
        sx={{
          color: '#ffffff',
          borderColor: 'rgba(255,255,255,0.3)',
          fontSize: '1rem',
          fontWeight: 600,
          padding: '4px 8px',
          '& .MuiChip-icon': { color: '#ff8f00' },
        }}
      />
    </div>
  );
}
