import React, { useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Context } from '../Context';
import {
    Box,
    Button,
    Divider,
    List,
    ListItemButton,
    Snackbar,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { PhotoIcon } from '@heroicons/react/24/outline';
import axios from 'axios';
import { uploadSuccessStoryImage } from '../../api/media';
import { panelButtonPrimary, panelButtonSecondary, panelTextFieldSx } from '../ui/panelButtons';
import { shellColors } from '../../theme';

const SIDEBAR_WIDTH = 300;

const emptyForm = () => ({
    id: null,
    name: '',
    title: '',
    paragraphs: [''],
    icon: null,
});

const storyToForm = (story) => {
    if (!story) return emptyForm();
    const raw = story.text != null ? String(story.text) : '';
  const paragraphs = raw.includes('\n\n')
        ? raw.split('\n\n').filter((p) => p.length > 0)
        : [raw || ''];
    return {
        id: story._id || null,
        name: story.name || '',
        title: story.title || '',
        paragraphs: paragraphs.length ? paragraphs : [''],
        icon: story.icon || null,
    };
};

const serializeFormSnapshot = (formState) => ({
    id: formState.id || null,
    name: (formState.name || '').trim(),
    title: (formState.title || '').trim(),
    paragraphs: (formState.paragraphs || []).map((p) => String(p).trim()),
    icon: formState.icon || null,
});

const snapshotKey = (formState) => JSON.stringify(serializeFormSnapshot(formState));

const SucStories = () => {
    const { allStories, fetchStories } = useContext(Context);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarText, setSnackbarText] = useState('');
    const [form, setForm] = useState(emptyForm);
    const [baselineKey, setBaselineKey] = useState(() => snapshotKey(emptyForm()));
    const [saving, setSaving] = useState(false);
    const fileInputRef = useRef(null);

    const isEditing = Boolean(form.id);

    const startNewStory = useCallback(() => {
        const next = emptyForm();
        setForm(next);
        setBaselineKey(snapshotKey(next));
    }, []);

    const selectStory = useCallback((story) => {
        const next = storyToForm(story);
        setForm(next);
        setBaselineKey(snapshotKey(next));
    }, []);

    const canSave = useMemo(() => {
        const snap = serializeFormSnapshot(form);
        const allBlank =
            !snap.name && !snap.title && !snap.icon && snap.paragraphs.every((p) => !p);
        const dirty = snapshotKey(form) !== baselineKey;
        if (form.id) return dirty;
        return !allBlank;
    }, [form, baselineKey]);

    const handleUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        e.target.value = '';

        if (file.type !== 'image/jpeg') {
            setSnackbarText('Σφάλμα! Ανεβάστε μόνο αρχείο εικόνας jpg ή jpeg!');
            setSnackbarOpen(true);
            return;
        }

        try {
            const data = await uploadSuccessStoryImage(file);
            if (data?.readUrl) {
                setForm((prev) => ({ ...prev, icon: data.readUrl }));
                setSnackbarText('Το αρχείο ανέβηκε με επιτυχία');
                setSnackbarOpen(true);
            } else {
                setSnackbarText('Σφάλμα κατά την αποθήκευση του αρχείου. Δοκιμάστε ξανά');
                setSnackbarOpen(true);
            }
        } catch {
            setSnackbarText('Error uploading your file');
            setSnackbarOpen(true);
        }
    };

    const handleStoreStory = async () => {
        const name = form.name.trim();
        const title = form.title.trim();
        const paragraphs = form.paragraphs.map((p) => p.trim()).filter(Boolean);
        const text = paragraphs.join('\n\n');
        const icon = form.icon;

        if (!name || !title || !text || !icon) {
            setSnackbarText('Συμπληρώστε όλα τα πεδία');
            setSnackbarOpen(true);
            return;
        }

        setSaving(true);
        try {
            const payload = {
                name,
                icon,
                title,
                text,
                ...(form.id ? { id: form.id } : {}),
            };
            const response = await axios.post(`${process.env.REACT_APP_BACKEND}/upload-story`, {
                form: payload,
            });
            const ok = response.data?.success;
            setSnackbarText(
                ok
                    ? isEditing
                        ? 'Οι αλλαγές αποθηκεύτηκαν'
                        : 'Το success story δημιουργήθηκε με επιτυχία'
                    : 'Σφάλμα κατά την αποθήκευση',
            );
            setSnackbarOpen(true);
            if (ok) {
                const savedId = form.id;
                await fetchStories();
                if (!savedId) {
                    startNewStory();
                } else {
                    const savedForm = {
                        ...form,
                        name,
                        title,
                        paragraphs,
                        icon,
                    };
                    setForm(savedForm);
                    setBaselineKey(snapshotKey(savedForm));
                }
            }
        } catch {
            setSnackbarText('Σφάλμα κατά την αποθήκευση');
            setSnackbarOpen(true);
        } finally {
            setSaving(false);
        }
    };

    const updateParagraph = (index, value) => {
        setForm((prev) => {
            const paragraphs = [...prev.paragraphs];
            paragraphs[index] = value;
            return { ...prev, paragraphs };
        });
    };

    const addParagraph = () => {
        setForm((prev) => ({ ...prev, paragraphs: [...prev.paragraphs, ''] }));
    };

    const removeParagraph = () => {
        setForm((prev) =>
            prev.paragraphs.length > 1
                ? { ...prev, paragraphs: prev.paragraphs.slice(0, -1) }
                : prev,
        );
    };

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
            <Snackbar
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                autoHideDuration={3000}
                open={snackbarOpen}
                onClose={() => setSnackbarOpen(false)}
                message={snackbarText}
            />

            <Box
                sx={{
                    flex: 1,
                    minHeight: 0,
                    display: 'flex',
                    flexDirection: { xs: 'column', md: 'row' },
                    overflow: 'hidden',
                }}
            >
                <Box
                    sx={{
                        flex: 1,
                        minWidth: 0,
                        minHeight: 0,
                        overflowY: 'auto',
                        order: { xs: 2, md: 1 },
                    }}
                >
                    <Stack spacing={2.5} sx={{ width: '100%', p: 0, m: 0 }}>
                        <Box sx={{ px: 2, pt: 2 }}>
                            <Typography variant="subtitle1" fontWeight={600}>
                                {isEditing ? 'Επεξεργασία success story' : 'Νέο success story'}
                            </Typography>
                        </Box>

                        <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={2.5}
                            alignItems="flex-start"
                            sx={{ px: 2 }}
                        >
                            <Box
                                role="button"
                                tabIndex={0}
                                onClick={() => fileInputRef.current?.click()}
                                onKeyDown={(ev) => ev.key === 'Enter' && fileInputRef.current?.click()}
                                sx={{
                                    width: { xs: '100%', sm: 200 },
                                    aspectRatio: '1',
                                    flexShrink: 0,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: 1,
                                    borderRadius: 1.5,
                                    border: `1px dashed ${shellColors[200]}`,
                                    bgcolor: shellColors[100],
                                    cursor: 'pointer',
                                    overflow: 'hidden',
                                    '&:hover': {
                                        borderColor: shellColors[500],
                                        bgcolor: shellColors[50],
                                    },
                                }}
                            >
                                <input
                                    ref={fileInputRef}
                                    onChange={handleUpload}
                                    style={{ display: 'none' }}
                                    type="file"
                                    accept=".jpg,.jpeg"
                                />
                                {form.icon ? (
                                    <img
                                        src={form.icon}
                                        alt=""
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                ) : (
                                    <>
                                        <PhotoIcon
                                            style={{ width: 40, height: 40, color: shellColors[500] }}
                                        />
                                        <Typography variant="body2" fontWeight={500} color="text.secondary">
                                            Προσθήκη εικόνας
                                        </Typography>
                                    </>
                                )}
                            </Box>

                            <Stack spacing={2} sx={{ flex: 1, width: '100%' }}>
                                <TextField
                                    label="Όνομα"
                                    value={form.name}
                                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                                    fullWidth
                                    sx={panelTextFieldSx}
                                />
                                <TextField
                                    label="Τίτλος"
                                    value={form.title}
                                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                                    fullWidth
                                    sx={panelTextFieldSx}
                                />
                            </Stack>
                        </Stack>

                        <Box sx={{ px: 2 }}>
                            {form.paragraphs.map((paragraph, index) => (
                                <TextField
                                    key={index}
                                    label={index === 0 ? 'Κείμενο' : 'Επιπλέον παράγραφος'}
                                    value={paragraph}
                                    onChange={(e) => updateParagraph(index, e.target.value)}
                                    multiline
                                    minRows={index === 0 ? 6 : 4}
                                    fullWidth
                                    sx={{ ...panelTextFieldSx, mt: index === 0 ? 0 : 2 }}
                                />
                            ))}
                        </Box>

                        <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ px: 2, pb: 2 }}>
                            <Button size="small" onClick={addParagraph} sx={panelButtonSecondary}>
                                Προσθήκη παραγράφου
                            </Button>
                            {form.paragraphs.length > 1 && (
                                <Button size="small" onClick={removeParagraph} sx={panelButtonSecondary}>
                                    Αφαίρεση παραγράφου
                                </Button>
                            )}
                        </Stack>
                    </Stack>
                </Box>

                <Box
                    sx={{
                        width: { xs: '100%', md: SIDEBAR_WIDTH },
                        flexShrink: 0,
                        minHeight: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        borderLeft: { md: `1px solid ${shellColors[200]}` },
                        borderTop: { xs: `1px solid ${shellColors[200]}`, md: 'none' },
                        bgcolor: shellColors[50],
                        order: { xs: 1, md: 2 },
                    }}
                >
                    <Box sx={{ px: 2, py: 1.5, flexShrink: 0 }}>
                        <Typography variant="subtitle2" fontWeight={600}>
                            Success stories
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            {allStories.length} συνολικά
                        </Typography>
                    </Box>
                    <Divider />
                    <List
                        dense
                        disablePadding
                        sx={{
                            flex: 1,
                            overflowY: 'auto',
                            py: 0.5,
                        }}
                    >
                        {allStories.length === 0 ? (
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ px: 2, py: 2, textAlign: 'center' }}
                            >
                                Δεν υπάρχουν ακόμη stories.
                            </Typography>
                        ) : (
                            allStories.map((story) => {
                                const storyId = story._id;
                                const selected = form.id && storyId === form.id;
                                return (
                                    <ListItemButton
                                        key={storyId || story.name}
                                        selected={selected}
                                        onClick={() => selectStory(story)}
                                        sx={{
                                            px: 1.5,
                                            py: 1,
                                            alignItems: 'flex-start',
                                            borderRadius: 0,
                                            '&.Mui-selected': {
                                                bgcolor: shellColors[200],
                                                '&:hover': { bgcolor: shellColors[200] },
                                            },
                                        }}
                                    >
                                        <Stack
                                            direction="row"
                                            spacing={1.25}
                                            alignItems="center"
                                            sx={{ minWidth: 0 }}
                                        >
                                            <Box
                                                sx={{
                                                    width: 52,
                                                    height: 52,
                                                    flexShrink: 0,
                                                    borderRadius: 1,
                                                    overflow: 'hidden',
                                                    bgcolor: '#fff',
                                                    border: `1px solid ${shellColors[200]}`,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                }}
                                            >
                                                {story.icon ? (
                                                    <img
                                                        src={story.icon}
                                                        alt=""
                                                        style={{
                                                            width: '100%',
                                                            height: '100%',
                                                            objectFit: 'cover',
                                                        }}
                                                    />
                                                ) : (
                                                    <PhotoIcon
                                                        style={{
                                                            width: 22,
                                                            height: 22,
                                                            color: shellColors[500],
                                                        }}
                                                    />
                                                )}
                                            </Box>
                                            <Box sx={{ minWidth: 0 }}>
                                                <Typography variant="body2" fontWeight={600} noWrap>
                                                    {story.name || '—'}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" noWrap>
                                                    {story.title || '—'}
                                                </Typography>
                                            </Box>
                                        </Stack>
                                    </ListItemButton>
                                );
                            })
                        )}
                    </List>
                    <Box
                        sx={{
                            flexShrink: 0,
                            p: 2,
                            borderTop: `1px solid ${shellColors[200]}`,
                            bgcolor: '#fff',
                        }}
                    >
                        <Button
                            fullWidth
                            onClick={handleStoreStory}
                            disabled={saving || !canSave}
                            sx={panelButtonPrimary}
                        >
                            {saving ? 'Αποθήκευση…' : 'Αποθήκευση'}
                        </Button>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
};

export default SucStories;