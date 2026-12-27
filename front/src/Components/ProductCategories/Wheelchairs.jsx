import React, { useState, useEffect, useContext } from "react";
import { Stack } from "@mui/material";
import { Context } from "../Context";
import ProductMenu from "../ProductMenu";

const SEC_TAGS = ['lightweight', 'athletic', 'gallerian', 'portfolio'];

const Wheelchairs = () => {
    const { allProducts } = useContext(Context);
    const [items, setItems] = useState([]);

    useEffect(() => {
        const sortedData = SEC_TAGS.flatMap((secTag) =>
            allProducts.filter((product) => product.secTag === secTag),
        );
        setItems(sortedData);
    }, [allProducts]);

    return (
        <Stack sx={{ width: '100%' }}>
            <ProductMenu items={items} />
        </Stack>
    );
};

export default Wheelchairs;