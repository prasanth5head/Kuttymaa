import { useMemo, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PhotoLibraryIcon from "@mui/icons-material/PhotoLibrary";
import VideoLibraryIcon from "@mui/icons-material/VideoLibrary";
import EditNoteIcon from "@mui/icons-material/EditNote";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import HistoryIcon from "@mui/icons-material/History";
import InstallMobileIcon from "@mui/icons-material/InstallMobile";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import LockIcon from "@mui/icons-material/Lock";
import WifiOffIcon from "@mui/icons-material/WifiOff";
import { motion } from "framer-motion";
import BrandLogo from "./BrandLogo";
import { MODULE_CATEGORIES, MODULES_REGISTRY } from "../data/modulesRegistry";

const MotionCard = motion.create(Card);

function ModuleCard({ mod, onNavigate, isDark, badgeText }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <MotionCard
      whileHover={{ y: -5 }}
      transition={{ duration: 0.22 }}
      onClick={() => onNavigate(mod.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onNavigate(mod.id);
        }
      }}
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        cursor: "pointer",
        borderRadius: 4,
        overflow: "hidden",
        border: isDark
          ? `1px solid ${mod.accent}44`
          : `1px solid ${mod.accent}2a`,
        background: isDark
          ? "linear-gradient(155deg, rgba(30,20,38,0.92), rgba(18,14,26,0.95))"
          : "linear-gradient(155deg, rgba(255,255,255,0.96), rgba(255,245,250,0.94))",
        boxShadow: isDark
          ? "0 12px 30px rgba(0,0,0,0.35)"
          : "0 10px 26px rgba(216,27,96,0.08)",
        "&:hover": {
          boxShadow: isDark
            ? `0 18px 38px ${mod.accent}33`
            : `0 16px 34px ${mod.accent}24`,
          borderColor: mod.accent,
        },
        "&:focus-visible": {
          outline: `2px solid ${mod.accent}`,
          outlineOffset: 2,
        },
      }}
    >
      {/* Thumbnail Header */}
      <Box
        sx={{
          position: "relative",
          height: 128,
          overflow: "hidden",
          background: `linear-gradient(135deg, ${mod.accent}2e, ${mod.accent}66)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {!imgFailed && mod.thumbnail ? (
          <Box
            component="img"
            src={mod.thumbnail}
            alt={mod.title}
            loading="lazy"
            onError={() => setImgFailed(true)}
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transition: "transform 0.35s ease",
              ".MuiCard-root:hover &": { transform: "scale(1.05)" },
            }}
          />
        ) : (
          <Typography sx={{ fontSize: "2.8rem" }}>{mod.emoji}</Typography>
        )}

        {/* Gradient scrim */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(16,10,24,0.72) 0%, rgba(16,10,24,0.12) 60%, transparent 100%)",
          }}
        />

        {/* Emoji Pill */}
        <Box
          sx={{
            position: "absolute",
            top: 10,
            left: 10,
            px: 1.2,
            py: 0.4,
            borderRadius: 99,
            bgcolor: "rgba(18,12,26,0.72)",
            backdropFilter: "blur(8px)",
            color: "#fff",
            fontSize: "0.85rem",
            display: "flex",
            alignItems: "center",
            gap: 0.6,
          }}
        >
          <span>{mod.emoji}</span>
          <Typography
            component="span"
            sx={{ fontSize: "0.7rem", fontWeight: 700, color: "#fff" }}
          >
            {mod.category}
          </Typography>
        </Box>

        {(badgeText || mod.featured) && (
          <Chip
            size="small"
            label={badgeText || "Featured"}
            sx={{
              position: "absolute",
              top: 10,
              right: 10,
              height: 22,
              fontSize: "0.68rem",
              fontWeight: 700,
              bgcolor: badgeText ? "#7b1fa2" : mod.accent,
              color: "#fff",
            }}
          />
        )}
      </Box>

      {/* Content */}
      <CardContent
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          p: 2.2,
        }}
      >
        <Box>
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 800,
              fontFamily: "'Outfit', sans-serif",
              color: isDark ? "#fff" : "#2c1424",
              mb: 0.6,
              lineHeight: 1.25,
            }}
          >
            {mod.title}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: isDark ? "rgba(255,255,255,0.72)" : "#624b57",
              fontSize: "0.84rem",
              lineHeight: 1.5,
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {mod.description}
          </Typography>
        </Box>

        <Box
          sx={{
            mt: 2,
            pt: 1.2,
            borderTop: isDark
              ? "1px solid rgba(255,255,255,0.08)"
              : "1px solid rgba(233,30,99,0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              color: isDark ? "#f48fb1" : mod.accent,
              fontFamily: "'Outfit', sans-serif",
            }}
          >
            Open {mod.shortLabel}
          </Typography>
          <ArrowForwardIcon
            sx={{
              fontSize: 17,
              color: isDark ? "#f48fb1" : mod.accent,
            }}
          />
        </Box>
      </CardContent>
    </MotionCard>
  );
}

export default function HomeDashboard({
  onNavigate,
  recentModuleIds = [],
  timeElapsed,
  pwa,
  vaultUnlocked,
  homeStatsSection,
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const moduleMap = useMemo(() => {
    const map = {};
    for (const m of MODULES_REGISTRY) map[m.id] = m;
    return map;
  }, []);

  const recentModules = useMemo(
    () => recentModuleIds.map((id) => moduleMap[id]).filter(Boolean).slice(0, 4),
    [recentModuleIds, moduleMap]
  );

  const featuredModules = useMemo(
    () => MODULES_REGISTRY.filter((m) => m.featured),
    []
  );

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MODULES_REGISTRY.filter((m) => {
      const catMatch =
        selectedCategory === "All" || m.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.shortLabel.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory]);

  const isDefaultOverview =
    selectedCategory === "All" && searchQuery.trim() === "";

  const categorizedGroups = useMemo(() => {
    if (!isDefaultOverview) return [];
    return MODULE_CATEGORIES.filter((cat) => cat !== "All").map((cat) => ({
      category: cat,
      items: MODULES_REGISTRY.filter((m) => m.category === cat),
    }));
  }, [isDefaultOverview]);

  return (
    <Box sx={{ mt: 1 }}>
      {/* Hero Dashboard Banner */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, sm: 3.5, md: 4.5 },
          mb: 4,
          borderRadius: 6,
          position: "relative",
          overflow: "hidden",
          background: isDark
            ? "linear-gradient(135deg, rgba(42,16,44,0.95) 0%, rgba(22,16,36,0.96) 55%, rgba(48,14,34,0.94) 100%)"
            : "linear-gradient(135deg, rgba(255,244,249,0.97) 0%, rgba(255,232,243,0.95) 55%, rgba(246,236,255,0.96) 100%)",
          border: isDark
            ? "1px solid rgba(255,105,180,0.28)"
            : "1.5px solid rgba(233,30,99,0.22)",
          boxShadow: isDark
            ? "0 20px 50px rgba(0,0,0,0.45)"
            : "0 18px 45px rgba(233,30,99,0.12)",
        }}
      >
        <Grid container spacing={3} alignItems="center">
          <Grid size={{ xs: 12, md: 7 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2, flexWrap: "wrap" }}>
              <BrandLogo
                size={52}
                variant={isDark ? "dark" : "light"}
                showText
                subtitle="Kuttymaa Love Universe • PWA"
              />
              {!pwa?.isOnline && (
                <Chip
                  size="small"
                  icon={<WifiOffIcon sx={{ fontSize: 15 }} />}
                  label="Offline Mode"
                  color="warning"
                />
              )}
              <Chip
                size="small"
                icon={vaultUnlocked ? <LockOpenIcon /> : <LockIcon />}
                label={vaultUnlocked ? "Vault Unlocked" : "Vault Protected"}
                onClick={() => onNavigate("vault")}
                sx={{
                  bgcolor: vaultUnlocked
                    ? "rgba(76,175,80,0.16)"
                    : "rgba(233,30,99,0.12)",
                  color: isDark ? "#f8bbd0" : "#ad1457",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              />
            </Box>

            <Typography
              variant="h3"
              sx={{
                fontWeight: 800,
                fontFamily: "'Outfit', sans-serif",
                fontSize: { xs: "1.8rem", sm: "2.35rem", md: "2.7rem" },
                lineHeight: 1.15,
                color: isDark ? "#fff" : "#3a0e26",
                mb: 1.2,
              }}
            >
              Every Picture, Letter, Game & Secret in One Place
            </Typography>

            <Typography
              variant="body1"
              sx={{
                color: isDark ? "rgba(255,255,255,0.78)" : "#614253",
                fontSize: { xs: "0.95rem", sm: "1.04rem" },
                maxWidth: 620,
                mb: 2.8,
              }}
            >
              Built with ❤️ by Prasanth for Dharshini (Kuttymaa) — explore 20 interactive
              modules crafted since 25 Aug 2024.
            </Typography>

            {/* Primary Quick Actions */}
            <Box sx={{ display: "flex", gap: 1.2, flexWrap: "wrap" }}>
              <Button
                variant="contained"
                startIcon={<PhotoLibraryIcon />}
                onClick={() => onNavigate("memories")}
                sx={{
                  bgcolor: "#e91e63",
                  color: "#fff",
                  borderRadius: 99,
                  px: 2.5,
                  py: 1,
                  fontWeight: 700,
                  textTransform: "none",
                  "&:hover": { bgcolor: "#c2185b" },
                }}
              >
                Pictures
              </Button>
              <Button
                variant="contained"
                startIcon={<VideoLibraryIcon />}
                onClick={() => onNavigate("videoplayer")}
                sx={{
                  bgcolor: "#9c27b0",
                  color: "#fff",
                  borderRadius: 99,
                  px: 2.5,
                  py: 1,
                  fontWeight: 700,
                  textTransform: "none",
                  "&:hover": { bgcolor: "#7b1fa2" },
                }}
              >
                Videos
              </Button>
              <Button
                variant="outlined"
                startIcon={<EditNoteIcon />}
                onClick={() => onNavigate("notes")}
                sx={{
                  borderColor: "#e91e63",
                  color: isDark ? "#f48fb1" : "#c2185b",
                  borderRadius: 99,
                  px: 2.3,
                  py: 1,
                  fontWeight: 700,
                  textTransform: "none",
                }}
              >
                Notes
              </Button>
              <Button
                variant="outlined"
                startIcon={<SportsEsportsIcon />}
                onClick={() => onNavigate("arcade")}
                sx={{
                  borderColor: "#9c27b0",
                  color: isDark ? "#ce93d8" : "#7b1fa2",
                  borderRadius: 99,
                  px: 2.3,
                  py: 1,
                  fontWeight: 700,
                  textTransform: "none",
                }}
              >
                Games Hub
              </Button>
              {pwa?.canInstall && (
                <Button
                  variant="contained"
                  color="secondary"
                  startIcon={<InstallMobileIcon />}
                  onClick={pwa.promptInstall}
                  sx={{
                    borderRadius: 99,
                    px: 2.3,
                    py: 1,
                    fontWeight: 700,
                    textTransform: "none",
                  }}
                >
                  Install App
                </Button>
              )}
            </Box>
          </Grid>

          <Grid size={{ xs: 12, md: 5 }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
                p: 2.5,
                borderRadius: 5,
                bgcolor: isDark
                  ? "rgba(255,255,255,0.04)"
                  : "rgba(255,255,255,0.75)",
                border: isDark
                  ? "1px solid rgba(255,255,255,0.12)"
                  : "1px solid rgba(233,30,99,0.16)",
              }}
            >
              <Avatar
                src="/image/profile/WhatsApp Image 2026-06-16 at 2.46.36 PM.jpeg"
                alt="Kuttymaa"
                sx={{
                  width: 96,
                  height: 96,
                  border: "3px solid #ff4081",
                  boxShadow: "0 10px 26px rgba(255,64,129,0.3)",
                }}
              />
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: 800,
                  color: isDark ? "#f8bbd0" : "#c2185b",
                  letterSpacing: 0.4,
                }}
              >
                TOGETHER SINCE 25 AUG 2024 ❤️
              </Typography>
              <Grid container spacing={1.2} sx={{ width: "100%" }}>
                {[
                  { label: "Days", value: timeElapsed?.days ?? 0 },
                  { label: "Hours", value: timeElapsed?.hours ?? 0 },
                  { label: "Mins", value: timeElapsed?.minutes ?? 0 },
                  { label: "Secs", value: timeElapsed?.seconds ?? 0 },
                ].map((unit) => (
                  <Grid size={{ xs: 3 }} key={unit.label}>
                    <Box
                      sx={{
                        textAlign: "center",
                        py: 1,
                        borderRadius: 3,
                        bgcolor: isDark
                          ? "rgba(233,30,99,0.16)"
                          : "rgba(233,30,99,0.08)",
                      }}
                    >
                      <Typography
                        sx={{
                          fontFamily: "'Pacifico', cursive",
                          fontSize: "1.25rem",
                          color: isDark ? "#ff80ab" : "#d81b60",
                          lineHeight: 1.2,
                        }}
                      >
                        {String(unit.value).padStart(2, "0")}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 700,
                          fontSize: "0.68rem",
                          color: isDark ? "rgba(255,255,255,0.7)" : "#664e5a",
                        }}
                      >
                        {unit.label}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Search & Category Filter Controls */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 2.5 },
          mb: 4,
          borderRadius: 4,
          bgcolor: isDark
            ? "rgba(255,255,255,0.04)"
            : "rgba(255,255,255,0.86)",
          border: isDark
            ? "1px solid rgba(255,255,255,0.1)"
            : "1px solid rgba(233,30,99,0.14)",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: 2,
            alignItems: { xs: "stretch", md: "center" },
            justifyContent: "space-between",
          }}
        >
          <TextField
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search any module (pictures, videos, puzzle, quiz, notes, vault...)"
            sx={{ minWidth: { md: 340 }, flex: 1 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="primary" />
                  </InputAdornment>
                ),
                endAdornment: searchQuery ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      aria-label="Clear search"
                      onClick={() => setSearchQuery("")}
                    >
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              },
            }}
          />

          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              color: isDark ? "rgba(255,255,255,0.68)" : "#6e5160",
              whiteSpace: "nowrap",
            }}
          >
            Showing {filteredModules.length} of {MODULES_REGISTRY.length} modules
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 2 }}>
          {MODULE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <Chip
                key={cat}
                label={cat}
                clickable
                onClick={() => setSelectedCategory(cat)}
                color={active ? "primary" : "default"}
                variant={active ? "filled" : "outlined"}
                sx={{ fontWeight: active ? 700 : 500 }}
              />
            );
          })}
        </Box>
      </Paper>

      {/* Recently Accessed Modules */}
      {isDefaultOverview && recentModules.length > 0 && (
        <Box sx={{ mb: 4.5 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <HistoryIcon color="primary" />
            <Typography
              variant="h5"
              sx={{
                fontWeight: 800,
                fontFamily: "'Outfit', sans-serif",
                color: isDark ? "#fff" : "#3a0e26",
              }}
            >
              Recently Accessed
            </Typography>
          </Box>
          <Grid container spacing={2.5}>
            {recentModules.map((mod) => (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={`recent-${mod.id}`}>
                <ModuleCard
                  mod={mod}
                  onNavigate={onNavigate}
                  isDark={isDark}
                  badgeText="Recent"
                />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Featured Spotlight */}
      {isDefaultOverview && (
        <Box sx={{ mb: 5 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <AutoAwesomeIcon sx={{ color: "#ff4081" }} />
            <Typography
              variant="h5"
              sx={{
                fontWeight: 800,
                fontFamily: "'Outfit', sans-serif",
                color: isDark ? "#fff" : "#3a0e26",
              }}
            >
              Featured Experiences
            </Typography>
          </Box>
          <Grid container spacing={2.5}>
            {featuredModules.map((mod) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={`feat-${mod.id}`}>
                <ModuleCard mod={mod} onNavigate={onNavigate} isDark={isDark} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Categorized Sections OR Filtered Grid */}
      {isDefaultOverview ? (
        <Box sx={{ mb: 5 }}>
          {categorizedGroups.map((group) => (
            <Box key={group.category} sx={{ mb: 4.5 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: 2,
                }}
              >
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 800,
                    fontFamily: "'Outfit', sans-serif",
                    color: isDark ? "#f8bbd0" : "#ad1457",
                  }}
                >
                  {group.category}
                </Typography>
                <Chip
                  size="small"
                  label={`${group.items.length} modules`}
                  variant="outlined"
                />
              </Box>
              <Grid container spacing={2.5}>
                {group.items.map((mod) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={mod.id}>
                    <ModuleCard
                      mod={mod}
                      onNavigate={onNavigate}
                      isDark={isDark}
                    />
                  </Grid>
                ))}
              </Grid>
            </Box>
          ))}
        </Box>
      ) : (
        <Box sx={{ mb: 5 }}>
          {filteredModules.length === 0 ? (
            <Paper
              elevation={0}
              sx={{
                p: 4,
                textAlign: "center",
                borderRadius: 4,
                border: "1px dashed rgba(233,30,99,0.3)",
              }}
            >
              <Typography variant="h6" gutterBottom>
                No modules match &ldquo;{searchQuery}&rdquo;
              </Typography>
              <Button
                variant="outlined"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                }}
              >
                Reset filters
              </Button>
            </Paper>
          ) : (
            <Grid container spacing={2.5}>
              {filteredModules.map((mod) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={`filt-${mod.id}`}>
                  <ModuleCard
                    mod={mod}
                    onNavigate={onNavigate}
                    isDark={isDark}
                  />
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      )}

      {/* Divider before preserved Home Stats & Interactive Keepsakes */}
      {homeStatsSection && (
        <Box sx={{ mt: 2 }}>
          <Divider sx={{ mb: 4 }}>
            <Chip
              label="💖 Love Dashboard, Counters & Interactive Keepsakes"
              color="primary"
              variant="outlined"
              sx={{ fontWeight: 700 }}
            />
          </Divider>
          {homeStatsSection}
        </Box>
      )}
    </Box>
  );
}
