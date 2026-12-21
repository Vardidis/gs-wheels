import React, { useEffect, useMemo, useState } from 'react';
import { Box, Stack, Snackbar, Typography, Grid, Chip, Divider } from '@mui/material';
import { shellColors } from '../theme';
import CategoryBreadcrumb from './ui/CategoryBreadcrumb';
import {
    productMatchesCategoryFilter,
    resolveCategoryBreadcrumb,
} from '../utils/categoryLabel';

const ProductsTable = ({
    products,
    categories,
    deleteBucket,
    setDeleteBucket,
    deleteMode,
    page,
    rowsPerPage,
    onFilteredCountChange,
    onFilterChange,
    onEditProduct,
}) => {
    const [open, setOpen] = useState(false);
    const [selectedKeys, setSelectedKeys] = useState([]);

    const primaryCategories = useMemo(
        () => (categories || []).filter((c) => c.kind === 'primary'),
        [categories],
    );

    const handleClose = (event, reason) => {
        if (reason === 'clickaway') return;
        setOpen(false);
    };

    const handleClick = (id) => {
        if (deleteBucket.includes(id)) {
            setDeleteBucket((prevItems) => prevItems.filter((item) => item !== id));
        } else {
            setDeleteBucket((prevItems) => [...prevItems, id]);
        }
    };

    const filteredProducts = useMemo(() => {
        if (selectedKeys.length === 0) return products;
        return products.filter((product) =>
            selectedKeys.some((key) => productMatchesCategoryFilter(product, key, categories)),
        );
    }, [selectedKeys, products, categories]);

    useEffect(() => {
        onFilteredCountChange?.(filteredProducts.length);
    }, [filteredProducts.length, onFilteredCountChange]);

    const paged = useMemo(
        () => filteredProducts.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
        [filteredProducts, page, rowsPerPage],
    );

    const clearFilters = () => {
        setSelectedKeys([]);
        onFilterChange?.();
    };

    const toggleKey = (key) => {
        setSelectedKeys((prev) =>
            prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
        );
        onFilterChange?.();
    };

    return (
        <Box
            sx={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
            }}
        >
            <Snackbar open={open} autoHideDuration={3000} onClose={handleClose} message="Επιτυχής διαγραφή" />
            <Box
                sx={{
                    flexShrink: 0,
                    px: { xs: 1.5, md: 2 },
                    py: 1.25,
                    borderBottom: `1px solid ${shellColors[200]}`,
                    bgcolor: shellColors[50],
                }}
            >
                <Stack direction="row" flexWrap="wrap" gap={0.75} alignItems="center">
                    <Chip
                        size="small"
                        label="Όλα"
                        variant={selectedKeys.length === 0 ? 'filled' : 'outlined'}
                        onClick={clearFilters}
                    />
                    {primaryCategories.map((cat) => (
                        <Chip
                            key={cat._id || cat.key}
                            size="small"
                            label={cat.label}
                            variant={selectedKeys.includes(cat.key) ? 'filled' : 'outlined'}
                            onClick={() => toggleKey(cat.key)}
                            onDelete={
                                selectedKeys.includes(cat.key) ? () => toggleKey(cat.key) : undefined
                            }
                        />
                    ))}
                </Stack>
            </Box>
            <Divider sx={{ flexShrink: 0 }} />
            <Box
                sx={{
                    flex: 1,
                    minHeight: 0,
                    overflowY: 'auto',
                }}
            >
                <Stack spacing={1} sx={{ p: { xs: 1.5, md: 2 } }}>
                    {paged.map((product) => {
                        const selected = deleteMode && deleteBucket.includes(product._id);
                        const categoryCrumb = resolveCategoryBreadcrumb(
                            product.tag,
                            product.secTag,
                            categories,
                        );
                        return (
                            <Stack
                                key={product._id}
                                onClick={
                                    deleteMode
                                        ? () => handleClick(product._id)
                                        : () => onEditProduct?.(product._id)
                                }
                                direction="row"
                                justifyContent="space-between"
                                alignItems="center"
                                spacing={2}
                                sx={{
                                    border: '1px solid',
                                    borderColor: selected ? shellColors[900] : shellColors[200],
                                    bgcolor: selected ? shellColors[50] : '#fff',
                                    p: 1.5,
                                    borderRadius: 1.5,
                                    cursor: 'pointer',
                                    transition: 'border-color 0.15s ease, background-color 0.15s ease',
                                    '&:hover': {
                                        borderColor: shellColors[500],
                                        bgcolor: shellColors[50],
                                    },
                                }}
                            >
                                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
                                    <Box
                                        sx={{
                                            width: 72,
                                            height: 72,
                                            flexShrink: 0,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            borderRadius: 1,
                                            border: `1px solid ${shellColors[200]}`,
                                            bgcolor: shellColors[50],
                                            overflow: 'hidden',
                                        }}
                                    >
                                        <img
                                            src={product.thumbnail}
                                            alt=""
                                            style={{
                                                maxWidth: '100%',
                                                maxHeight: '100%',
                                                objectFit: 'contain',
                                            }}
                                        />
                                    </Box>
                                    <Box sx={{ minWidth: 0 }}>
                                        <Typography variant="body2" fontWeight={600} noWrap>
                                            {product.title}
                                        </Typography>
                                        <CategoryBreadcrumb
                                            variant="caption"
                                            primary={categoryCrumb.primary}
                                            secondary={categoryCrumb.secondary}
                                        />
                                    </Box>
                                </Stack>
                                <Grid container columnSpacing={0.5} sx={{ width: 'auto', flexShrink: 0 }}>
                                    {product.sub?.map((subImg) => (
                                        <Grid item key={subImg}>
                                            <Box
                                                sx={{
                                                    width: 40,
                                                    height: 40,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    border: `1px solid ${shellColors[200]}`,
                                                    borderRadius: 0.75,
                                                    overflow: 'hidden',
                                                    bgcolor: shellColors[50],
                                                }}
                                            >
                                                <img
                                                    src={subImg}
                                                    alt=""
                                                    style={{
                                                        maxWidth: '100%',
                                                        maxHeight: '100%',
                                                        objectFit: 'contain',
                                                    }}
                                                />
                                            </Box>
                                        </Grid>
                                    ))}
                                </Grid>
                            </Stack>
                        );
                    })}
                    {paged.length === 0 && (
                        <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
                            Δεν βρέθηκαν προϊόντα για τα επιλεγμένα φίλτρα
                        </Typography>
                    )}
                </Stack>
            </Box>
        </Box>
    );
};

export default ProductsTable;