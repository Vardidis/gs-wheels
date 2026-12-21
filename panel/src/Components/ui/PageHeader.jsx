import { Box, Stack, Typography } from '@mui/material';

const PageHeader = ({ description, actions }) => {
  if (!description && !actions) {
    return null;
  }

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      justifyContent="space-between"
      alignItems={{ xs: 'flex-start', sm: 'center' }}
      gap={2}
      sx={{ mb: { xs: 2, md: 0.5 } }}
    >
      {description ? (
        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 640, lineHeight: 1.5 }}>
          {description}
        </Typography>
      ) : (
        <Box />
      )}
      {actions ? <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>{actions}</Box> : null}
    </Stack>
  );
};

export default PageHeader;