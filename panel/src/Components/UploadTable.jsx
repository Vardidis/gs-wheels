import React, { useContext } from 'react';
import { Box, ImageList, ImageListItem } from '@mui/material';
import { Context } from './Context';
import { shellColors } from '../theme';

const UploadTable = ({ item, setItem, images, preserveAspect }) => {
    const { isDesktop, allImages } = useContext(Context);
    const list = images !== undefined ? images : allImages;

    const handleImageClick = (filename) => {
        setItem(item === filename ? null : filename);
    };

    return (
        <ImageList
            cols={isDesktop ? 4 : 2}
            gap={12}
            variant={preserveAspect ? 'standard' : 'masonry'}
            sx={{ m: 0, width: '100%' }}
        >
            {list.map((image) => (
                <ImageListItem
                    key={image.originalName || image.url}
                    onClick={() => handleImageClick(image.originalName)}
                    sx={{
                        cursor: 'pointer',
                        border: '1px solid',
                        borderColor: item === image.originalName ? shellColors[900] : shellColors[200],
                        borderRadius: 1.5,
                        overflow: 'hidden',
                        bgcolor: shellColors[50],
                        transition: 'border-color 0.15s ease',
                        '&:hover': { borderColor: shellColors[500] },
                    }}
                >
                    {preserveAspect ? (
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '100%',
                                minHeight: 140,
                                maxHeight: 240,
                                p: 1,
                            }}
                        >
                            <Box
                                component="img"
                                src={image.url}
                                alt={image.originalName}
                                loading="lazy"
                                sx={{
                                    display: 'block',
                                    maxWidth: '100%',
                                    maxHeight: 220,
                                    width: 'auto',
                                    height: 'auto',
                                    objectFit: 'contain',
                                }}
                            />
                        </Box>
                    ) : (
                        <img
                            src={image.url}
                            alt={image.originalName}
                            loading="lazy"
                            style={{
                                height: 200,
                                width: '100%',
                                objectFit: 'cover',
                                display: 'block',
                            }}
                        />
                    )}
                </ImageListItem>
            ))}
        </ImageList>
    );
};

export default UploadTable;