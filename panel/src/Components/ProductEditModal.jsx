import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControl,
    IconButton,
    MenuItem,
    Paper,
    Select,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableRow,
    TextField,
    Typography,
} from '@mui/material';
import {
    PencilSquareIcon,
    PhotoIcon,
    PlusIcon,
    TrashIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import { Context } from './Context';
import UploadTable from './UploadTable';
import CategoryBreadcrumb from './ui/CategoryBreadcrumb';
import { panelButtonPrimary, panelButtonSecondary, panelTextFieldSx } from './ui/panelButtons';
import { shellColors } from '../theme';
import { deleteProduct, formatApiError, saveProduct } from '../api/products';
import {
    buildProductPayload,
    emptyDetail,
    sanitizeDetails,
    validateProductForm,
} from '../utils/productForm';
import { resolveCategoryBreadcrumb } from '../utils/categoryLabel';
import { resolveParentKey } from '../utils/categoryTree';

const FormSection = ({ title, description, children }) => (
    <Box>
        {title ? (
            <>
                <Typography variant="subtitle2" fontWeight={600} sx={{ color: shellColors[800] }}>
                    {title}
                </Typography>
                {description ? (
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25, mb: 1.5 }}>
                        {description}
                    </Typography>
                ) : (
                    <Box sx={{ mb: 1.5 }} />
                )}
            </>
        ) : null}
        {children}
    </Box>
);

const imageFrameSx = {
    borderRadius: 1.5,
    border: `1px solid ${shellColors[200]}`,
    bgcolor: shellColors[50],
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0,
};

const mainThumbSx = {
    ...imageFrameSx,
    width: { xs: 140, sm: 168 },
    height: { xs: 140, sm: 168 },
};

const subThumbSx = {
    ...imageFrameSx,
    width: 72,
    height: 72,
};

const detailsTableFrameSx = {
    borderRadius: 2,
    overflow: 'hidden',
    bgcolor: '#fff',
};

/** Alternating row bands — applied per row so stripes are obvious (not nth-of-type). */
const detailStripeRowSx = (index, editable = false) => {
    const shaded = index % 2 === 1;
    return {
        bgcolor: shaded ? shellColors[100] : '#fff',
        transition: 'background-color 0.12s ease',
        '&:hover': {
            bgcolor: shaded ? shellColors[200] : shellColors[50],
        },
        '& .MuiTableCell-root': {
            bgcolor: 'inherit',
            borderBottom: 0,
        },
        ...(editable && {
            '& .detail-row-delete': {
                opacity: 0,
                transition: 'opacity 0.12s ease',
            },
            '&:hover .detail-row-delete': {
                opacity: 1,
            },
        }),
    };
};

const detailsTableSx = {
    tableLayout: 'fixed',
    '& .MuiTableCell-root': {
        border: 0,
        py: 1.35,
        px: 2,
        verticalAlign: 'top',
    },
    '& .MuiTableBody .MuiTableCell-root:first-of-type': {
        width: '36%',
    },
};

const detailFieldOutlineSx = {
    '& .MuiOutlinedInput-root': {
        bgcolor: 'transparent',
        borderRadius: 1,
        py: 0,
        '& fieldset': { borderColor: 'transparent' },
        '&:hover fieldset': { borderColor: 'rgba(24, 24, 27, 0.15)' },
        '&.Mui-focused fieldset': { borderColor: shellColors[500] },
    },
};

const detailLabelFieldSx = {
    ...detailFieldOutlineSx,
    '& .MuiInputBase-input': {
        fontSize: '0.8125rem',
        fontWeight: 500,
        color: shellColors[700],
        lineHeight: 1.45,
        py: 0.35,
        px: 0.75,
    },
    '& .MuiInputBase-input::placeholder': {
        color: shellColors[500],
        opacity: 1,
    },
};

const detailValueFieldSx = {
    ...detailFieldOutlineSx,
    flex: 1,
    minWidth: 0,
    '& .MuiInputBase-input': {
        fontSize: '0.875rem',
        fontWeight: 500,
        color: shellColors[900],
        lineHeight: 1.5,
        py: 0.35,
        px: 0.75,
    },
    '& .MuiInputBase-input::placeholder': {
        color: shellColors[500],
        opacity: 1,
    },
};

const heroPlainFieldSx = {
    '& .MuiOutlinedInput-root': {
        bgcolor: 'transparent',
        borderRadius: 1,
        '& fieldset': { borderColor: 'transparent' },
        '&:hover fieldset': { borderColor: 'rgba(24, 24, 27, 0.12)' },
        '&.Mui-focused fieldset': { borderColor: shellColors[500] },
    },
};

const heroTitleFieldSx = {
    ...heroPlainFieldSx,
    '& .MuiInputBase-input': {
        fontSize: '0.9375rem',
        fontWeight: 600,
        lineHeight: 1.3,
        py: 0.25,
        px: 0.5,
    },
};

const heroSubtitleFieldSx = {
    ...heroPlainFieldSx,
    mt: 0.5,
    '& .MuiInputBase-input': {
        fontSize: '0.875rem',
        lineHeight: 1.45,
        color: shellColors[500],
        py: 0.25,
        px: 0.5,
    },
    '& .MuiInputBase-input::placeholder': {
        color: shellColors[500],
        opacity: 1,
    },
};

const heroDescFieldSx = {
    ...heroPlainFieldSx,
    '& .MuiInputBase-input': {
        fontSize: '0.875rem',
        lineHeight: 1.55,
        py: 0.25,
        px: 0.5,
    },
    '& .MuiInputBase-input::placeholder': {
        color: shellColors[500],
        opacity: 1,
    },
};

const heroCategorySelectSx = {
    ...panelTextFieldSx,
    flex: 1,
    minWidth: 0,
    '& .MuiOutlinedInput-root': {
        bgcolor: 'transparent',
        fontSize: '0.8125rem',
    },
    '& .MuiSelect-select': { py: 0.85 },
};

const ViewDescription = ({ text }) => (
    <Typography
        variant="body2"
        color={text?.trim() ? 'text.primary' : 'text.secondary'}
        sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.55 }}
    >
        {text?.trim() ? text : '—'}
    </Typography>
);

const ProductEditModal = ({ open, productId, startInEdit = false, onClose, onSaved, onDeleted }) => {
    const { allProducts, allImages, allCategories, fetchProducts } = useContext(Context);
    const isNew = !productId;

    const product = useMemo(() => {
        if (!productId) return null;
        return allProducts.find((p) => p._id === String(productId)) || null;
    }, [allProducts, productId]);

    const primaryCategories = useMemo(
        () => (allCategories || []).filter((c) => c.kind === 'primary'),
        [allCategories],
    );
    const secondaryCategories = useMemo(
        () => (allCategories || []).filter((c) => c.kind === 'secondary'),
        [allCategories],
    );

    const [mainImg, setMainImg] = useState('');
    const [extraSubs, setExtraSubs] = useState([]);
    const [extraDets, setExtraDets] = useState([emptyDetail()]);
    const [title, setTitle] = useState('');
    const [subtitle, setSubtitle] = useState('');
    const [curDesc, setCurDesc] = useState('');
    const [curCategory, setCurCategory] = useState('');
    const [curSubCategory, setCurSubCategory] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [saveError, setSaveError] = useState('');
    const [formError, setFormError] = useState('');

    const [pickerOpen, setPickerOpen] = useState(false);
    const [pickerMain, setPickerMain] = useState(true);
    const [selectedImg, setSelectedImg] = useState(null);

    const notFound = open && !isNew && allProducts.length > 0 && !product;
    const isViewMode = !isNew && !isEditing;
    const busy = saving || deleting;

    const categoryCrumb = useMemo(
        () =>
            resolveCategoryBreadcrumb(curCategory, curSubCategory, [
                ...primaryCategories,
                ...secondaryCategories,
            ]),
        [curCategory, curSubCategory, primaryCategories, secondaryCategories],
    );
    const filledDetails = useMemo(
        () => sanitizeDetails(extraDets).filter((row) => row.title && row.value),
        [extraDets],
    );

    const secondaryForPrimary = useMemo(() => {
        if (!curCategory) return secondaryCategories;
        const matched = secondaryCategories.filter((s) => resolveParentKey(s) === curCategory);
        return matched.length ? matched : secondaryCategories;
    }, [curCategory, secondaryCategories]);

    const resetForm = useCallback(() => {
        setMainImg('');
        setExtraSubs([]);
        setExtraDets([emptyDetail()]);
        setTitle('');
        setSubtitle('');
        setCurDesc('');
        setCurSubCategory('');
        setCurCategory(primaryCategories[0]?.key || '');
        setSaveError('');
        setFormError('');
    }, [primaryCategories]);

    const hydrateFromProduct = useCallback((p) => {
        setMainImg(p.thumbnail || '');
        setCurCategory(p.tag || '');
        setCurSubCategory(p.secTag || '');
        setExtraSubs(Array.isArray(p.sub) ? p.sub : []);
        const chars = sanitizeDetails(p.chars);
        setExtraDets(chars.length ? chars : [emptyDetail()]);
        setCurDesc(p.desc || '');
        setTitle(p.title || '');
        setSubtitle(p.subtitle || '');
        setSaveError('');
        setFormError('');
    }, []);

    useEffect(() => {
        if (!open) {
            setIsEditing(false);
            setDeleteConfirmOpen(false);
            return;
        }
        setIsEditing(isNew || startInEdit);
        if (isNew) {
            resetForm();
        } else if (product) {
            hydrateFromProduct(product);
        }
    }, [open, isNew, startInEdit, product, resetForm, hydrateFromProduct, primaryCategories.length]);

    useEffect(() => {
        if (!curSubCategory) return;
        const valid = secondaryForPrimary.some((s) => s.key === curSubCategory);
        if (!valid) setCurSubCategory('');
    }, [curCategory, secondaryForPrimary, curSubCategory]);

    const openPicker = (main) => {
        setPickerMain(main);
        setSelectedImg(null);
        setPickerOpen(true);
    };

    const handleImagePick = () => {
        const match = allImages.find((img) => img.originalName === selectedImg);
        if (!match?.url) {
            setFormError('Επιλέξτε εικόνα από τη συλλογή.');
            return;
        }
        if (pickerMain) {
            setMainImg(match.url);
        } else if (!extraSubs.includes(match.url)) {
            setExtraSubs((prev) => [...prev, match.url]);
        }
        setPickerOpen(false);
        setFormError('');
    };

    const handleCancelEdit = () => {
        if (isNew) {
            onClose();
            return;
        }
        if (product) hydrateFromProduct(product);
        setIsEditing(false);
        setFormError('');
        setSaveError('');
    };

    const handleDelete = async () => {
        if (!productId) return;
        setDeleting(true);
        setSaveError('');
        try {
            await deleteProduct(productId);
            await fetchProducts();
            setDeleteConfirmOpen(false);
            onDeleted?.();
            onClose();
        } catch (err) {
            setSaveError(formatApiError(err));
            setDeleteConfirmOpen(false);
        } finally {
            setDeleting(false);
        }
    };

    const handleSave = async () => {
        setFormError('');
        setSaveError('');
        const payload = buildProductPayload({
            title,
            subtitle,
            mainImg,
            extraSubs,
            curCategory,
            curSubCategory,
            curDesc,
            extraDets,
        });
        const validationError = validateProductForm(payload);
        if (validationError) {
            setFormError(validationError);
            return;
        }

        setSaving(true);
        try {
            await saveProduct({
                product: payload,
                id: isNew ? undefined : productId,
            });
            await fetchProducts();
            onSaved?.();
            onClose();
        } catch (err) {
            setSaveError(formatApiError(err));
        } finally {
            setSaving(false);
        }
    };

    const updateDet = (index, field, value) => {
        setExtraDets((prev) =>
            prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
        );
    };

    const addDet = () => setExtraDets((prev) => [...prev, emptyDetail()]);

    const removeDet = (index) => {
        setExtraDets((prev) => {
            const next = prev.filter((_, i) => i !== index);
            return next.length ? next : [emptyDetail()];
        });
    };

    const dialogTitle = isNew
        ? 'Νέο προϊόν'
        : isViewMode
          ? 'Προϊόν'
          : 'Επεξεργασία προϊόντος';

    return (
        <>
            <Dialog
                open={open}
                onClose={() => !busy && onClose()}
                fullWidth
                maxWidth="md"
                scroll="paper"
                disableRestoreFocus
                disableAutoFocus
            >
                <DialogTitle sx={{ pr: 6 }}>
                    {dialogTitle}
                    <IconButton
                        aria-label="Κλείσιμο"
                        onClick={onClose}
                        disabled={busy}
                        sx={{ position: 'absolute', right: 12, top: 12 }}
                    >
                        <XMarkIcon style={{ width: 22, height: 22 }} />
                    </IconButton>
                </DialogTitle>

                <DialogContent dividers sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
                    {notFound ? (
                        <Typography color="text.secondary">Το προϊόν δεν βρέθηκε.</Typography>
                    ) : (
                        <Stack spacing={2.5}>
                            {(formError || saveError) && (
                                <Alert severity="error">{formError || saveError}</Alert>
                            )}

                            <FormSection>
                                <Box sx={{ width: '100%' }}>
                                    <Box sx={{ mb: 1.25 }}>
                                        {isViewMode ? (
                                            <>
                                                <Typography
                                                    variant="h6"
                                                    fontWeight={600}
                                                    sx={{ textAlign: 'left', lineHeight: 1.3 }}
                                                >
                                                    {title || '—'}
                                                </Typography>
                                                {subtitle?.trim() ? (
                                                    <Typography
                                                        variant="body2"
                                                        color="text.secondary"
                                                        sx={{ mt: 0.5, lineHeight: 1.45 }}
                                                    >
                                                        {subtitle}
                                                    </Typography>
                                                ) : null}
                                            </>
                                        ) : (
                                            <>
                                                <TextField
                                                    value={title}
                                                    onChange={(e) => setTitle(e.target.value)}
                                                    fullWidth
                                                    required
                                                    placeholder="Τίτλος προϊόντος"
                                                    sx={heroTitleFieldSx}
                                                />
                                                <TextField
                                                    value={subtitle}
                                                    onChange={(e) => setSubtitle(e.target.value)}
                                                    fullWidth
                                                    required
                                                    placeholder="Υπότιτλος"
                                                    sx={heroSubtitleFieldSx}
                                                />
                                            </>
                                        )}
                                    </Box>
                                    <Stack
                                        direction={{ xs: 'column', sm: 'row' }}
                                        spacing={2}
                                        alignItems="flex-start"
                                        sx={{ width: '100%' }}
                                    >
                                        <Box
                                            sx={{
                                                flexShrink: 0,
                                                width: { xs: '100%', sm: 'auto' },
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'flex-start',
                                                gap: 1,
                                            }}
                                        >
                                            <Box sx={mainThumbSx}>
                                                {mainImg ? (
                                                    <img
                                                        src={mainImg}
                                                        alt=""
                                                        style={{
                                                            maxWidth: '100%',
                                                            maxHeight: '100%',
                                                            objectFit: 'contain',
                                                        }}
                                                    />
                                                ) : (
                                                    <PhotoIcon
                                                        style={{
                                                            width: 40,
                                                            height: 40,
                                                            color: shellColors[500],
                                                        }}
                                                    />
                                                )}
                                            </Box>
                                            {!isViewMode && (
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    onClick={() => openPicker(true)}
                                                >
                                                    Επιλογή
                                                </Button>
                                            )}
                                        </Box>
                                        <Box
                                            sx={{
                                                flex: 1,
                                                minWidth: 0,
                                                width: { xs: '100%', sm: 'auto' },
                                                alignSelf: { sm: 'flex-start' },
                                            }}
                                        >
                                            {isViewMode ? (
                                                <ViewDescription text={curDesc} />
                                            ) : (
                                                <TextField
                                                    value={curDesc}
                                                    onChange={(e) => setCurDesc(e.target.value)}
                                                    multiline
                                                    minRows={3}
                                                    fullWidth
                                                    placeholder="Περιγραφή προϊόντος"
                                                    sx={heroDescFieldSx}
                                                />
                                            )}
                                            <Box sx={{ mt: 1.25 }}>
                                                {isViewMode ? (
                                                    <CategoryBreadcrumb
                                                        asChip
                                                        variant="caption"
                                                        primary={categoryCrumb.primary}
                                                        secondary={categoryCrumb.secondary}
                                                    />
                                                ) : (
                                                    <Stack
                                                        direction={{ xs: 'column', sm: 'row' }}
                                                        spacing={1}
                                                        useFlexGap
                                                    >
                                                        <FormControl
                                                            required
                                                            size="small"
                                                            sx={heroCategorySelectSx}
                                                        >
                                                            <Select
                                                                displayEmpty
                                                                value={
                                                                    primaryCategories.some(
                                                                        (c) => c.key === curCategory,
                                                                    )
                                                                        ? curCategory
                                                                        : ''
                                                                }
                                                                onChange={(e) => setCurCategory(e.target.value)}
                                                                renderValue={(selected) => {
                                                                    if (!selected) {
                                                                        return (
                                                                            <Typography
                                                                                variant="caption"
                                                                                color="text.secondary"
                                                                            >
                                                                                Κατηγορία
                                                                            </Typography>
                                                                        );
                                                                    }
                                                                    return (
                                                                        primaryCategories.find(
                                                                            (c) => c.key === selected,
                                                                        )?.label || selected
                                                                    );
                                                                }}
                                                            >
                                                                {!primaryCategories.length && (
                                                                    <MenuItem value="" disabled>
                                                                        Φόρτωση…
                                                                    </MenuItem>
                                                                )}
                                                                {primaryCategories.map((cat) => (
                                                                    <MenuItem key={cat.key} value={cat.key}>
                                                                        {cat.label}
                                                                    </MenuItem>
                                                                ))}
                                                            </Select>
                                                        </FormControl>
                                                        <FormControl size="small" sx={heroCategorySelectSx}>
                                                            <Select
                                                                displayEmpty
                                                                value={curSubCategory}
                                                                onChange={(e) =>
                                                                    setCurSubCategory(e.target.value)
                                                                }
                                                                renderValue={(selected) => {
                                                                    if (!selected) {
                                                                        return (
                                                                            <Typography
                                                                                variant="caption"
                                                                                color="text.secondary"
                                                                            >
                                                                                Υποκατηγορία
                                                                            </Typography>
                                                                        );
                                                                    }
                                                                    return (
                                                                        secondaryCategories.find(
                                                                            (c) => c.key === selected,
                                                                        )?.label || selected
                                                                    );
                                                                }}
                                                            >
                                                                <MenuItem value="">
                                                                    <em>Καμία</em>
                                                                </MenuItem>
                                                                {secondaryForPrimary.map((cat) => (
                                                                    <MenuItem key={cat.key} value={cat.key}>
                                                                        {cat.label}
                                                                    </MenuItem>
                                                                ))}
                                                            </Select>
                                                        </FormControl>
                                                    </Stack>
                                                )}
                                            </Box>
                                        </Box>
                                    </Stack>
                                </Box>
                            </FormSection>

                            {(extraSubs.length > 0 || !isViewMode) && (
                                <>
                                    <Divider />
                                    <FormSection title="Πρόσθετες εικόνες">
                                        <Stack
                                            direction="row"
                                            gap={1}
                                            alignItems="center"
                                            sx={{
                                                flexWrap: 'nowrap',
                                                overflowX: 'auto',
                                                width: '100%',
                                                pb: 0.25,
                                            }}
                                        >
                                            {extraSubs.map((url, index) => (
                                                <Box
                                                    key={`${url}-${index}`}
                                                    sx={{ position: 'relative', ...subThumbSx }}
                                                >
                                                    <img
                                                        src={url}
                                                        alt=""
                                                        style={{
                                                            maxWidth: '100%',
                                                            maxHeight: '100%',
                                                            objectFit: 'contain',
                                                        }}
                                                    />
                                                    {!isViewMode && (
                                                        <IconButton
                                                            size="small"
                                                            aria-label="Αφαίρεση εικόνας"
                                                            onClick={() =>
                                                                setExtraSubs((prev) =>
                                                                    prev.filter((_, i) => i !== index),
                                                                )
                                                            }
                                                            sx={{
                                                                position: 'absolute',
                                                                top: -6,
                                                                right: -6,
                                                                bgcolor: '#fff',
                                                                border: `1px solid ${shellColors[200]}`,
                                                                '&:hover': { bgcolor: shellColors[50] },
                                                            }}
                                                        >
                                                            <XMarkIcon style={{ width: 14, height: 14 }} />
                                                        </IconButton>
                                                    )}
                                                </Box>
                                            ))}
                                            {!isViewMode && (
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    startIcon={<PlusIcon style={{ width: 16, height: 16 }} />}
                                                    onClick={() => openPicker(false)}
                                                >
                                                    Προσθήκη
                                                </Button>
                                            )}
                                        </Stack>
                                    </FormSection>
                                </>
                            )}

                            <FormSection title="Λεπτομέρειες">
                                {isViewMode && !filledDetails.length ? (
                                    <Box
                                        sx={{
                                            py: 2.5,
                                            px: 2,
                                            textAlign: 'center',
                                            borderRadius: 2,
                                            border: `1px dashed ${shellColors[200]}`,
                                            bgcolor: shellColors[50],
                                        }}
                                    >
                                        <Typography variant="body2" color="text.secondary">
                                            Δεν έχουν οριστεί λεπτομέρειες.
                                        </Typography>
                                    </Box>
                                ) : (
                                    <>
                                        <TableContainer component={Paper} elevation={0} sx={detailsTableFrameSx}>
                                            <Table size="small" sx={detailsTableSx}>
                                                <TableBody>
                                                    {(isViewMode ? filledDetails : extraDets).map((row, index) => (
                                                        <TableRow
                                                            key={index}
                                                            sx={detailStripeRowSx(index, !isViewMode)}
                                                        >
                                                            <TableCell
                                                                component={isViewMode ? 'th' : 'td'}
                                                                scope="row"
                                                                sx={
                                                                    isViewMode
                                                                        ? {
                                                                              color: shellColors[700],
                                                                              fontSize: '0.8125rem',
                                                                              fontWeight: 500,
                                                                              lineHeight: 1.45,
                                                                          }
                                                                        : undefined
                                                                }
                                                            >
                                                                {isViewMode ? (
                                                                    row.title
                                                                ) : (
                                                                    <TextField
                                                                        value={row.title}
                                                                        onChange={(e) =>
                                                                            updateDet(index, 'title', e.target.value)
                                                                        }
                                                                        fullWidth
                                                                        size="small"
                                                                        placeholder="π.χ. Βάρος"
                                                                        sx={detailLabelFieldSx}
                                                                    />
                                                                )}
                                                            </TableCell>
                                                            <TableCell
                                                                sx={
                                                                    isViewMode
                                                                        ? {
                                                                              color: shellColors[900],
                                                                              fontSize: '0.875rem',
                                                                              fontWeight: 500,
                                                                              lineHeight: 1.5,
                                                                              whiteSpace: 'pre-wrap',
                                                                              wordBreak: 'break-word',
                                                                          }
                                                                        : { py: 1.1 }
                                                                }
                                                            >
                                                                {isViewMode ? (
                                                                    row.value
                                                                ) : (
                                                                    <Stack
                                                                        direction="row"
                                                                        alignItems="center"
                                                                        spacing={0.5}
                                                                    >
                                                                        <TextField
                                                                            value={row.value}
                                                                            onChange={(e) =>
                                                                                updateDet(
                                                                                    index,
                                                                                    'value',
                                                                                    e.target.value,
                                                                                )
                                                                            }
                                                                            fullWidth
                                                                            size="small"
                                                                            placeholder="π.χ. 12 kg"
                                                                            sx={detailValueFieldSx}
                                                                        />
                                                                        <IconButton
                                                                            className="detail-row-delete"
                                                                            aria-label="Διαγραφή λεπτομέρειας"
                                                                            onClick={() => removeDet(index)}
                                                                            size="small"
                                                                            sx={{
                                                                                flexShrink: 0,
                                                                                color: shellColors[500],
                                                                                '&:hover': {
                                                                                    color: shellColors[900],
                                                                                    bgcolor: 'rgba(24, 24, 27, 0.06)',
                                                                                },
                                                                            }}
                                                                        >
                                                                            <TrashIcon
                                                                                style={{ width: 18, height: 18 }}
                                                                            />
                                                                        </IconButton>
                                                                    </Stack>
                                                                )}
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </TableContainer>
                                        {!isViewMode && (
                                            <Button
                                                size="small"
                                                startIcon={<PlusIcon style={{ width: 16, height: 16 }} />}
                                                onClick={addDet}
                                                sx={{ mt: 1.25, alignSelf: 'flex-start' }}
                                            >
                                                Λεπτομέρεια
                                            </Button>
                                        )}
                                    </>
                                )}
                            </FormSection>
                        </Stack>
                    )}
                </DialogContent>

                <DialogActions
                    sx={{
                        px: 3,
                        py: 2,
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 1,
                    }}
                >
                    <Box>
                        {!isNew && isEditing && !notFound && (
                            <Button
                                color="error"
                                disabled={busy}
                                startIcon={<TrashIcon style={{ width: 18, height: 18 }} />}
                                onClick={() => setDeleteConfirmOpen(true)}
                            >
                                Διαγραφή
                            </Button>
                        )}
                    </Box>
                    <Stack direction="row" spacing={1}>
                        {isViewMode ? (
                            <>
                                <Button onClick={onClose} sx={panelButtonSecondary}>
                                    Κλείσιμο
                                </Button>
                                <Button
                                    onClick={() => setIsEditing(true)}
                                    sx={panelButtonPrimary}
                                    startIcon={<PencilSquareIcon style={{ width: 18, height: 18 }} />}
                                >
                                    Επεξεργασία
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button onClick={handleCancelEdit} disabled={busy} sx={panelButtonSecondary}>
                                    {isNew ? 'Ακύρωση' : 'Πίσω'}
                                </Button>
                                <Button
                                    onClick={handleSave}
                                    disabled={busy || notFound}
                                    sx={panelButtonPrimary}
                                >
                                    {saving ? (
                                        <CircularProgress size={22} color="inherit" />
                                    ) : (
                                        'Αποθήκευση'
                                    )}
                                </Button>
                            </>
                        )}
                    </Stack>
                </DialogActions>
            </Dialog>

            <Dialog open={deleteConfirmOpen} onClose={() => !deleting && setDeleteConfirmOpen(false)} maxWidth="xs" fullWidth>
                <DialogTitle>Διαγραφή προϊόντος</DialogTitle>
                <DialogContent>
                    <Typography variant="body2">
                        {`Να διαγραφεί οριστικά το προϊόν «${title}»;`}
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={() => setDeleteConfirmOpen(false)} disabled={deleting} sx={panelButtonSecondary}>
                        Ακύρωση
                    </Button>
                    <Button color="error" variant="contained" onClick={handleDelete} disabled={deleting}>
                        {deleting ? <CircularProgress size={22} color="inherit" /> : 'Διαγραφή'}
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={pickerOpen} onClose={() => setPickerOpen(false)} fullWidth maxWidth="sm">
                <DialogTitle>
                    {pickerMain ? 'Επιλογή κύριας εικόνας' : 'Προσθήκη εικόνας'}
                </DialogTitle>
                <DialogContent dividers sx={{ minHeight: 280 }}>
                    <UploadTable item={selectedImg} setItem={setSelectedImg} preserveAspect />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setPickerOpen(false)} sx={panelButtonSecondary}>
                        Ακύρωση
                    </Button>
                    <Button onClick={handleImagePick} sx={panelButtonPrimary}>
                        Επιλογή
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default ProductEditModal;