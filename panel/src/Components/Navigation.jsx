import { Box, Divider, List, ListItemButton, ListItemIcon, ListItemText, Typography } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  HomeIcon,
  SparklesIcon,
  DocumentTextIcon,
  ShoppingBagIcon,
  PhotoIcon,
  ChatBubbleLeftEllipsisIcon,
} from '@heroicons/react/24/outline';
import {
  HomeIcon as HomeIconSolid,
  SparklesIcon as SparklesIconSolid,
  DocumentTextIcon as DocumentTextIconSolid,
  ShoppingBagIcon as ShoppingBagIconSolid,
  PhotoIcon as PhotoIconSolid,
  ChatBubbleLeftEllipsisIcon as ChatBubbleLeftEllipsisIconSolid,
} from '@heroicons/react/24/solid';
import { shellColors } from '../theme';
import SidebarQuickCreate from './SidebarQuickCreate';

export const DRAWER_WIDTH = 240;

const MENU_ITEMS = [
  { label: 'Γενικό Πάνελ', path: '/', Icon: HomeIcon, IconActive: HomeIconSolid },
  { label: 'Success stories', path: '/success-stories', Icon: SparklesIcon, IconActive: SparklesIconSolid },
  { label: 'Κείμενα', path: '/texts', Icon: DocumentTextIcon, IconActive: DocumentTextIconSolid },
  { label: 'Προϊόντα', path: '/products', Icon: ShoppingBagIcon, IconActive: ShoppingBagIconSolid },
  { label: 'Πολυμέσα', path: '/media', Icon: PhotoIcon, IconActive: PhotoIconSolid },
  { label: 'Μηνύματα', path: '/messages', Icon: ChatBubbleLeftEllipsisIcon, IconActive: ChatBubbleLeftEllipsisIconSolid },
];

const iconSx = (active) => ({
  width: 20,
  height: 20,
  color: active ? shellColors[900] : shellColors[500],
});

const Navigation = ({ onNavigate }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const isSelected = (path) => {
    if (path === '/products') {
      return location.pathname === '/products';
    }
    return location.pathname === path;
  };

  const handleNavigate = (path) => {
    navigate(path);
    onNavigate?.();
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          px: 2.5,
          py: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
        }}
      >
        <Box
          component="img"
          src={`${process.env.PUBLIC_URL}/gs-wheelchairs-logo.png`}
          alt="GS Wheelchairs"
          sx={{
            width: 40,
            height: 40,
            display: 'block',
            objectFit: 'contain',
            flexShrink: 0,
          }}
        />
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{ fontSize: 13, fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.2 }}
            noWrap
          >
            GS Wheelchairs
          </Typography>
          <Typography sx={{ fontSize: 11, color: shellColors[500], lineHeight: 1.2 }}>Admin</Typography>
        </Box>
      </Box>
      <Divider />
      <Typography
        component="p"
        sx={{ px: 2.5, pt: 2, pb: 0.5, color: shellColors[500] }}
        variant="subtitle2"
      >
        Menu
      </Typography>
      <List dense sx={{ flex: 1, py: 0.5, px: 1.25 }}>
        {MENU_ITEMS.map((item) => {
          const active = isSelected(item.path);
          const Icon = active ? item.IconActive : item.Icon;
          return (
            <ListItemButton
              key={item.path}
              selected={active}
              onClick={() => handleNavigate(item.path)}
              sx={{ gap: 0.5, mb: 0.25 }}
            >
              <ListItemIcon sx={{ minWidth: 36 }}>
                <Icon style={iconSx(active)} aria-hidden />
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: 14,
                  fontWeight: active ? 600 : 500,
                  color: active ? shellColors[900] : shellColors[700],
                }}
              />
            </ListItemButton>
          );
        })}
      </List>
      <Box sx={{ flexShrink: 0, mt: 'auto' }}>
        <SidebarQuickCreate onNavigate={onNavigate} />
      </Box>
    </Box>
  );
};

export default Navigation;