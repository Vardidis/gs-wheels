import React, { useContext } from 'react';
import { Grid, Typography } from '@mui/material';
import { Context } from '../Context';
import DashboardWidget from '../ui/DashboardWidget';
import { shellColors } from '../../theme';

const Products = () => {
    const { allProducts } = useContext(Context);

    return (
        <DashboardWidget title="Προϊόντα" count={allProducts.length}>
            <Grid container columnSpacing={1} rowSpacing={1}>
                {allProducts.slice(0, 6).map((product) => (
                    <Grid item size={4} key={product._id}>
                        <img
                            src={product.thumbnail}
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
            {allProducts.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                    Δεν υπάρχουν προϊόντα
                </Typography>
            )}
        </DashboardWidget>
    );
};

export default Products;