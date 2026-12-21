import { shellColors } from '../../theme';

export const panelButtonSecondary = {
  textTransform: 'none',
  fontWeight: 500,
  fontSize: '0.875rem',
  borderRadius: 1.5,
  color: shellColors[900],
  bgcolor: '#fff',
  border: `1px solid ${shellColors[200]}`,
  boxShadow: 'none',
  px: 2,
  '&:hover': {
    bgcolor: shellColors[50],
    borderColor: shellColors[500],
    boxShadow: 'none',
  },
};

export const panelButtonPrimary = {
  textTransform: 'none',
  fontWeight: 500,
  fontSize: '0.875rem',
  borderRadius: 1.5,
  bgcolor: shellColors[900],
  color: '#fff',
  boxShadow: 'none',
  px: 2,
  '&:hover': {
    bgcolor: shellColors[700],
    boxShadow: 'none',
  },
  '&.Mui-disabled': {
    bgcolor: shellColors[200],
    color: shellColors[500],
  },
};

export const panelTextFieldSx = {
  '& .MuiOutlinedInput-root': {
    bgcolor: shellColors[50],
    borderRadius: 1.5,
    transition: 'background-color 0.15s ease',
    '& fieldset': { borderColor: shellColors[200] },
    '&:hover': {
      bgcolor: shellColors[100],
    },
    '&:hover fieldset': { borderColor: shellColors[500] },
    '&.Mui-focused': {
      bgcolor: '#fff',
    },
    '&.Mui-focused fieldset': { borderColor: shellColors[900], borderWidth: 1 },
  },
};