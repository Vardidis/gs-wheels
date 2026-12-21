import { Breadcrumbs, Chip, Typography } from '@mui/material';
import { ChevronRightIcon } from '@heroicons/react/16/solid';
import { shellColors } from '../../theme';

const CategoryBreadcrumb = ({ primary, secondary, variant = 'body2', asChip = false }) => {
    const hasPrimary = Boolean(primary?.trim() && primary !== '—');
    const hasSecondary = Boolean(secondary?.trim());
    const empty = !hasPrimary && !hasSecondary;

    if (empty) {
        if (asChip) return null;
        return (
            <Typography variant={variant} color="text.secondary">
                —
            </Typography>
        );
    }

    const trail = (
        <Breadcrumbs
            aria-label="κατηγορία προϊόντος"
            separator={
                <ChevronRightIcon
                    style={{ width: 14, height: 14, color: shellColors[400], flexShrink: 0 }}
                />
            }
            sx={{
                '& .MuiBreadcrumbs-li': { display: 'flex', alignItems: 'center' },
                '& .MuiBreadcrumbs-separator': { mx: 0.5 },
            }}
        >
            <Typography
                variant={variant}
                color={hasSecondary ? 'text.secondary' : 'text.primary'}
                fontWeight={hasSecondary ? 400 : 500}
                component="span"
            >
                {primary || '—'}
            </Typography>
            {hasSecondary ? (
                <Typography variant={variant} color="text.primary" fontWeight={500} component="span">
                    {secondary}
                </Typography>
            ) : null}
        </Breadcrumbs>
    );

    if (asChip) {
        return (
            <Chip
                size="small"
                variant="outlined"
                label={trail}
                sx={{
                    height: 'auto',
                    maxWidth: '100%',
                    alignSelf: 'flex-start',
                    '& .MuiChip-label': {
                        display: 'flex',
                        alignItems: 'center',
                        px: 1.25,
                        py: 0.5,
                        whiteSpace: 'normal',
                    },
                }}
            />
        );
    }

    return trail;
};

export default CategoryBreadcrumb;