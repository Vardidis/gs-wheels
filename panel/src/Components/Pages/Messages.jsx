import React, { useContext, useEffect, useMemo, useState } from 'react';
import {
    Box,
    IconButton,
    List,
    ListItemButton,
    Stack,
    TablePagination,
    Typography,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import { ArrowLeftIcon, InboxIcon } from '@heroicons/react/24/outline';
import { Context } from '../Context';
import { shellColors } from '../../theme';
import axios from 'axios';

const snippet = (text, max = 96) => {
    if (!text) return '';
    const flat = String(text).replace(/\s+/g, ' ').trim();
    return flat.length <= max ? flat : `${flat.slice(0, max)}…`;
};

const Messages = () => {
    const { allMessages } = useContext(Context);
    const [selectedId, setSelectedId] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const sorted = useMemo(
        () => [...allMessages].sort((a, b) => String(b.date).localeCompare(String(a.date))),
        [allMessages],
    );

    const unread = allMessages.filter((m) => !m.read).length;
    const total = allMessages.length;

    const paged = useMemo(
        () => sorted.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
        [sorted, page, rowsPerPage],
    );

    const selectedMessage = sorted.find((m) => m._id === selectedId) || null;

    useEffect(() => {
        if (!selectedId && paged.length > 0 && !isMobile) {
            setSelectedId(paged[0]._id);
        }
    }, [paged, selectedId, isMobile]);

    useEffect(() => {
        const maxPage = Math.max(0, Math.ceil(sorted.length / rowsPerPage) - 1);
        if (page > maxPage) setPage(maxPage);
    }, [sorted.length, rowsPerPage, page]);

    const handleSelect = (mes) => {
        setSelectedId(mes._id);
        if (!mes.read) {
            axios.put(`${process.env.REACT_APP_BACKEND}/api/read-message`, { id: mes._id });
        }
    };

    const showList = !isMobile || !selectedMessage;
    const showReading = !isMobile || selectedMessage;

    return (
        <Box
            sx={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                bgcolor: '#fff',
                borderTop: `1px solid ${shellColors[200]}`,
            }}
        >
            <Box sx={{ flex: 1, minHeight: 0, display: 'flex', overflow: 'hidden' }}>
                {showList && (
                    <Box
                        sx={{
                            width: { xs: '100%', md: 360 },
                            flexShrink: 0,
                            borderRight: { md: `1px solid ${shellColors[200]}` },
                            display: 'flex',
                            flexDirection: 'column',
                            minHeight: 0,
                            overflow: 'hidden',
                        }}
                    >
                        <List
                            dense
                            sx={{
                                flex: 1,
                                minHeight: 0,
                                overflowY: 'auto',
                                py: 0,
                                '& .MuiListItemButton-root': { alignItems: 'flex-start' },
                            }}
                        >
                            {paged.length === 0 ? (
                                <Typography variant="body2" color="text.secondary" sx={{ p: 3 }}>
                                    Δεν υπάρχουν διαθέσιμα μηνύματα
                                </Typography>
                            ) : (
                                paged.map((message) => {
                                    const active = selectedId === message._id;
                                    return (
                                        <ListItemButton
                                            key={message._id}
                                            selected={active}
                                            onClick={() => handleSelect(message)}
                                            sx={{
                                                py: 1.5,
                                                px: 2,
                                                borderBottom: `1px solid ${shellColors[100]}`,
                                                '&.Mui-selected': {
                                                    bgcolor: '#eff6ff',
                                                    borderLeft: `3px solid ${shellColors[900]}`,
                                                },
                                                '&.Mui-selected:hover': { bgcolor: '#e0edff' },
                                            }}
                                        >
                                            <Stack spacing={0.5} sx={{ width: '100%', minWidth: 0 }}>
                                                <Stack direction="row" justifyContent="space-between" gap={1}>
                                                    <Typography
                                                        variant="body2"
                                                        fontWeight={message.read ? 500 : 700}
                                                        noWrap
                                                    >
                                                        {message.name}
                                                    </Typography>
                                                    <Typography
                                                        variant="caption"
                                                        color="text.secondary"
                                                        sx={{ flexShrink: 0 }}
                                                    >
                                                        {message.date?.split?.(' ')?.[0] || message.date}
                                                    </Typography>
                                                </Stack>
                                                <Typography variant="caption" color="text.secondary" noWrap>
                                                    {message.email}
                                                </Typography>
                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                    sx={{
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap',
                                                        fontSize: '0.8125rem',
                                                    }}
                                                >
                                                    {snippet(message.text)}
                                                </Typography>
                                            </Stack>
                                        </ListItemButton>
                                    );
                                })
                            )}
                        </List>
                    </Box>
                )}

                {showReading && (
                    <Box
                        sx={{
                            flex: 1,
                            minWidth: 0,
                            display: 'flex',
                            flexDirection: 'column',
                            minHeight: 0,
                            overflow: 'hidden',
                        }}
                    >
                        {selectedMessage ? (
                            <>
                                <Stack
                                    direction="row"
                                    alignItems="flex-start"
                                    spacing={1}
                                    sx={{
                                        px: { xs: 1.5, md: 3 },
                                        py: 2,
                                        borderBottom: `1px solid ${shellColors[200]}`,
                                        flexShrink: 0,
                                    }}
                                >
                                    {isMobile && (
                                        <IconButton
                                            size="small"
                                            onClick={() => setSelectedId(null)}
                                            aria-label="Πίσω στη λίστα"
                                        >
                                            <ArrowLeftIcon style={{ width: 20, height: 20 }} />
                                        </IconButton>
                                    )}
                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                        <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
                                            {selectedMessage.name}
                                        </Typography>
                                        <Stack spacing={0.5}>
                                            <Typography variant="body2" color="text.secondary">
                                                <Box
                                                    component="span"
                                                    sx={{ color: shellColors[600], fontWeight: 600 }}
                                                >
                                                    Από:{' '}
                                                </Box>
                                                {selectedMessage.email}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                <Box
                                                    component="span"
                                                    sx={{ color: shellColors[600], fontWeight: 600 }}
                                                >
                                                    Τηλ.:{' '}
                                                </Box>
                                                {selectedMessage.tel}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {selectedMessage.date}
                                            </Typography>
                                        </Stack>
                                    </Box>
                                </Stack>
                                <Box
                                    sx={{
                                        flex: 1,
                                        minHeight: 0,
                                        overflowY: 'auto',
                                        px: { xs: 2, md: 3 },
                                        py: 3,
                                    }}
                                >
                                    <Typography
                                        variant="body1"
                                        sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.7, color: shellColors[800] }}
                                    >
                                        {selectedMessage.text}
                                    </Typography>
                                </Box>
                            </>
                        ) : (
                            <Stack
                                alignItems="center"
                                justifyContent="center"
                                sx={{ flex: 1, minHeight: 0, color: 'text.secondary', p: 4 }}
                            >
                                <InboxIcon style={{ width: 48, height: 48, opacity: 0.35, marginBottom: 12 }} />
                                <Typography variant="body2">Επιλέξτε ένα μήνυμα για προβολή</Typography>
                            </Stack>
                        )}
                    </Box>
                )}
            </Box>

            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                alignItems={{ xs: 'stretch', sm: 'center' }}
                justifyContent="space-between"
                spacing={{ xs: 0, sm: 2 }}
                sx={{
                    flexShrink: 0,
                    borderTop: `1px solid ${shellColors[200]}`,
                    bgcolor: shellColors[50],
                    px: { xs: 1, sm: 2 },
                    py: 0.5,
                }}
            >
                <Typography variant="body2" color="text.secondary" sx={{ py: { xs: 1, sm: 0 }, px: 1 }}>
                    <Box component="span" fontWeight={600} color={shellColors[800]}>
                        Εισερχόμενα
                    </Box>
                    {' · '}
                    {unread} μη αναγνωσμένα · {total} συνολικά
                </Typography>
                <TablePagination
                    component="div"
                    count={total}
                    page={page}
                    onPageChange={(_, newPage) => setPage(newPage)}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={(e) => {
                        setRowsPerPage(parseInt(e.target.value, 10));
                        setPage(0);
                    }}
                    rowsPerPageOptions={[5, 10, 25]}
                    labelRowsPerPage="Ανά σελίδα"
                    sx={{
                        border: 'none',
                        m: 0,
                        '& .MuiTablePagination-toolbar': { minHeight: 44, px: 0 },
                    }}
                />
            </Stack>
        </Box>
    );
};

export default Messages;