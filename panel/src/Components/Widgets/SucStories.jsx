import React, { useContext } from 'react';
import { Stack, Typography } from '@mui/material';
import { Context } from '../Context';
import DashboardWidget from '../ui/DashboardWidget';
import { shellColors } from '../../theme';

const SucStories = () => {
    const { allStories } = useContext(Context);

    return (
        <DashboardWidget title="Success stories" count={allStories.length}>
            <Stack spacing={0.75}>
                {allStories.slice(0, 4).map((story) => {
                    const iconSrc = story.icon;
                    return (
                    <Stack
                        key={story._id || story.name}
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        gap={1}
                        sx={{
                            bgcolor: shellColors[50],
                            border: `1px solid ${shellColors[200]}`,
                            borderRadius: 1.5,
                            px: 1.25,
                            py: 0.75,
                        }}
                    >
                        <Stack direction="row" alignItems="center" spacing={1} sx={{ minWidth: 0 }}>
                            {iconSrc && (
                                <img
                                    src={iconSrc}
                                    alt=""
                                    style={{ width: 28, height: 28, borderRadius: 6, objectFit: 'cover' }}
                                />
                            )}
                            <Typography variant="body2" fontWeight={600} noWrap>
                                {story.name}
                            </Typography>
                        </Stack>
                        <Typography variant="caption" color="text.secondary" noWrap>
                            {story.title}
                        </Typography>
                    </Stack>
                    );
                })}
            </Stack>
        </DashboardWidget>
    );
};

export default SucStories;