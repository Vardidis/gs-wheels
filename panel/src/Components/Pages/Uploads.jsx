import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Button, Stack, TablePagination, Typography } from '@mui/material';
import { ArrowUpTrayIcon } from '@heroicons/react/24/outline';
import { Context } from '../Context';
import UploadTable from '../UploadTable';
import { useAppBarActions } from '../AppBarActionsContext';
import { panelButtonPrimary, panelButtonSecondary } from '../ui/panelButtons';
import { deleteGalleryImage, uploadGalleryImage } from '../../api/media';
import { shellColors } from '../../theme';

const Uploads = () => {
    const { allImages, fetchImages } = useContext(Context);
    const { setAppBarActions } = useAppBarActions();
    const count = allImages.length;
    const fileInputRef = useRef(null);
    const [deleteImg, setDeleteImg] = useState(null);
    const [busy, setBusy] = useState(false);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(12);

    const paged = useMemo(
        () => allImages.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
        [allImages, page, rowsPerPage],
    );

    useEffect(() => {
        const maxPage = Math.max(0, Math.ceil(count / rowsPerPage) - 1);
        if (page > maxPage) setPage(maxPage);
    }, [count, rowsPerPage, page]);

    const handleUpload = useCallback(
        async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            if (file.type !== 'image/jpeg') {
                alert('Σφάλμα! Ανεβάστε μόνο αρχείο εικόνας jpg ή jpeg!');
                e.target.value = '';
                return;
            }

            setBusy(true);
            try {
                await uploadGalleryImage(file);
                await fetchImages();
                alert('File uploaded successfully');
            } catch {
                alert('Error uploading your file');
            } finally {
                setBusy(false);
                e.target.value = '';
            }
        },
        [fetchImages],
    );

    const handleDelete = useCallback(async () => {
        if (!deleteImg) return;
        setBusy(true);
        try {
            await deleteGalleryImage(deleteImg);
            await fetchImages();
            setDeleteImg(null);
            alert('File deleted successfully');
        } catch {
            alert('Error deleting file');
        } finally {
            setBusy(false);
        }
    }, [deleteImg, fetchImages]);

    useEffect(() => {
        setAppBarActions(
            <>
                {deleteImg !== null && (
                    <Button
                        size="small"
                        onClick={handleDelete}
                        disabled={busy}
                        sx={panelButtonSecondary}
                        color="error"
                    >
                        Διαγραφή
                    </Button>
                )}
                <Button
                    size="small"
                    component="label"
                    disabled={busy}
                    startIcon={<ArrowUpTrayIcon style={{ width: 18, height: 18 }} />}
                    sx={panelButtonPrimary}
                >
                    <input
                        ref={fileInputRef}
                        onChange={handleUpload}
                        style={{ display: 'none' }}
                        type="file"
                        accept=".jpg,.jpeg"
                    />
                    Ανέβασμα
                </Button>
            </>,
        );
        return () => setAppBarActions(null);
    }, [setAppBarActions, deleteImg, busy, handleDelete, handleUpload]);

    return (
        <Box
            sx={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                bgcolor: '#fff',
            }}
        >
            <Box
                sx={{
                    flex: 1,
                    minHeight: 0,
                    overflowY: 'auto',
                    px: { xs: 1.5, md: 2 },
                    py: { xs: 1.5, md: 2 },
                }}
            >
                {count === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                        Δεν υπάρχουν αρχεία στη gallery. Ανέβασε εικόνα για να εμφανιστεί εδώ.
                    </Typography>
                ) : (
                    <UploadTable
                        item={deleteImg}
                        setItem={setDeleteImg}
                        images={paged}
                        preserveAspect
                    />
                )}
            </Box>

            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                alignItems={{ xs: 'stretch', sm: 'center' }}
                justifyContent="space-between"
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
                        Πολυμέσα
                    </Box>
                    {' · '}
                    {count} συνολικά
                    {deleteImg ? ` · επιλεγμένο: ${deleteImg}` : ''}
                </Typography>
                <TablePagination
                    component="div"
                    count={count}
                    page={page}
                    onPageChange={(_, newPage) => setPage(newPage)}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={(e) => {
                        setRowsPerPage(parseInt(e.target.value, 10));
                        setPage(0);
                    }}
                    rowsPerPageOptions={[8, 12, 24, 48]}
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

export default Uploads;