import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const ProductEditorContext = createContext(null);

export function ProductEditorProvider({ children }) {
    const [state, setState] = useState({
        open: false,
        productId: null,
        startInEdit: false,
    });

    const openNewProduct = useCallback(() => {
        setState({ open: true, productId: null, startInEdit: true });
    }, []);

    const openProduct = useCallback((productId, startInEdit = false) => {
        setState({
            open: true,
            productId: productId != null ? String(productId) : null,
            startInEdit,
        });
    }, []);

    const closeProductEditor = useCallback(() => {
        setState({ open: false, productId: null, startInEdit: false });
    }, []);

    const value = useMemo(
        () => ({
            ...state,
            openNewProduct,
            openProduct,
            closeProductEditor,
        }),
        [state, openNewProduct, openProduct, closeProductEditor],
    );

    return <ProductEditorContext.Provider value={value}>{children}</ProductEditorContext.Provider>;
}

export function useProductEditor() {
    const ctx = useContext(ProductEditorContext);
    if (!ctx) {
        throw new Error('useProductEditor must be used within ProductEditorProvider');
    }
    return ctx;
}