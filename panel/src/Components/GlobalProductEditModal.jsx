import React, { useContext, useState } from 'react';
import { Snackbar } from '@mui/material';
import { Context } from './Context';
import ProductEditModal from './ProductEditModal';
import { useProductEditor } from './ProductEditorContext';

const GlobalProductEditModal = () => {
    const { fetchProducts } = useContext(Context);
    const { open, productId, startInEdit, closeProductEditor } = useProductEditor();
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');

    return (
        <>
            <ProductEditModal
                open={open}
                productId={productId}
                startInEdit={startInEdit}
                onClose={closeProductEditor}
                onSaved={() => {
                    fetchProducts();
                    setSnackbarMessage('Το προϊόν αποθηκεύτηκε με επιτυχία.');
                    setSnackbarOpen(true);
                }}
                onDeleted={() => {
                    fetchProducts();
                    setSnackbarMessage('Το προϊόν διαγράφηκε.');
                    setSnackbarOpen(true);
                }}
            />
            <Snackbar
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                open={snackbarOpen}
                onClose={() => setSnackbarOpen(false)}
                message={snackbarMessage}
                autoHideDuration={3000}
            />
        </>
    );
};

export default GlobalProductEditModal;