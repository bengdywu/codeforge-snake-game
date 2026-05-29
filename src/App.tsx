import { ThemeProvider, createTheme, CssBaseline, Container } from '@mui/material';
import SnakeGame from './components/SnakeGame';
import './App.css';

/** 深色主题 */
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#0f0f1a',
      paper: '#1a1a2e',
    },
    primary: {
      main: '#00e676',
    },
  },
  typography: {
    fontFamily: '"Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  },
  shape: {
    borderRadius: 12,
  },
});

export default function App() {
  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Container
        maxWidth="sm"
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          py: 3,
          px: 2,
        }}
      >
        <SnakeGame />
      </Container>
    </ThemeProvider>
  );
}
