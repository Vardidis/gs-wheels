import { Stack, Typography } from '@mui/material';
import { shellColors } from '../../theme';

const DashboardWidget = ({ title, count, children }) => (
  <Stack spacing={2} sx={{ height: '100%', minHeight: 140 }}>
    <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
      <Typography variant="subtitle2" sx={{ fontWeight: 600, color: shellColors[900] }}>
        {title}
      </Typography>
      {count != null && (
        <Typography
          component="span"
          variant="caption"
          sx={{
            fontWeight: 600,
            color: shellColors[700],
            bgcolor: shellColors[100],
            px: 1,
            py: 0.25,
            borderRadius: 1,
            border: `1px solid ${shellColors[200]}`,
          }}
        >
          {count}
        </Typography>
      )}
    </Stack>
    {children}
  </Stack>
);

export default DashboardWidget;