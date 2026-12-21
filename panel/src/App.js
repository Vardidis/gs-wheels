import './App.css';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useScreenSize } from './Hooks/useScreenSize.js';
import { AppBar, Box, Drawer, IconButton, Toolbar, Typography } from '@mui/material';
import { Bars3Icon } from '@heroicons/react/24/outline';
import Editor from './Components/Pages/Editor';
import { useContext, useEffect, useMemo, useState } from 'react';
import { AppBarActionsContext } from './Components/AppBarActionsContext.jsx';
import { Context } from './Components/Context';
import AuthPopup from './Components/AuthPopup';
import Navigation, { DRAWER_WIDTH } from './Components/Navigation.jsx';
import Texts from './Components/Pages/Texts.jsx';
import Eshop from './Components/Pages/Eshop.jsx';
import Uploads from './Components/Pages/Uploads.jsx';
import Messages from './Components/Pages/Messages.jsx';
import SucStories from './Components/Pages/SucStories.jsx';
import { ProductEditorProvider } from './Components/ProductEditorContext.jsx';
import GlobalProductEditModal from './Components/GlobalProductEditModal.jsx';
import { shellColors } from './theme';

const ROUTE_TITLES = {
  '/': 'Γενικό Πάνελ',
  '/success-stories': 'Success stories',
  '/texts': 'Κείμενα',
  '/products': 'Προϊόντα',
  '/media': 'Πολυμέσα',
  '/messages': 'Μηνύματα',
};

function PanelChrome({ children, appBarActions }) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = location.pathname === '/';
  const isMessages = location.pathname === '/messages';
  const isMedia = location.pathname === '/media';
  const isProducts = location.pathname === '/products';
  const isTexts = location.pathname === '/texts';
  const isSuccessStories = location.pathname === '/success-stories';
  const isNoAppBar = isHome || isMessages || isSuccessStories;
  const isEdgeToEdge = isHome || isMessages || isMedia || isProducts || isSuccessStories;
  const isFullHeightPage = isMessages || isMedia || isProducts || isSuccessStories;

  const pageTitle = ROUTE_TITLES[location.pathname] || 'GS Wheelchairs';

  const drawer = <Navigation onNavigate={() => setMobileOpen(false)} />;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {!isNoAppBar && (
        <AppBar
          position="fixed"
          sx={{
            width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
            ml: { md: `${DRAWER_WIDTH}px` },
          }}
        >
          <Toolbar sx={{ minHeight: { xs: 56, md: 64 }, px: { xs: 1.5, md: 2.5 } }}>
            <IconButton
              edge="start"
              onClick={() => setMobileOpen(true)}
              sx={{
                mr: 1,
                display: { md: 'none' },
                color: shellColors[700],
                '&:hover': { bgcolor: shellColors[100] },
              }}
              aria-label="Άνοιγμα μενού"
            >
              <Bars3Icon style={{ width: 22, height: 22 }} />
            </IconButton>
            {!isTexts ? (
              <Typography variant="h6" component="h1" noWrap sx={{ flexGrow: 1 }}>
                {pageTitle}
              </Typography>
            ) : null}
            {appBarActions ? (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  ml: isTexts ? 0 : 1,
                  flex: isTexts ? 1 : undefined,
                  minWidth: 0,
                }}
              >
                {appBarActions}
              </Box>
            ) : null}
          </Toolbar>
        </AppBar>
      )}
      {isNoAppBar && (
        <IconButton
          onClick={() => setMobileOpen(true)}
          aria-label="Άνοιγμα μενού"
          sx={{
            position: 'fixed',
            top: 12,
            left: 12,
            zIndex: (theme) => theme.zIndex.drawer + 1,
            display: { md: 'none' },
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            color: shellColors[700],
            '&:hover': { bgcolor: shellColors[50] },
          }}
        >
          <Bars3Icon style={{ width: 22, height: 22 }} />
        </IconButton>
      )}

      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
          }}
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          px: isEdgeToEdge ? 0 : { xs: 1.5, md: 3 },
          py: isEdgeToEdge ? 0 : { xs: 2, md: 3 },
          mt: isNoAppBar ? 0 : { xs: 7, md: 8 },
          ...(isFullHeightPage && {
            display: 'flex',
            flexDirection: 'column',
            height: isNoAppBar
              ? '100vh'
              : { xs: 'calc(100vh - 56px)', md: 'calc(100vh - 64px)' },
            overflow: 'hidden',
          }),
        }}
      >
        <Box
          sx={{
            width: '100%',
            ...(isEdgeToEdge ? {} : { maxWidth: 1280, mx: 'auto' }),
            ...(isFullHeightPage && {
              flex: 1,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
            }),
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}

function App() {
  const { setIsDesktop, isAdmin, authReady } = useContext(Context);
  const screenSize = useScreenSize();
  const [appBarActions, setAppBarActions] = useState(null);

  const appBarActionsValue = useMemo(() => ({ setAppBarActions }), []);

  useEffect(() => {
    setIsDesktop(screenSize.width >= 900);
  }, [screenSize, setIsDesktop]);

  const authDisabled = process.env.REACT_APP_PANEL_AUTH_DISABLED === 'true';
  const requireAuth = !authDisabled;

  if (requireAuth && !authReady) {
    return null;
  }

  if (requireAuth && !isAdmin) {
    return <AuthPopup />;
  }

  return (
    <BrowserRouter>
      <AppBarActionsContext.Provider value={appBarActionsValue}>
        <ProductEditorProvider>
          <PanelChrome appBarActions={appBarActions}>
            <Routes>
              <Route path="/" element={<Editor />} />
              <Route path="/success-stories" element={<SucStories />} />
              <Route path="/texts" element={<Texts />} />
              <Route path="/products" element={<Eshop />} />
              <Route path="/media" element={<Uploads />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/edit/*" element={<Navigate to="/products" replace />} />
            </Routes>
          </PanelChrome>
          <GlobalProductEditModal />
        </ProductEditorProvider>
      </AppBarActionsContext.Provider>
    </BrowserRouter>
  );
}

export default App;