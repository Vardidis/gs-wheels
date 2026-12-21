import React, { useContext, useMemo } from 'react';
import { Box, Grid, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { Context } from '../Context';
import PanelCard from '../ui/PanelCard';
import { shellColors } from '../../theme';

const StatCard = ({ title, value, subtitle, to }) => (
    <Link to={to} style={{ textDecoration: 'none', color: 'inherit', display: 'block', height: '100%' }}>
        <PanelCard
            sx={{
                height: '100%',
                transition: 'border-color 0.15s ease, background-color 0.15s ease',
                '&:hover': {
                    borderColor: shellColors[500],
                    bgcolor: shellColors[50],
                },
            }}
        >
            <Typography
                variant="caption"
                sx={{
                    fontWeight: 600,
                    color: shellColors[500],
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                }}
            >
                {title}
            </Typography>
            <Typography
                variant="h4"
                sx={{
                    mt: 1,
                    fontWeight: 600,
                    letterSpacing: '-0.03em',
                    color: shellColors[900],
                    lineHeight: 1.1,
                }}
            >
                {value}
            </Typography>
            {subtitle ? (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
                    {subtitle}
                </Typography>
            ) : null}
        </PanelCard>
    </Link>
);

const Editor = () => {
    const { allProducts, allMessages, allStories, allImages, allCategories } = useContext(Context);

    const unreadMessages = useMemo(
        () => allMessages.filter((m) => !m.read).length,
        [allMessages],
    );

    const primaryCategories = useMemo(
        () => (allCategories || []).filter((c) => c.kind === 'primary').length,
        [allCategories],
    );

    const stats = [
        {
            title: 'Προϊόντα',
            value: allProducts.length,
            subtitle: 'Στον κατάλογο eshop',
            to: '/products',
        },
        {
            title: 'Νέα μηνύματα',
            value: unreadMessages,
            subtitle:
                allMessages.length > 0
                    ? `${allMessages.length} συνολικά`
                    : 'Δεν υπάρχουν μηνύματα ακόμη',
            to: '/messages',
        },
        {
            title: 'Success stories',
            value: allStories.length,
            subtitle: 'Δημοσιευμένες ιστορίες',
            to: '/success-stories',
        },
        {
            title: 'Πολυμέσα',
            value: allImages.length,
            subtitle: 'Εικόνες στη συλλογή',
            to: '/media',
        },
        {
            title: 'Κατηγορίες',
            value: primaryCategories,
            subtitle: 'Κύριες κατηγορίες προϊόντων',
            to: '/products',
        },
    ];

    return (
        <Box
            sx={{
                width: '100%',
                maxWidth: 880,
                mx: 'auto',
                px: { xs: 2, md: 3 },
                py: { xs: 2.5, md: 4 },
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    mb: 4,
                }}
            >
                <Box
                    component="img"
                    src={`${process.env.PUBLIC_URL}/gs-wheelchairs-logo.png`}
                    alt="GS Wheelchairs"
                    sx={{
                        width: '100%',
                        maxWidth: { xs: 260, sm: 300 },
                        height: 'auto',
                        display: 'block',
                    }}
                />
            </Box>

            <Grid container spacing={2}>
                {stats.map((item) => (
                    <Grid key={item.title} size={{ xs: 12, sm: 6 }}>
                        <StatCard {...item} />
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
};

export default Editor;