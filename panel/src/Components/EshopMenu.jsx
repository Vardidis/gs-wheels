import React, { useState, useContext } from 'react';
import { Modal, Stack, Typography, Box, Button, Divider, Snackbar } from '@mui/material';
import { PlusCircleIcon, TrashIcon, XMarkIcon, CheckIcon } from '@heroicons/react/24/outline';
import { Context } from './Context';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import PanelCard from './ui/PanelCard';
import { panelButtonSecondary } from './ui/panelButtons';
import { shellColors } from '../theme';

const actionSx = (accent) => ({
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
    p: 1.5,
    borderRadius: 1.5,
    border: `1px solid ${shellColors[200]}`,
    bgcolor: accent ? accent.bg : '#fff',
    cursor: 'pointer',
    transition: 'border-color 0.15s ease, background-color 0.15s ease',
    '&:hover': {
        borderColor: shellColors[500],
        bgcolor: accent ? accent.hover : shellColors[50],
    },
});

const EshopMenu = (props) => {
    const { allProducts, fetchProducts } = useContext(Context);
    const [openModal, setOpenModal] = useState(false);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');

    const handleCloseModal = () => setOpenModal(false);
    const handleOpenModal = () => setOpenModal(true);
    const navigate = useNavigate();

    const deleteFunc = async () => {
        try {
            await axios.delete(`${process.env.REACT_APP_BACKEND}/api/delete-item`, {
                params: { ids: props.deleteBucket },
            });
            props.setDeleteBucket([]);
            fetchProducts();
            setSnackbarMessage('Το προϊόν διαγράφηκε με επιτυχία!');
        } catch {
            setSnackbarMessage('Προέκυψε κάποιο σφάλμα. Προσπαθήστε ξανά');
        }
        setSnackbarOpen(true);
        handleCloseModal();
    };

    return (
        <Stack spacing={2}>
            <Snackbar
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                open={snackbarOpen}
                onClose={() => setSnackbarOpen(false)}
                message={snackbarMessage}
                autoHideDuration={3000}
            />
            <Modal open={openModal} onClose={handleCloseModal}>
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
                                {`Είστε σίγουροι ότι θέλετε να διαγράψετε οριστικά ${props.deleteBucket.length} προϊόντα;`}
                            </Typography>
                            <Stack direction="row" spacing={1}>
                                <Button color="error" variant="contained" onClick={deleteFunc}>
                                    Διαγραφή
                                </Button>
                                <Button onClick={handleCloseModal} sx={panelButtonSecondary}>
                                    Ακύρωση
                                </Button>
                            </Stack>
                        </Stack>
                    </PanelCard>
                </Box>
            </Modal>

            <Typography variant="caption" color="text.secondary" fontWeight={500}>
                Ενέργειες · {allProducts.length} προϊόντα
            </Typography>

            <PanelCard contentSx={{ p: 1.5 }}>
                <Stack spacing={1}>
                    <Stack
                        sx={actionSx()}
                        onClick={() => navigate('/edit')}
                    >
                        <PlusCircleIcon style={{ width: 20, height: 20 }} />
                        <Typography variant="body2" fontWeight={500}>
                            Προσθήκη προϊόντος
                        </Typography>
                    </Stack>
                    <Stack
                        sx={actionSx(
                            props.deleteMode
                                ? { bg: '#fef2f2', hover: '#fee2e2' }
                                : undefined,
                        )}
                        onClick={() => {
                            props.setDeleteMode(!props.deleteMode);
                            props.setDeleteBucket([]);
                        }}
                    >
                        {props.deleteMode ? (
                            <XMarkIcon style={{ width: 20, height: 20 }} />
                        ) : (
                            <TrashIcon style={{ width: 20, height: 20 }} />
                        )}
                        <Typography variant="body2" fontWeight={500}>
                            {props.deleteMode ? 'Ακύρωση διαγραφής' : 'Αφαίρεση προϊόντων'}
                        </Typography>
                    </Stack>
                    {props.deleteMode && props.deleteBucket.length > 0 && (
                        <>
                            <Divider />
                            <Stack
                                sx={actionSx({ bg: '#f0fdf4', hover: '#dcfce7' })}
                                onClick={handleOpenModal}
                            >
                                <CheckIcon style={{ width: 20, height: 20 }} />
                                <Typography variant="body2" fontWeight={500}>
                                    Επιβεβαίωση ({props.deleteBucket.length})
                                </Typography>
                            </Stack>
                        </>
                    )}
                </Stack>
            </PanelCard>
        </Stack>
    );
};

export default EshopMenu;