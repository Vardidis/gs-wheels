import { Stack, Typography } from '@mui/material';
import DashboardWidget from '../ui/DashboardWidget';
import { shellColors } from '../../theme';

const sections = ['Αρχική', 'Σχετικά με εμάς', 'Υπηρεσίες'];

const Texts = () => (
    <DashboardWidget title="Κείμενα">
        <Stack spacing={0.75}>
            {sections.map((label) => (
                <Typography
                    key={label}
                    variant="body2"
                    sx={{
                        width: 'fit-content',
                        bgcolor: shellColors[50],
                        border: `1px solid ${shellColors[200]}`,
                        borderRadius: 1.5,
                        px: 1.25,
                        py: 0.5,
                        fontWeight: 500,
                    }}
                >
                    {label}
                </Typography>
            ))}
        </Stack>
    </DashboardWidget>
);

export default Texts;