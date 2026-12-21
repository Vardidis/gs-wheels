import { createContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { fetchGalleryImages, fetchSuccessStories } from '../api/media';
import { fetchCategories as fetchCategoriesApi } from '../api/categories';

export const Context = createContext(null);

const PANEL_TOKEN_KEY = 'panelToken';

const ContextProvider = (props) => {
    const [isDesktop, setIsDesktop] = useState(true);
    const [allProducts, setAllProducts] = useState([]);
    const [allMessages, setAllMessages] = useState([]);
    const [allImages, setAllImages] = useState([]);
    const [allTexts, setAllTexts] = useState([]);
    const [isAdmin, setIsAdmin] = useState(false);
    const [authReady, setAuthReady] = useState(false);
    const [allStories, setAllStories] = useState([]);
    const [allCategories, setAllCategories] = useState([]);

    const submitTexts = () =>
        axios.post(`${process.env.REACT_APP_BACKEND}/submit-texts`, { texts: allTexts });

    const login = async (username, password) => {
        try {
            const response = await axios.post(`${process.env.REACT_APP_BACKEND}/login`, {
                username,
                password,
            });

            if (response.data.success && response.data.token) {
                localStorage.setItem(PANEL_TOKEN_KEY, response.data.token);
                setIsAdmin(true);
                return { success: true };
            }

            return { success: false };
        } catch (error) {
            return { success: false };
        }
    };

    const logout = useCallback(() => {
        localStorage.removeItem(PANEL_TOKEN_KEY);
        localStorage.removeItem('isAdmin');
        setIsAdmin(false);
    }, []);

    const fetchProducts = useCallback(() => {
        axios.get(`${process.env.REACT_APP_BACKEND}/api/all-products`).then((response) => {
            setAllProducts(response.data);
        });
    }, []);

    const fetchImages = useCallback(async () => {
        try {
            const images = await fetchGalleryImages();
            setAllImages(images);
        } catch (error) {
            console.error('fetchImages failed:', error);
            setAllImages([]);
        }
    }, []);

    const fetchStories = useCallback(async () => {
        try {
            const stories = await fetchSuccessStories();
            setAllStories(stories);
        } catch (error) {
            console.error('fetchStories failed:', error);
        }
    }, []);

    const fetchCategories = useCallback(async () => {
        try {
            const categories = await fetchCategoriesApi();
            setAllCategories(categories);
        } catch (error) {
            console.error('fetchCategories failed:', error);
            setAllCategories([]);
        }
    }, []);

    const contextValue = {
        allProducts,
        fetchProducts,
        allStories,
        fetchStories,
        allMessages,
        allImages,
        fetchImages,
        allCategories,
        fetchCategories,
        allTexts,
        setAllTexts,
        submitTexts,
        isAdmin,
        authReady,
        login,
        logout,
        isDesktop,
        setIsDesktop,
    };

    useEffect(() => {
        localStorage.removeItem('isAdmin');

        const attachToken = (config) => {
            const token = localStorage.getItem(PANEL_TOKEN_KEY);
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        };

        const requestInterceptor = axios.interceptors.request.use(attachToken);

        const restoreSession = async () => {
            const token = localStorage.getItem(PANEL_TOKEN_KEY);
            if (!token) {
                setAuthReady(true);
                return;
            }

            try {
                const response = await axios.get(`${process.env.REACT_APP_BACKEND}/api/auth/session`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (response.data?.ok) {
                    setIsAdmin(true);
                } else {
                    localStorage.removeItem(PANEL_TOKEN_KEY);
                }
            } catch {
                localStorage.removeItem(PANEL_TOKEN_KEY);
            } finally {
                setAuthReady(true);
            }
        };

        restoreSession();

        return () => {
            axios.interceptors.request.eject(requestInterceptor);
        };
    }, []);

    useEffect(() => {
        fetchProducts();
        fetchImages();
        fetchStories();
        fetchCategories();

        axios
            .get(`${process.env.REACT_APP_BACKEND}/api/all-messages`)
            .then((response) => setAllMessages(response.data));

        axios
            .get(`${process.env.REACT_APP_BACKEND}/api/all-texts`)
            .then((response) => {
                if (response) setAllTexts(response.data);
            });
    }, [fetchProducts, fetchImages, fetchStories, fetchCategories]);

    return <Context.Provider value={contextValue}>{props.children}</Context.Provider>;
};

export default ContextProvider;