import React, { useEffect, useMemo, useState } from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    IconButton,
    InputLabel,
    MenuItem,
    Tooltip,
    Paper,
    Select,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from '@mui/material';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';
import { createCategory, deleteCategory, fetchCategories, updateCategory } from '../api/categories';
import { panelButtonPrimary, panelButtonSecondary } from './ui/panelButtons';
import { shellColors } from '../theme';
import { buildCategoryRows, resolveParentKey } from '../utils/categoryTree';

const outlinedTableSx = {
    '& .MuiTableCell-root': {
        border: 0,
        py: 1.25,
        px: 1.5,
    },
    '& .MuiTableHead .MuiTableCell-root': {
        bgcolor: shellColors[100],
        color: shellColors[800],
        fontWeight: 600,
        fontSize: '0.8125rem',
    },
    '& .MuiTableBody .MuiTableRow--primary:hover .MuiTableCell-root': {
        bgcolor: shellColors[50],
    },
    '& .MuiTableBody .MuiTableRow--child:hover .MuiTableCell-root': {
        bgcolor: shellColors[50],
    },
};

const CategoryManageModal = ({ open, onClose, onChanged }) => {
    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [mode, setMode] = useState('list');
    const [form, setForm] = useState({ label: '', kind: 'primary', parentKey: '' });
    const [editingId, setEditingId] = useState(null);

    const tableRows = useMemo(() => buildCategoryRows(list), [list]);

    const primaryOptions = useMemo(
        () => list.filter((c) => c.kind === 'primary'),
        [list],
    );

    const load = async () => {
        setLoading(true);
        setError('');
        try {
            const data = await fetchCategories();
            setList(data);
        } catch {
            setError('Αποτυχία φόρτωσης κατηγοριών');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (open) {
            setMode('list');
            setEditingId(null);
            load();
        }
    }, [open]);

    const startAdd = () => {
        setForm({ label: '', kind: 'primary', parentKey: '' });
        setEditingId(null);
        setMode('add');
    };

    const startEdit = (row) => {
        setForm({
            label: row.label,
            kind: row.kind,
            parentKey: resolveParentKey(row) || '',
        });
        setEditingId(row._id);
        setMode('edit');
    };

    const handleSave = async () => {
        setError('');
        if (!form.label.trim()) {
            setError('Συμπληρώστε την ετικέτα της κατηγορίας.');
            return;
        }
        if (form.kind === 'secondary' && !form.parentKey) {
            setError('Επιλέξτε γονική κατηγορία για την υποκατηγορία.');
            return;
        }
        try {
            const payload = {
                label: form.label.trim(),
                kind: form.kind,
                parentKey: form.kind === 'secondary' ? form.parentKey || undefined : undefined,
            };
            if (mode === 'add') {
                await createCategory(payload);
            } else if (editingId) {
                await updateCategory(editingId, payload);
            }
            await load();
            onChanged?.();
            setMode('list');
        } catch (err) {
            setError(err.response?.data?.error || 'Αποτυχία αποθήκευσης');
        }
    };

    const handleDelete = async (row) => {
        if (!window.confirm(`Διαγραφή κατηγορίας «${row.label}»;`)) return;
        setError('');
        try {
            await deleteCategory(row._id);
            await load();
            onChanged?.();
        } catch (err) {
            setError(err.response?.data?.error || 'Αποτυχία διαγραφής');
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
            <DialogTitle>Διαχείριση κατηγοριών</DialogTitle>
            <DialogContent>
                {error && (
                    <Typography color="error" variant="body2" sx={{ mb: 2 }}>
                        {error}
                    </Typography>
                )}

                {mode === 'list' ? (
                    <>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            Οι υποκατηγορίες εμφανίζονται κάτω από την κύρια κατηγορία που τις περιέχει στο eshop.
                        </Typography>
                        <TableContainer
                            component={Paper}
                            elevation={0}
                            sx={{
                                border: `1px solid ${shellColors[300]}`,
                                borderRadius: 1.5,
                                overflow: 'hidden',
                                bgcolor: '#fff',
                            }}
                        >
                            <Table size="small" sx={outlinedTableSx}>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Ετικέτα</TableCell>
                                        <TableCell>Τύπος</TableCell>
                                        <TableCell align="right">Προϊόντα</TableCell>
                                        <TableCell align="right">Ενέργειες</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {tableRows.map((entry, index) => {
                                        if (entry.sectionLabel) {
                                            return (
                                                <TableRow key={`section-${index}`}>
                                                    <TableCell
                                                        colSpan={4}
                                                        sx={{
                                                            bgcolor: shellColors[100],
                                                            py: 0.75,
                                                        }}
                                                    >
                                                        <Typography
                                                            variant="caption"
                                                            fontWeight={600}
                                                            color="text.secondary"
                                                            sx={{ textTransform: 'uppercase', letterSpacing: 0.4 }}
                                                        >
                                                            {entry.sectionLabel}
                                                        </Typography>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        }

                                        const row = entry.category;
                                        const isChild = entry.depth === 1;

                                        return (
                                            <TableRow
                                                key={row._id}
                                                className={isChild ? 'MuiTableRow--child' : 'MuiTableRow--primary'}
                                                sx={
                                                    isChild
                                                        ? {
                                                              '& .MuiTableCell-root': {
                                                                  py: 0.75,
                                                                  bgcolor: 'rgba(250, 250, 250, 0.9)',
                                                              },
                                                          }
                                                        : {
                                                              '& .MuiTableCell-root': {
                                                                  bgcolor: '#fff',
                                                              },
                                                          }
                                                }
                                            >
                                                <TableCell sx={{ pl: isChild ? 4.5 : 1.5 }}>
                                                    <Typography
                                                        variant={isChild ? 'caption' : 'body2'}
                                                        sx={{
                                                            fontWeight: isChild ? 400 : 600,
                                                            color: isChild ? 'text.secondary' : 'text.primary',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 0.75,
                                                        }}
                                                    >
                                                        {isChild ? (
                                                            <Box
                                                                component="span"
                                                                sx={{
                                                                    color: shellColors[400],
                                                                    fontSize: '0.7rem',
                                                                }}
                                                            >
                                                                └
                                                            </Box>
                                                        ) : null}
                                                        {row.label}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Typography
                                                        variant={isChild ? 'caption' : 'body2'}
                                                        color={isChild ? 'text.secondary' : 'text.primary'}
                                                    >
                                                        {row.kind === 'primary' ? 'Κύρια' : 'Υποκατηγορία'}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell align="right">
                                                    <Typography
                                                        variant={isChild ? 'caption' : 'body2'}
                                                        color={isChild ? 'text.secondary' : 'text.primary'}
                                                    >
                                                        {row.productCount}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell align="right">
                                                    <Stack direction="row" spacing={0.25} justifyContent="flex-end">
                                                        <Tooltip title="Επεξεργασία">
                                                            <IconButton
                                                                size="small"
                                                                aria-label={`Επεξεργασία ${row.label}`}
                                                                onClick={() => startEdit(row)}
                                                                sx={{
                                                                    color: shellColors[600],
                                                                    '&:hover': { bgcolor: shellColors[100] },
                                                                }}
                                                            >
                                                                <PencilSquareIcon
                                                                    style={{
                                                                        width: isChild ? 17 : 19,
                                                                        height: isChild ? 17 : 19,
                                                                    }}
                                                                />
                                                            </IconButton>
                                                        </Tooltip>
                                                        <Tooltip
                                                            title={
                                                                row.productCount > 0
                                                                    ? 'Δεν διαγράφεται — υπάρχουν προϊόντα'
                                                                    : 'Διαγραφή'
                                                            }
                                                        >
                                                            <span>
                                                                <IconButton
                                                                    size="small"
                                                                    aria-label={`Διαγραφή ${row.label}`}
                                                                    disabled={row.productCount > 0}
                                                                    onClick={() => handleDelete(row)}
                                                                    sx={{
                                                                        color: shellColors[600],
                                                                        '&:hover': {
                                                                            bgcolor: shellColors[100],
                                                                            color: 'error.main',
                                                                        },
                                                                        '&.Mui-disabled': {
                                                                            color: shellColors[300],
                                                                        },
                                                                    }}
                                                                >
                                                                    <TrashIcon
                                                                        style={{
                                                                            width: isChild ? 17 : 19,
                                                                            height: isChild ? 17 : 19,
                                                                        }}
                                                                    />
                                                                </IconButton>
                                                            </span>
                                                        </Tooltip>
                                                    </Stack>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                    {!loading && list.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={4}>
                                                <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
                                                    Δεν υπάρχουν κατηγορίες
                                                </Typography>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </>
                ) : (
                    <Stack spacing={2} sx={{ pt: 1 }}>
                        <TextField
                            label="Ετικέτα"
                            value={form.label}
                            onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                            fullWidth
                            required
                        />
                        <FormControl fullWidth>
                            <InputLabel>Τύπος</InputLabel>
                            <Select
                                label="Τύπος"
                                value={form.kind}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        kind: e.target.value,
                                        parentKey: e.target.value === 'primary' ? '' : f.parentKey,
                                    }))
                                }
                            >
                                <MenuItem value="primary">Κύρια</MenuItem>
                                <MenuItem value="secondary">Υποκατηγορία</MenuItem>
                            </Select>
                        </FormControl>
                        {form.kind === 'secondary' && (
                            <FormControl fullWidth>
                                <InputLabel>Γονική κατηγορία</InputLabel>
                                <Select
                                    label="Γονική κατηγορία"
                                    value={form.parentKey}
                                    onChange={(e) => setForm((f) => ({ ...f, parentKey: e.target.value }))}
                                >
                                    {primaryOptions.map((p) => (
                                        <MenuItem key={p.key} value={p.key}>
                                            {p.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}
                    </Stack>
                )}
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                {mode === 'list' ? (
                    <>
                        <Button onClick={onClose} sx={panelButtonSecondary}>
                            Κλείσιμο
                        </Button>
                        <Button onClick={startAdd} sx={panelButtonPrimary}>
                            Νέα κατηγορία
                        </Button>
                    </>
                ) : (
                    <>
                        <Button onClick={() => setMode('list')} sx={panelButtonSecondary}>
                            Πίσω
                        </Button>
                        <Button onClick={handleSave} sx={panelButtonPrimary}>
                            {mode === 'add' ? 'Προσθήκη' : 'Ενημέρωση'}
                        </Button>
                    </>
                )}
            </DialogActions>
        </Dialog>
    );
};

export default CategoryManageModal;