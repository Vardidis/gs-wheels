import React, { useCallback, useContext, useEffect, useState } from 'react';
import {
    Box,
    Button,
    Menu,
    MenuItem,
    Modal,
    Snackbar,
    Stack,
    TablePagination,
    Typography,
} from '@mui/material';
import {
    PlusIcon,
    TrashIcon,
    XMarkIcon,
    CheckIcon,
    ChevronDownIcon,
    FolderIcon,
} from '@heroicons/react/24/outline';
import axios from 'axios';
import { formatApiError } from '../../api/products';
import ProductsTable from '../ProductsTable';
import CategoryManageModal from '../CategoryManageModal';
import { Context } from '../Context';
import { useProductEditor } from '../ProductEditorContext';
import { useAppBarActions } from '../AppBarActionsContext';
import PanelCard from '../ui/PanelCard';
import { panelButtonPrimary, panelButtonSecondary } from '../ui/panelButtons';
import { shellColors } from '../../theme';

const Eshop = () => {
    const { allProducts, fetchProducts, allCategories, fetchCategories } = useContext(Context);
    const { setAppBarActions } = useAppBarActions();
    const { openNewProduct, openProduct } = useProductEditor();
    const [deleteMode, setDeleteMode] = useState(false);
    const [deleteBucket, setDeleteBucket] = useState([]);
    const [openModal, setOpenModal] = useState(false);
    const [categoryModalOpen, setCategoryModalOpen] = useState(false);
    const [actionsAnchor, setActionsAnchor] = useState(null);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [filteredCount, setFilteredCount] = useState(allProducts.length);

    const actionsOpen = Boolean(actionsAnchor);

    useEffect(() => {
        const maxPage = Math.max(0, Math.ceil(filteredCount / rowsPerPage) - 1);
        if (page > maxPage) setPage(maxPage);
    }, [filteredCount, rowsPerPage, page]);

    const closeActionsMenu = useCallback(() => setActionsAnchor(null), []);

    const resetProductsPage = useCallback(() => setPage(0), []);

    const runAfterMenuClose = useCallback(
        (action) => {
            closeActionsMenu();
            window.setTimeout(action, 0);
        },
        [closeActionsMenu],
    );

    const handleOpenNewProduct = useCallback(() => {
        runAfterMenuClose(() => openNewProduct());
    }, [runAfterMenuClose, openNewProduct]);

    const toggleDeleteMode = useCallback(() => {
        setDeleteMode((prev) => !prev);
        setDeleteBucket([]);
    }, []);

    const confirmDelete = useCallback(async () => {
        try {
            await axios.delete(`${process.env.REACT_APP_BACKEND}/api/delete-item`, {
                params: { ids: deleteBucket },
            });
            setDeleteBucket([]);
            setDeleteMode(false);
            fetchProducts();
            setSnackbarMessage('Τα προϊόντα διαγράφηκαν με επιτυχία!');
        } catch (err) {
            setSnackbarMessage(formatApiError(err));
        }
        setSnackbarOpen(true);
        setOpenModal(false);
    }, [deleteBucket, fetchProducts]);

    useEffect(() => {
        setAppBarActions(
            <Button
                size="small"
                endIcon={<ChevronDownIcon style={{ width: 18, height: 18 }} />}
                onClick={(e) => setActionsAnchor(e.currentTarget)}
                sx={panelButtonPrimary}
                aria-controls={actionsOpen ? 'products-actions-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={actionsOpen ? 'true' : undefined}
            >
                Ενέργειες
            </Button>,
        );
        return () => setAppBarActions(null);
    }, [setAppBarActions, actionsOpen]);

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
            <Menu
                id="products-actions-menu"
                anchorEl={actionsAnchor}
                open={actionsOpen}
                onClose={closeActionsMenu}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{ paper: { sx: { minWidth: 240 } } }}
            >
                <MenuItem onClick={handleOpenNewProduct}>
                    <PlusIcon style={{ width: 18, height: 18, marginRight: 10 }} />
                    Προσθήκη προϊόντος
                </MenuItem>
                <MenuItem onClick={() => runAfterMenuClose(toggleDeleteMode)}>
                    {deleteMode ? (
                        <XMarkIcon style={{ width: 18, height: 18, marginRight: 10 }} />
                    ) : (
                        <TrashIcon style={{ width: 18, height: 18, marginRight: 10 }} />
                    )}
                    {deleteMode ? 'Ακύρωση διαγραφής' : 'Διαγραφή προϊόντων'}
                </MenuItem>
                {deleteMode && deleteBucket.length > 0 && (
                    <MenuItem onClick={() => runAfterMenuClose(() => setOpenModal(true))}>
                        <CheckIcon style={{ width: 18, height: 18, marginRight: 10 }} />
                        Επιβεβαίωση διαγραφής ({deleteBucket.length})
                    </MenuItem>
                )}
                <MenuItem onClick={() => runAfterMenuClose(() => setCategoryModalOpen(true))}>
                    <FolderIcon style={{ width: 18, height: 18, marginRight: 10 }} />
                    Διαχείριση κατηγοριών
                </MenuItem>
            </Menu>

            <CategoryManageModal
                open={categoryModalOpen}
                onClose={() => setCategoryModalOpen(false)}
                onChanged={() => {
                    fetchCategories();
                    fetchProducts();
                }}
            />

            <Snackbar
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                open={snackbarOpen}
                onClose={() => setSnackbarOpen(false)}
                message={snackbarMessage}
                autoHideDuration={3000}
            />
            <Modal open={openModal} onClose={() => setOpenModal(false)}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: { xs: '92%', sm: 420 },
                        outline: 'none',
                    }}
                >
                    <PanelCard>
                        <Stack spacing={2} alignItems="center" textAlign="center">
                            <Typography variant="body2">
                                {`Είστε σίγουροι ότι θέλετε να διαγράψετε οριστικά ${deleteBucket.length} προϊόντα;`}
                            </Typography>
                            <Stack direction="row" spacing={1}>
                                <Button color="error" variant="contained" onClick={confirmDelete}>
                                    Διαγραφή
                                </Button>
                                <Button onClick={() => setOpenModal(false)} sx={panelButtonSecondary}>
                                    Ακύρωση
                                </Button>
                            </Stack>
                        </Stack>
                    </PanelCard>
                </Box>
            </Modal>

            <Box
                sx={{
                    flex: 1,
                    minHeight: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                }}
            >
                {allProducts.length === 0 ? (
                    <Stack spacing={1.5} sx={{ p: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                            Δεν υπάρχουν προϊόντα.
                        </Typography>
                        <Button
                            size="small"
                            startIcon={<PlusIcon style={{ width: 18, height: 18 }} />}
                            onClick={() =>
                                openNewProduct()
                            }
                            sx={panelButtonPrimary}
                        >
                            Προσθήκη προϊόντος
                        </Button>
                    </Stack>
                ) : (
                    <ProductsTable
                        products={allProducts}
                        categories={allCategories}
                        deleteBucket={deleteBucket}
                        setDeleteBucket={setDeleteBucket}
                        deleteMode={deleteMode}
                        page={page}
                        rowsPerPage={rowsPerPage}
                        onFilteredCountChange={setFilteredCount}
                        onFilterChange={resetProductsPage}
                        onEditProduct={(id) =>
                            openProduct(id, false)
                        }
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
                        Προϊόντα
                    </Box>
                    {' · '}
                    {filteredCount} εμφανίζονται · {allProducts.length} συνολικά
                    {deleteMode && deleteBucket.length > 0
                        ? ` · επιλεγμένα: ${deleteBucket.length}`
                        : ''}
                </Typography>
                {allProducts.length > 0 && (
                    <TablePagination
                        component="div"
                        count={filteredCount}
                        page={page}
                        onPageChange={(_, newPage) => setPage(newPage)}
                        rowsPerPage={rowsPerPage}
                        onRowsPerPageChange={(e) => {
                            setRowsPerPage(parseInt(e.target.value, 10));
                            setPage(0);
                        }}
                        rowsPerPageOptions={[5, 10, 25, 50]}
                        labelRowsPerPage="Ανά σελίδα"
                        sx={{
                            border: 'none',
                            m: 0,
                            '& .MuiTablePagination-toolbar': { minHeight: 44, px: 0 },
                        }}
                    />
                )}
            </Stack>
        </Box>
    );
};

export default Eshop;