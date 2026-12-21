import { Box, Paper } from '@mui/material';

const PanelCard = ({ children, sx, contentSx, noPadding = false }) => (
  <Paper
    elevation={0}
    sx={{
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: 2,
      bgcolor: 'background.paper',
      overflow: 'hidden',
      ...sx,
    }}
  >
    <Box sx={{ p: noPadding ? 0 : { xs: 2, md: 2.5 }, ...contentSx }}>{children}</Box>
  </Paper>
);

export default PanelCard;