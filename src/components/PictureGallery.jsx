import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Box,
  Typography,
  Card,
  Grid,
  Chip,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  InputAdornment,
  Skeleton,
  Tooltip,
  useTheme,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import CollectionsIcon from "@mui/icons-material/Collections";
import CloseIcon from "@mui/icons-material/Close";
import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import ZoomOutIcon from "@mui/icons-material/ZoomOut";
import PlayCircleIcon from "@mui/icons-material/PlayCircle";
import BrokenImageIcon from "@mui/icons-material/BrokenImage";
import { trackEvent } from "../analytics";
import {
  getGalleryMediaSrc,
  isGalleryMediaAvailable,
  isGalleryVideoFile,
} from "../utils/galleryMedia";

const FOLDER_TOPICS = {
  "2024": "The incredible year we started ✨",
  "2025": "Little moments & growing memories 💫",
  "april 2026": "April chapters & reflections 🌸",
  "jan,feb 2026": "Beginning of lovely days 💖",
  "march 2026": "Best days & temple visits 🛕",
  "Meeting Pics": "Our live moments together 🫂",
  "Mine Fav From Her Gallery": "Favorites from her gallery 💝",
  "last 5 months my gallery": "Last 5 months memories from my gallery 📸",
};

export default function PictureGallery({ onVideoPlay }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [index, setIndex] = useState(null);
  const [selectedFolder, setSelectedFolder] = useState("All");
  const [search, setSearch] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [brokenItems, setBrokenItems] = useState({});

  useEffect(() => {
    trackEvent("gallery_open", { section: "pictures" });
    fetch("/image_index.json")
      .then((r) => r.json())
      .then((j) => setIndex(j || {}))
      .catch(() => setIndex({}));
  }, []);

  const folders = useMemo(() => (index ? Object.keys(index) : []), [index]);

  const allItems = useMemo(() => {
    if (!index) return [];
    const items = [];
    Object.entries(index).forEach(([folder, files]) => {
      (files || []).forEach((file) => {
        if (!isGalleryMediaAvailable(folder, file)) {
          return;
        }
        items.push({
          id: `${folder}::${file}`,
          folder,
          file,
          src: getGalleryMediaSrc(folder, file),
          isVideo: isGalleryVideoFile(file),
        });
      });
    });
    return items;
  }, [index]);

  const filteredItems = useMemo(() => {
    return allItems.filter((item) => {
      if (selectedFolder !== "All" && item.folder !== selectedFolder) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return item.file.toLowerCase().includes(q) || item.folder.toLowerCase().includes(q);
      }
      return true;
    });
  }, [allItems, selectedFolder, search]);

  const openLightbox = (idx) => {
    setLightboxIndex(idx);
    setZoom(1);
    const item = filteredItems[idx];
    if (item) {
      trackEvent(item.isVideo ? "video_play" : "image_view", {
        album: item.folder,
      });
    }
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
    setZoom(1);
  };

  const goPrev = useCallback(() => {
    setZoom(1);
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
    );
  }, [filteredItems.length]);

  const goNext = useCallback(() => {
    setZoom(1);
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % filteredItems.length
    );
  }, [filteredItems.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e) => {
      if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
      else if (e.key === "Escape") closeLightbox();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxIndex, goPrev, goNext]);

  const activeItem = lightboxIndex !== null ? filteredItems[lightboxIndex] : null;

  return (
    <Box sx={{ width: "100%", maxWidth: 1200, mx: "auto", px: { xs: 1.5, sm: 3 }, py: 2 }}>
      {/* Header Banner */}
      <Card
        sx={{
          p: { xs: 3, md: 4 },
          mb: 3.5,
          borderRadius: 6,
          background: isDark
            ? "linear-gradient(135deg, rgba(38,19,46,0.96) 0%, rgba(52,20,48,0.94) 100%)"
            : "linear-gradient(135deg, rgba(255,255,255,0.94) 0%, rgba(255,238,245,0.92) 100%)",
          border: "2px solid rgba(255, 64, 129, 0.24)",
          textAlign: "center",
        }}
      >
        <Chip
          icon={<CollectionsIcon color="primary" />}
          label="Picture Gallery & Albums"
          sx={{ mb: 1.5, fontWeight: 700 }}
        />
        <Typography
          variant="h3"
          sx={{
            fontFamily: "'Pacifico', cursive",
            color: isDark ? "#ff80ab" : "#d81b60",
            fontSize: { xs: "1.9rem", md: "2.6rem" },
            mb: 1,
          }}
        >
          Our Memory Gallery 📸✨
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 720, mx: "auto" }}>
          Browse every album from 2024 through the last 5 months. Tap any picture to view full-screen,
          zoom in, and swipe through memories.
        </Typography>
      </Card>

      {/* Album Filter Cards */}
      {!index ? (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {[1, 2, 3, 4].map((n) => (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={n}>
              <Skeleton variant="rounded" height={120} sx={{ borderRadius: 4 }} />
            </Grid>
          ))}
        </Grid>
      ) : (
        <>
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", mb: 2.5, alignItems: "center" }}>
            <TextField
              placeholder="Search albums or filenames..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="small"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="primary" />
                  </InputAdornment>
                ),
                endAdornment: search ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearch("")} aria-label="Clear search">
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
              sx={{
                minWidth: { xs: "100%", sm: 280 },
                bgcolor: isDark ? "rgba(32,18,40,0.9)" : "rgba(255,255,255,0.92)",
                borderRadius: 3,
              }}
            />

            <Typography variant="body2" fontWeight={700} sx={{ ml: "auto" }}>
              {filteredItems.length} memories displayed
            </Typography>
          </Box>

          {/* Album Chips */}
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 3 }}>
            <Chip
              label={`All Albums (${allItems.length})`}
              clickable
              color={selectedFolder === "All" ? "primary" : "default"}
              variant={selectedFolder === "All" ? "filled" : "outlined"}
              onClick={() => setSelectedFolder("All")}
              sx={{ fontWeight: 700 }}
            />
            {folders.map((folder) => {
              const count = allItems.filter((i) => i.folder === folder).length;
              return (
                <Chip
                  key={folder}
                  label={`${folder} (${count})`}
                  clickable
                  color={selectedFolder === folder ? "primary" : "default"}
                  variant={selectedFolder === folder ? "filled" : "outlined"}
                  onClick={() => setSelectedFolder(folder)}
                  sx={{ fontWeight: selectedFolder === folder ? 700 : 500 }}
                />
              );
            })}
          </Box>

          {selectedFolder !== "All" && FOLDER_TOPICS[selectedFolder] && (
            <Typography
              variant="subtitle1"
              sx={{ fontStyle: "italic", fontWeight: 700, color: "primary.main", mb: 2 }}
            >
              {FOLDER_TOPICS[selectedFolder]}
            </Typography>
          )}

          {/* Responsive Image Grid */}
          {filteredItems.length === 0 ? (
            <Card sx={{ p: 5, textAlign: "center", borderRadius: 4 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                No matching memories found
              </Typography>
              <Button
                variant="contained"
                onClick={() => {
                  setSelectedFolder("All");
                  setSearch("");
                }}
              >
                Show All Albums
              </Button>
            </Card>
          ) : (
            <Grid container spacing={2}>
              {filteredItems.map((item, idx) => (
                <Grid size={{ xs: 6, sm: 4, md: 3 }} key={item.id}>
                  <Card
                    onClick={() => openLightbox(idx)}
                    sx={{
                      borderRadius: 3.5,
                      overflow: "hidden",
                      cursor: "pointer",
                      border: "1px solid",
                      borderColor: "divider",
                      position: "relative",
                      transition: "transform 0.22s ease, box-shadow 0.22s ease",
                      "&:hover": {
                        transform: "translateY(-4px)",
                        boxShadow: "0 14px 30px rgba(255, 64, 129, 0.2)",
                      },
                    }}
                  >
                    {brokenItems[item.id] ? (
                      <Box
                        sx={{
                          height: 200,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          bgcolor: "action.hover",
                          p: 2,
                        }}
                      >
                        <BrokenImageIcon color="disabled" sx={{ fontSize: 36, mb: 1 }} />
                        <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: "100%" }}>
                          {item.file}
                        </Typography>
                      </Box>
                    ) : item.isVideo ? (
                      <Box sx={{ position: "relative", height: 200, bgcolor: "#111" }}>
                        <Box
                          component="video"
                          src={item.src}
                          muted
                          preload="metadata"
                          onError={() => setBrokenItems((p) => ({ ...p, [item.id]: true }))}
                          sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                        />
                        <PlayCircleIcon
                          sx={{
                            position: "absolute",
                            top: "50%",
                            left: "50%",
                            transform: "translate(-50%, -50%)",
                            fontSize: 44,
                            color: "rgba(255,255,255,0.92)",
                          }}
                        />
                      </Box>
                    ) : (
                      <Box
                        component="img"
                        src={item.src}
                        alt={item.file}
                        loading="lazy"
                        onError={() => setBrokenItems((p) => ({ ...p, [item.id]: true }))}
                        sx={{
                          width: "100%",
                          height: 200,
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                    )}
                    <Box sx={{ px: 1.5, py: 1 }}>
                      <Typography variant="caption" fontWeight={700} noWrap sx={{ display: "block" }}>
                        {item.folder}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                        {item.file}
                      </Typography>
                    </Box>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </>
      )}

      {/* Fullscreen Lightbox Viewer with Navigation & Zoom */}
      <Dialog
        open={Boolean(activeItem)}
        onClose={closeLightbox}
        fullWidth
        maxWidth="lg"
        slotProps={{ paper: { sx: { borderRadius: 4, overflow: "hidden" } } }}
      >
        {activeItem && (
          <>
            <DialogTitle
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
                flexWrap: "wrap",
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle1" fontWeight={700} noWrap>
                  {activeItem.folder} — {activeItem.file}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {lightboxIndex + 1} of {filteredItems.length}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                {!activeItem.isVideo && (
                  <>
                    <Tooltip title="Zoom Out">
                      <IconButton
                        onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                        disabled={zoom <= 1}
                        aria-label="Zoom out"
                      >
                        <ZoomOutIcon />
                      </IconButton>
                    </Tooltip>
                    <Chip size="small" label={`${zoom}x`} />
                    <Tooltip title="Zoom In">
                      <IconButton
                        onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.5).toFixed(1))))}
                        disabled={zoom >= 2.5}
                        aria-label="Zoom in"
                      >
                        <ZoomInIcon />
                      </IconButton>
                    </Tooltip>
                  </>
                )}
                <IconButton onClick={closeLightbox} aria-label="Close viewer">
                  <CloseIcon />
                </IconButton>
              </Box>
            </DialogTitle>

            <DialogContent
              dividers
              sx={{
                position: "relative",
                bgcolor: "#0c0a10",
                minHeight: { xs: 340, md: 520 },
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "auto",
                p: 2,
              }}
            >
              <IconButton
                onClick={goPrev}
                aria-label="Previous image"
                sx={{
                  position: "fixed",
                  left: { xs: 16, md: 36 },
                  top: "50%",
                  transform: "translateY(-50%)",
                  bgcolor: "rgba(0,0,0,0.6)",
                  color: "#fff",
                  zIndex: 10,
                  "&:hover": { bgcolor: "rgba(255,64,129,0.85)" },
                }}
              >
                <KeyboardArrowLeftIcon fontSize="large" />
              </IconButton>

              {activeItem.isVideo ? (
                <video
                  src={activeItem.src}
                  controls
                  autoPlay
                  playsInline
                  onPlay={() => onVideoPlay?.()}
                  style={{ maxWidth: "100%", maxHeight: "74vh", borderRadius: 12 }}
                />
              ) : (
                <img
                  src={activeItem.src}
                  alt={activeItem.file}
                  style={{
                    maxWidth: "100%",
                    maxHeight: "74vh",
                    objectFit: "contain",
                    transform: `scale(${zoom})`,
                    transformOrigin: "center center",
                    transition: "transform 0.2s ease",
                    borderRadius: 8,
                  }}
                />
              )}

              <IconButton
                onClick={goNext}
                aria-label="Next image"
                sx={{
                  position: "fixed",
                  right: { xs: 16, md: 36 },
                  top: "50%",
                  transform: "translateY(-50%)",
                  bgcolor: "rgba(0,0,0,0.6)",
                  color: "#fff",
                  zIndex: 10,
                  "&:hover": { bgcolor: "rgba(255,64,129,0.85)" },
                }}
              >
                <KeyboardArrowRightIcon fontSize="large" />
              </IconButton>
            </DialogContent>
          </>
        )}
      </Dialog>
    </Box>
  );
}
