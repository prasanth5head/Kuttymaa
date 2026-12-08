import { useState } from "react";
import {
  AppBar,
  Toolbar,
  Box,
  Button,
  IconButton,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Divider,
  Typography,
  Chip,
  Tooltip,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  InputAdornment,
  BottomNavigation,
  BottomNavigationAction,
  Paper,
  useTheme,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import SearchIcon from "@mui/icons-material/Search";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import MusicNoteIcon from "@mui/icons-material/MusicNote";
import VolumeOffIcon from "@mui/icons-material/VolumeOff";
import GetAppIcon from "@mui/icons-material/GetApp";
import WifiOffIcon from "@mui/icons-material/WifiOff";
import AppsIcon from "@mui/icons-material/Apps";
import HomeIcon from "@mui/icons-material/Home";
import CollectionsIcon from "@mui/icons-material/Collections";
import OndemandVideoIcon from "@mui/icons-material/OndemandVideo";
import NoteAltIcon from "@mui/icons-material/NoteAlt";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import CloseIcon from "@mui/icons-material/Close";
import BrandLogo from "./BrandLogo";
import { MODULES_REGISTRY, MODULE_CATEGORIES } from "../data/modulesRegistry";

const PRIMARY_NAV = [
  { id: "home", label: "Home" },
  { id: "memories", label: "Pictures" },
  { id: "videoplayer", label: "Videos" },
  { id: "notes", label: "Notes" },
  { id: "arcade", label: "Games" },
];

export default function Navbar({
  activeTab,
  onNavigate,
  themeMode,
  onToggleTheme,
  isPlayingMusic,
  onToggleMusic,
  pwa,
  vaultUnlocked,
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [moreAnchor, setMoreAnchor] = useState(null);
  const [profileAnchor, setProfileAnchor] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");

  const handleSelectTab = (id) => {
    onNavigate(id);
    setDrawerOpen(false);
    setMoreAnchor(null);
    setSearchOpen(false);
  };

  const searchResults = MODULES_REGISTRY.filter((m) => {
    if (!searchText.trim()) return true;
    const q = searchText.toLowerCase();
    return (
      m.title.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q)
    );
  });

  const bottomNavValue = ["home", "memories", "videoplayer", "notes", "arcade"].includes(activeTab)
    ? activeTab
    : false;

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: isDark ? "rgba(22, 10, 28, 0.86)" : "rgba(255, 255, 255, 0.86)",
          backdropFilter: "blur(18px)",
          borderBottom: "1px solid",
          borderColor: "divider",
          color: "text.primary",
          zIndex: 1100,
        }}
      >
        <Toolbar sx={{ maxWidth: 1280, width: "100%", mx: "auto", gap: 1, minHeight: { xs: 60, md: 68 } }}>
          {/* Mobile Menu Trigger */}
          <IconButton
            onClick={() => setDrawerOpen(true)}
            edge="start"
            aria-label="Open navigation menu"
            sx={{ display: { xs: "inline-flex", lg: "none" } }}
          >
            <MenuIcon />
          </IconButton>

          {/* Brand Logo */}
          <BrandLogo
            size={40}
            variant={isDark ? "dark" : "light"}
            showText
            subtitle="Our Love PWA"
            onClick={() => handleSelectTab("home")}
          />

          {/* Desktop Primary Links */}
          <Box sx={{ display: { xs: "none", lg: "flex" }, alignItems: "center", gap: 0.6, ml: 3 }}>
            {PRIMARY_NAV.map((item) => {
              const active = activeTab === item.id;
              return (
                <Button
                  key={item.id}
                  onClick={() => handleSelectTab(item.id)}
                  variant={active ? "contained" : "text"}
                  size="small"
                  sx={{
                    borderRadius: 20,
                    px: 1.8,
                    fontWeight: 700,
                    textTransform: "none",
                    color: active ? "#fff" : "text.primary",
                  }}
                >
                  {item.label}
                </Button>
              );
            })}

            <Button
              size="small"
              startIcon={<AppsIcon />}
              onClick={(e) => setMoreAnchor(e.currentTarget)}
              sx={{
                borderRadius: 20,
                px: 1.8,
                fontWeight: 700,
                textTransform: "none",
                color: "text.primary",
              }}
            >
              All Modules
            </Button>
          </Box>

          {/* Right Utility Actions */}
          <Box sx={{ ml: "auto", display: "flex", alignItems: "center", gap: 0.7 }}>
            {!pwa?.isOnline && (
              <Chip
                size="small"
                color="warning"
                icon={<WifiOffIcon />}
                label="Offline"
                sx={{ fontWeight: 700 }}
              />
            )}

            {pwa?.canInstall && (
              <Button
                size="small"
                variant="outlined"
                color="primary"
                startIcon={<GetAppIcon />}
                onClick={pwa.promptInstall}
                sx={{
                  borderRadius: 20,
                  textTransform: "none",
                  fontWeight: 700,
                  display: { xs: "none", sm: "inline-flex" },
                }}
              >
                Install App
              </Button>
            )}

            <Tooltip title="Search all modules">
              <IconButton onClick={() => setSearchOpen(true)} aria-label="Search modules">
                <SearchIcon />
              </IconButton>
            </Tooltip>

            <Tooltip title={isPlayingMusic ? "Pause Background Music" : "Play Background Music"}>
              <IconButton
                onClick={onToggleMusic}
                color={isPlayingMusic ? "primary" : "default"}
                aria-label="Toggle background music"
              >
                {isPlayingMusic ? <MusicNoteIcon /> : <VolumeOffIcon />}
              </IconButton>
            </Tooltip>

            <Tooltip title={themeMode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}>
              <IconButton onClick={onToggleTheme} aria-label="Toggle theme">
                {themeMode === "dark" ? <LightModeIcon /> : <DarkModeIcon />}
              </IconButton>
            </Tooltip>

            <Tooltip title="Profile & App Settings">
              <IconButton
                onClick={(e) => setProfileAnchor(e.currentTarget)}
                color={vaultUnlocked ? "primary" : "default"}
                aria-label="Profile and settings"
              >
                <AccountCircleIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Desktop "All Modules" Menu */}
      <Menu
        anchorEl={moreAnchor}
        open={Boolean(moreAnchor)}
        onClose={() => setMoreAnchor(null)}
        slotProps={{ paper: { sx: { maxHeight: 460, width: 290, borderRadius: 3 } } }}
      >
        {MODULES_REGISTRY.map((mod) => (
          <MenuItem
            key={mod.id}
            selected={activeTab === mod.id}
            onClick={() => handleSelectTab(mod.id)}
            sx={{ gap: 1.2, py: 1 }}
          >
            <span>{mod.emoji}</span>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" fontWeight={700} noWrap>
                {mod.title}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                {mod.category}
              </Typography>
            </Box>
          </MenuItem>
        ))}
      </Menu>

      {/* Profile / Settings Menu */}
      <Menu
        anchorEl={profileAnchor}
        open={Boolean(profileAnchor)}
        onClose={() => setProfileAnchor(null)}
        slotProps={{ paper: { sx: { width: 250, borderRadius: 3, p: 0.5 } } }}
      >
        <Box sx={{ px: 2, py: 1.2 }}>
          <Typography variant="subtitle2" fontWeight={700}>
            Kuttymaa ❤️ Prasanth
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Love Vault: {vaultUnlocked ? "Unlocked 🔓" : "Locked 🔒"}
          </Typography>
        </Box>
        <Divider />
        <MenuItem onClick={() => { setProfileAnchor(null); handleSelectTab("vault"); }}>
          💌 Open Love Vault
        </MenuItem>
        <MenuItem onClick={() => { setProfileAnchor(null); handleSelectTab("birthday"); }}>
          🎂 Birthday Collection
        </MenuItem>
        <MenuItem onClick={() => { setProfileAnchor(null); handleSelectTab("analytics"); }}>
          📊 GA4 Analytics &amp; Privacy
        </MenuItem>
        <MenuItem onClick={() => { setProfileAnchor(null); onToggleTheme(); }}>
          {themeMode === "dark" ? "☀️ Light Theme" : "🌙 Dark Theme"}
        </MenuItem>
        {pwa?.canInstall && (
          <MenuItem onClick={() => { setProfileAnchor(null); pwa.promptInstall(); }}>
            📲 Install Kuttymaa App
          </MenuItem>
        )}
      </Menu>

      {/* Mobile Navigation Drawer */}
      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 295, p: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
            <BrandLogo size={36} variant={isDark ? "dark" : "light"} showText onClick={() => handleSelectTab("home")} />
            <IconButton onClick={() => setDrawerOpen(false)} aria-label="Close drawer">
              <CloseIcon />
            </IconButton>
          </Box>
          <Divider sx={{ mb: 1.5 }} />

          <List dense>
            <ListItemButton selected={activeTab === "home"} onClick={() => handleSelectTab("home")} sx={{ borderRadius: 2 }}>
              <ListItemText primary="🏠 Home Dashboard" primaryTypographyProps={{ fontWeight: 700 }} />
            </ListItemButton>

            {MODULE_CATEGORIES.filter((c) => c !== "All").map((category) => (
              <Box key={category} sx={{ mt: 1.5 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ px: 2, display: "block", mb: 0.5 }}>
                  {category.toUpperCase()}
                </Typography>
                {MODULES_REGISTRY.filter((m) => m.category === category).map((mod) => (
                  <ListItemButton
                    key={mod.id}
                    selected={activeTab === mod.id}
                    onClick={() => handleSelectTab(mod.id)}
                    sx={{ borderRadius: 2 }}
                  >
                    <ListItemText primary={`${mod.emoji} ${mod.title}`} />
                  </ListItemButton>
                ))}
              </Box>
            ))}
          </List>
        </Box>
      </Drawer>

      {/* Module Search Dialog */}
      <Dialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        fullWidth
        maxWidth="sm"
        slotProps={{ paper: { sx: { borderRadius: 4 } } }}
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Typography variant="h6" fontWeight={700}>
            Jump to Any Module
          </Typography>
          <IconButton onClick={() => setSearchOpen(false)} aria-label="Close search">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            placeholder="Search pictures, videos, notes, puzzle, poems, birthday..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="primary" />
                </InputAdornment>
              ),
            }}
            sx={{ mb: 2 }}
          />
          <List dense sx={{ maxHeight: 360, overflowY: "auto" }}>
            {searchResults.map((mod) => (
              <ListItemButton
                key={mod.id}
                onClick={() => handleSelectTab(mod.id)}
                sx={{ borderRadius: 2.5, mb: 0.5 }}
              >
                <ListItemText
                  primary={`${mod.emoji} ${mod.title}`}
                  secondary={mod.description}
                  primaryTypographyProps={{ fontWeight: 700 }}
                />
              </ListItemButton>
            ))}
          </List>
        </DialogContent>
      </Dialog>

      {/* Mobile Bottom Navigation */}
      <Paper
        elevation={8}
        sx={{
          display: { xs: "block", md: "none" },
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 1100,
          borderTop: "1px solid",
          borderColor: "divider",
        }}
      >
        <BottomNavigation
          value={bottomNavValue}
          onChange={(_, nextId) => handleSelectTab(nextId)}
          showLabels
        >
          <BottomNavigationAction label="Home" value="home" icon={<HomeIcon />} />
          <BottomNavigationAction label="Pictures" value="memories" icon={<CollectionsIcon />} />
          <BottomNavigationAction label="Videos" value="videoplayer" icon={<OndemandVideoIcon />} />
          <BottomNavigationAction label="Notes" value="notes" icon={<NoteAltIcon />} />
          <BottomNavigationAction label="Games" value="arcade" icon={<SportsEsportsIcon />} />
        </BottomNavigation>
      </Paper>
    </>
  );
}
