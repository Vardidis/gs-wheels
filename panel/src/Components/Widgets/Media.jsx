import React, { useContext } from 'react';
import { Grid, Typography } from '@mui/material';
import { Context } from '../Context';
import DashboardWidget from '../ui/DashboardWidget';
import { shellColors } from '../../theme';

const Media = () => {
    const { allImages } = useContext(Context);

    return (
        <DashboardWidget title="Πολυμέσα" count={allImages.length}>
            <Grid container columnSpacing={1} rowSpacing={1}>
                {allImages.slice(0, 6).map((image) => (
                    <Grid item size={4} key={image.originalName || image.url}>
                        <img
                            src={image.url}
                            alt=""
                            style={{
                                width: '100%',
                                aspectRatio: '1',
                                objectFit: 'cover',
                                borderRadius: 8,
                                border: `1px solid ${shellColors[200]}`,
                            }}
                        />
                    </Grid>
                ))}
            </Grid>
            {allImages.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                    Δεν υπάρχουν αρχεία
                </Typography>
            )}
        </DashboardWidget>
    );
};

export default Media;