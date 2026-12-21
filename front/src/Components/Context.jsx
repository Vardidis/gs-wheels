import { createContext, useState, useEffect, useCallback } from "react";
import axios from 'axios';
import { fetchAllProducts } from '../api/products';
import { fetchSuccessStories } from '../api/media';

export const Context = createContext(null);

const ContextProvider = (props) => {
    const [isDesktop, setIsDesktop] = useState(true);
    const [allProducts, setAllProducts] = useState([]);
    const [allStories, setAllStories] = useState([]);
    const [navSelection, setNavSelection] = useState(0);
    const [allTexts, setAllTexts] = useState([]);

    const fetchStories = useCallback(async () => {
        try {
            const stories = await fetchSuccessStories();
            setAllStories(stories);
        } catch (error) {
            console.error('fetchStories failed:', error);
            setAllStories([]);
        }
    }, []);

    const contextValue = {
        isDesktop,
        setIsDesktop,
        allProducts,
        allStories,
        fetchStories,
        navSelection,
        setNavSelection,
        allTexts,
    };

    useEffect(() => {
        fetchAllProducts()
            .then(setAllProducts)
            .catch((error) => {
                console.error('fetchProducts failed:', error);
                setAllProducts([]);
            });

        axios
            .get(`${process.env.REACT_APP_BACKEND}/api/all-texts`)
            .then((response) => {
                setAllTexts(response.data);
            })
            .catch((error) => {
                console.error('fetchTexts failed:', error);
                setAllTexts([]);
            });

        fetchStories();
    }, [fetchStories]);

    return(
        <Context.Provider value={contextValue}>
            {props.children}
        </Context.Provider>
    )
}

export default ContextProvider;