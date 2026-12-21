import React, { useContext } from 'react';
import { Stack, Typography } from '@mui/material';
import { Context } from '../Context';
import DashboardWidget from '../ui/DashboardWidget';
import { shellColors } from '../../theme';

const rowSx = {
    bgcolor: shellColors[50],
    border: `1px solid ${shellColors[200]}`,
    borderRadius: 1.5,
    px: 1.25,
    py: 0.75,
};

const Messages = () => {
    const { allMessages } = useContext(Context);

    return (
        <DashboardWidget title="Μηνύματα" count={allMessages.length}>
            <Stack spacing={0.75}>
                {allMessages.slice(0, 4).map((message) => (
                    <Stack
                        key={message._id}
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        gap={1}
                        sx={rowSx}
                    >
                        <Typography variant="body2" fontWeight={600} noWrap>
                            {message.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap>
                            {message.email}
                        </Typography>
                    </Stack>
                ))}
                {allMessages.length === 0 && (
                    <Typography variant="body2" color="text.secondary">
                        Δεν υπάρχουν μηνύματα
                    </Typography>
                )}
            </Stack>
        </DashboardWidget>
    );
};

export default Messages;