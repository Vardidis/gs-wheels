import { createTheme } from '@mui/material/styles';

const zinc = {
  50: '#fafafa',
  100: '#f4f4f5',
  200: '#e4e4e7',
  500: '#71717a',
  700: '#3f3f46',
  900: '#18181b',
};

export const panelTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#18181b' },
    background: {
      default: zinc[50],
      paper: '#ffffff',
    },
    text: {
      primary: zinc[900],
      secondary: zinc[500],
    },
    divider: zinc[200],
  },
  typography: {
    fontFamily:
      '"Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h6: { fontSize: '0.9375rem', fontWeight: 600, letterSpacing: '-0.01em' },
    subtitle2: { fontSize: '0.6875rem', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: zinc[50] },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#ffffff',
          color: zinc[900],
          boxShadow: 'none',
          borderBottom: `1px solid ${zinc[200]}`,
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#ffffff',
          borderRight: `1px solid ${zinc[200]}`,
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          paddingTop: 6,
          paddingBottom: 6,
          '&.Mui-selected': {
            backgroundColor: zinc[100],
            color: zinc[900],
            '&:hover': { backgroundColor: zinc[100] },
          },
          '&:hover': { backgroundColor: zinc[50] },
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: zinc[200] },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: zinc[500] },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: zinc[900],
            borderWidth: 1,
          },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 500, borderRadius: 8 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 500 },
        filled: { bgcolor: zinc[100], color: zinc[900], border: `1px solid ${zinc[200]}` },
        outlined: { borderColor: zinc[200] },
      },
    },
  },
});

export const shellColors = zinc;