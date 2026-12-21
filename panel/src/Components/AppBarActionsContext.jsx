import { createContext, useContext } from 'react';

export const AppBarActionsContext = createContext({
    setAppBarActions: () => {},
});

export const useAppBarActions = () => useContext(AppBarActionsContext);