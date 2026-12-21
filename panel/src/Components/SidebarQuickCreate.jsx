import React, { useContext, useRef, useState } from 'react';
import {
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Paper,
    Snackbar,
} from '@mui/material';
import { PlusIcon } from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';
import { Context } from './Context';
import { useProductEditor } from './ProductEditorContext';
import { uploadGalleryImage } from '../api/media';
import { shellColors } from '../theme';

const QUICK_CREATE_ITEMS = [
    { id: 'product', label: 'Νέο προϊόν' },
    { id: 'image', label: 'Νέα εικόνα' },
    { id: 'story', label: 'Νέο success story' },
];

const SidebarQuickCreate = ({ onNavigate }) => {
    const navigate = useNavigate();
    const { openNewProduct } = useProductEditor();
    const { fetchImages } = useContext(Context);
    const fileInputRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarText, setSnackbarText] = useState('');

    const handleQuickCreate = (id) => {
        if (id === 'product') {
            openNewProduct();
            onNavigate?.();
            return;
        }
        if (id === 'image') {
            fileInputRef.current?.click();
            return;
        }
        if (id === 'story') {
            navigate('/success-stories');
            onNavigate?.();
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;

        if (file.type !== 'image/jpeg') {
            setSnackbarText('Ανεβάστε μόνο αρχείο jpg ή jpeg.');
            setSnackbarOpen(true);
            return;
        }

        setUploading(true);
        try {
            await uploadGalleryImage(file);
            await fetchImages();
            setSnackbarText('Η εικόνα ανέβηκε με επιτυχία.');
            setSnackbarOpen(true);
            onNavigate?.();
        } catch {
            setSnackbarText('Σφάλμα κατά το ανέβασμα της εικόνας.');
            setSnackbarOpen(true);
        } finally {
            setUploading(false);
        }
    };

    return (
        <>
            <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg"
                style={{ display: 'none' }}
                onChange={handleImageUpload}
            />
            <Snackbar
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                open={snackbarOpen}
                onClose={() => setSnackbarOpen(false)}
                message={snackbarText}
                autoHideDuration={3000}
            />
            <Paper
                variant="outlined"
                sx={{
                    m: 1.25,
                    borderColor: shellColors[200],
                    borderRadius: 1.5,
                    overflow: 'hidden',
                    bgcolor: 'background.paper',
                }}
            >
                <List dense disablePadding sx={{ py: 0.5 }}>
                    {QUICK_CREATE_ITEMS.map((item) => (
                            <ListItemButton
                                key={item.id}
                                disabled={item.id === 'image' && uploading}
                                onClick={() => handleQuickCreate(item.id)}
                                sx={{
                                    py: 0.75,
                                    '&:hover': { bgcolor: shellColors[50] },
                                }}
                            >
                                <ListItemIcon sx={{ minWidth: 36 }}>
                                    <PlusIcon
                                        style={{ width: 18, height: 18, color: shellColors[700] }}
                                        aria-hidden
                                    />
                                </ListItemIcon>
                                <ListItemText
                                    primary={item.label}
                                    primaryTypographyProps={{
                                        fontSize: 13,
                                        fontWeight: 500,
                                        color: shellColors[700],
                                    }}
                                />
                            </ListItemButton>
                    ))}
                </List>
            </Paper>
        </>
    );
};

export default SidebarQuickCreate;