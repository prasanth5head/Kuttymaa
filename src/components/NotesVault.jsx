import { useState, useMemo } from "react";
import {
  Box,
  Typography,
  Card,
  Grid,
  Chip,
  TextField,
  InputAdornment,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
  Snackbar,
  Alert,
  MenuItem,
  useTheme,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import AutoStoriesIcon from "@mui/icons-material/AutoStories";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import NightsStayIcon from "@mui/icons-material/NightsStay";
import ImportContactsIcon from "@mui/icons-material/ImportContacts";
import CloseIcon from "@mui/icons-material/Close";
import SortIcon from "@mui/icons-material/Sort";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import RestoreIcon from "@mui/icons-material/Restore";
import { RAW_NOTES_DATA } from "../data/notesData";
import { trackEvent } from "../analytics";

const STORAGE_FAVS = "kuttymaa_fav_notes";
const STORAGE_CUSTOM = "kuttymaa_custom_notes";
const STORAGE_EDITED = "kuttymaa_edited_notes";
const STORAGE_DELETED = "kuttymaa_deleted_notes";

const NOTE_CATEGORIES = [
  "Heartfelt Moment ❤️",
  "Dream 🌙",
  "Daily Life 😚",
  "Special Milestone 🎂",
  "Missing & Waiting 🥺",
  "Deep Emotion & Hurt 💔",
  "Apology & Unbreakable Love 🫂❤️",
  "Movie & Memories 🎬",
  "Real Meet 🫂",
  "Her Perspective 💖",
];

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error("Notes storage error:", err);
  }
}

function formatDisplayDate(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || "";
  const [y, m, d] = isoDate.split("-");
  return `${d}.${m}.${y}`;
}

export default function NotesVault() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortAsc, setSortAsc] = useState(true);
  const [expandedNoteId, setExpandedNoteId] = useState(null);
  const [readingNote, setReadingNote] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

  const [favorites, setFavorites] = useState(() => safeReadJson(STORAGE_FAVS, []));
  const [customNotes, setCustomNotes] = useState(() => safeReadJson(STORAGE_CUSTOM, []));
  const [editedNotes, setEditedNotes] = useState(() => safeReadJson(STORAGE_EDITED, {}));
  const [deletedIds, setDeletedIds] = useState(() => safeReadJson(STORAGE_DELETED, []));

  // Create / Edit modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDate, setFormDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [formCategory, setFormCategory] = useState("Heartfelt Moment ❤️");
  const [formAuthor, setFormAuthor] = useState("Prasanth");
  const [formMood, setFormMood] = useState("");
  const [formContent, setFormContent] = useState("");
  const [formError, setFormError] = useState("");

  // Delete confirmation modal state
  const [confirmDeleteNote, setConfirmDeleteNote] = useState(null);

  const allNotes = useMemo(() => {
    const builtIns = RAW_NOTES_DATA.filter((n) => !deletedIds.includes(n.id)).map((n) =>
      editedNotes[n.id] ? { ...n, ...editedNotes[n.id] } : n
    );
    const customs = customNotes.filter((n) => !deletedIds.includes(n.id));
    return [...builtIns, ...customs];
  }, [customNotes, editedNotes, deletedIds]);

  const toggleFavorite = (id, e) => {
    e?.stopPropagation();
    setFavorites((prev) => {
      const updated = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      safeWriteJson(STORAGE_FAVS, updated);
      return updated;
    });
  };

  const handleCopy = (text, e) => {
    e?.stopPropagation();
    navigator.clipboard?.writeText(text);
    setToastMessage("Note copied to clipboard! 📋");
  };

  const openCreateModal = () => {
    setEditingNoteId(null);
    setFormTitle("");
    setFormDate(new Date().toISOString().slice(0, 10));
    setFormCategory("Heartfelt Moment ❤️");
    setFormAuthor("Prasanth");
    setFormMood("");
    setFormContent("");
    setFormError("");
    setEditorOpen(true);
  };

  const openEditModal = (note, e) => {
    e?.stopPropagation();
    setEditingNoteId(note.id);
    setFormTitle(note.title || "");
    setFormDate(note.date || new Date().toISOString().slice(0, 10));
    setFormCategory(note.category || "Heartfelt Moment ❤️");
    setFormAuthor(note.author || "Prasanth");
    setFormMood(note.mood || "");
    setFormContent(note.content || "");
    setFormError("");
    setEditorOpen(true);
  };

  const handleSaveNote = () => {
    if (!formTitle.trim() || !formContent.trim()) {
      setFormError("Please enter both a title and note content.");
      return;
    }

    const displayDate = formatDisplayDate(formDate);
    const payload = {
      title: formTitle.trim(),
      date: formDate,
      displayDate,
      subDate: `Updated ${displayDate}`,
      category: formCategory,
      author: formAuthor.trim() || "Prasanth",
      mood: formMood.trim() || "Cherished Memory",
      content: formContent.trim(),
    };

    if (editingNoteId) {
      const isCustom = customNotes.some((n) => n.id === editingNoteId);
      if (isCustom) {
        const nextCustom = customNotes.map((n) =>
          n.id === editingNoteId ? { ...n, ...payload } : n
        );
        setCustomNotes(nextCustom);
        safeWriteJson(STORAGE_CUSTOM, nextCustom);
      } else {
        const nextEdited = { ...editedNotes, [editingNoteId]: payload };
        setEditedNotes(nextEdited);
        safeWriteJson(STORAGE_EDITED, nextEdited);
      }
      if (readingNote?.id === editingNoteId) {
        setReadingNote((prev) => (prev ? { ...prev, ...payload } : prev));
      }
      trackEvent("note_edit", { category: formCategory });
      setToastMessage("Note updated and saved! ✨");
    } else {
      const newNote = {
        id: `custom-note-${Date.now()}`,
        icon: "📝",
        isCustom: true,
        ...payload,
      };
      const nextCustom = [...customNotes, newNote];
      setCustomNotes(nextCustom);
      safeWriteJson(STORAGE_CUSTOM, nextCustom);
      trackEvent("note_create", { category: formCategory });
      setToastMessage("New note created and saved! 💝");
    }

    setEditorOpen(false);
  };

  const handleDeleteNote = () => {
    if (!confirmDeleteNote) return;
    const id = confirmDeleteNote.id;

    if (customNotes.some((n) => n.id === id)) {
      const nextCustom = customNotes.filter((n) => n.id !== id);
      setCustomNotes(nextCustom);
      safeWriteJson(STORAGE_CUSTOM, nextCustom);
    } else {
      const nextDeleted = Array.from(new Set([...deletedIds, id]));
      setDeletedIds(nextDeleted);
      safeWriteJson(STORAGE_DELETED, nextDeleted);
    }

    if (readingNote?.id === id) setReadingNote(null);
    trackEvent("note_delete", { is_custom: Boolean(confirmDeleteNote.isCustom) });
    setConfirmDeleteNote(null);
    setToastMessage("Note removed.");
  };

  const handleRestoreBuiltIns = () => {
    setDeletedIds([]);
    safeWriteJson(STORAGE_DELETED, []);
    setToastMessage("All built-in diary notes restored!");
  };

  const categories = useMemo(() => {
    const set = new Set();
    allNotes.forEach((n) => set.add(n.category));
    return ["All", "Favorites ❤️", ...Array.from(set)];
  }, [allNotes]);

  const filteredNotes = useMemo(() => {
    let list = [...allNotes];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          (n.displayDate || "").includes(q) ||
          (n.category || "").toLowerCase().includes(q) ||
          (n.mood && n.mood.toLowerCase().includes(q))
      );
    }

    if (selectedCategory === "Favorites ❤️") {
      list = list.filter((n) => favorites.includes(n.id));
    } else if (selectedCategory !== "All") {
      list = list.filter((n) => n.category === selectedCategory);
    }

    list.sort((a, b) => {
      if (a.date === b.date) {
        return sortAsc ? a.id.localeCompare(b.id) : b.id.localeCompare(a.id);
      }
      return sortAsc ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date);
    });

    return list;
  }, [allNotes, search, selectedCategory, sortAsc, favorites]);

  const cardSurface = isDark
    ? "rgba(32, 18, 40, 0.92)"
    : "linear-gradient(135deg, rgba(255,255,255,0.96) 0%, rgba(255,245,249,0.94) 100%)";

  return (
    <Box sx={{ width: "100%", maxWidth: 1200, mx: "auto", px: { xs: 1.5, sm: 3 }, py: 2 }}>
      {/* Header Banner */}
      <Card
        sx={{
          p: { xs: 3, md: 4.5 },
          mb: 4,
          borderRadius: 6,
          background: isDark
            ? "linear-gradient(135deg, rgba(38,19,46,0.96) 0%, rgba(52,20,48,0.94) 100%)"
            : "linear-gradient(135deg, rgba(255,255,255,0.94) 0%, rgba(255,238,245,0.92) 100%)",
          border: "2px solid rgba(255, 64, 129, 0.25)",
          boxShadow: "0 20px 45px rgba(255, 64, 129, 0.14)",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 1.5,
            px: 2.5,
            py: 0.8,
            borderRadius: 50,
            bgcolor: "rgba(255, 64, 129, 0.12)",
            color: isDark ? "#ff80ab" : "#d81b60",
            mb: 2,
            fontWeight: 700,
            fontSize: "0.88rem",
            letterSpacing: 1,
            textTransform: "uppercase",
          }}
        >
          <AutoStoriesIcon sx={{ fontSize: 20 }} /> Personal Diary & Heartfelt Notes
        </Box>

        <Typography
          variant="h3"
          sx={{
            fontFamily: "'Pacifico', cursive",
            color: isDark ? "#ff80ab" : "#d81b60",
            mb: 1.5,
            fontSize: { xs: "2rem", md: "2.7rem" },
          }}
        >
          Kuttymaa & Petda&apos;s Notes 📝✨
        </Typography>

        <Typography
          variant="body1"
          color="text.secondary"
          sx={{
            maxWidth: 780,
            mx: "auto",
            lineHeight: 1.7,
            fontSize: { xs: "0.96rem", md: "1.06rem" },
          }}
        >
          Every dream, temple meet, heartfelt note, and memory — plus add, edit, or organize
          new notes anytime with automatic browser persistence.
        </Typography>

        <Box sx={{ display: "flex", justifyContent: "center", gap: 1.5, flexWrap: "wrap", mt: 3 }}>
          <Chip
            icon={<CalendarMonthIcon sx={{ color: "#d81b60 !important" }} />}
            label={`${allNotes.length} Saved Notes`}
            sx={{ fontWeight: 700 }}
          />
          <Chip
            icon={<NightsStayIcon sx={{ color: "#9c27b0 !important" }} />}
            label={`${allNotes.filter((n) => (n.category || "").includes("Dream")).length} Dreams & Visions`}
            sx={{ fontWeight: 700 }}
          />
          <Chip
            icon={<ImportContactsIcon sx={{ color: "#00897b !important" }} />}
            label={`${allNotes.filter((n) => (n.category || "").includes("Her Perspective")).length} Her Diary Versions`}
            sx={{ fontWeight: 700 }}
          />
        </Box>

        <Box sx={{ display: "flex", justifyContent: "center", gap: 1.5, flexWrap: "wrap", mt: 3 }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={openCreateModal}
            sx={{
              borderRadius: 50,
              px: 3,
              py: 1,
              bgcolor: "#ff4081",
              fontWeight: 700,
              textTransform: "none",
              "&:hover": { bgcolor: "#d81b60" },
            }}
          >
            Write New Note
          </Button>
          {deletedIds.length > 0 && (
            <Button
              variant="outlined"
              startIcon={<RestoreIcon />}
              onClick={handleRestoreBuiltIns}
              sx={{ borderRadius: 50, textTransform: "none", fontWeight: 700 }}
            >
              Restore {deletedIds.length} Hidden Built-in Note(s)
            </Button>
          )}
        </Box>
      </Card>

      {/* Search, Filter & Sort Bar */}
      <Box sx={{ mb: 3.5, display: "flex", flexDirection: "column", gap: 2 }}>
        <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center" }}>
          <TextField
            fullWidth
            placeholder="Search within thoughts, dreams, temple meets, words..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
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
              flex: { xs: "1 1 100%", sm: "1 1 300px" },
              bgcolor: isDark ? "rgba(32,18,40,0.9)" : "rgba(255,255,255,0.92)",
              borderRadius: 4,
              "& .MuiOutlinedInput-root": { borderRadius: 4 },
            }}
          />

          <Button
            variant="outlined"
            onClick={() => setSortAsc((prev) => !prev)}
            startIcon={<SortIcon />}
            sx={{
              borderRadius: 4,
              px: 2.5,
              py: 1.2,
              fontWeight: 700,
              bgcolor: isDark ? "rgba(32,18,40,0.9)" : "rgba(255,255,255,0.88)",
            }}
          >
            {sortAsc ? "Date: Oldest First" : "Date: Newest First"}
          </Button>

          <Typography variant="body2" fontWeight="bold" sx={{ ml: "auto", px: 1 }}>
            Showing {filteredNotes.length} of {allNotes.length} notes
          </Typography>
        </Box>

        {/* Categories Chips */}
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", alignItems: "center" }}>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <Chip
                key={cat}
                label={cat}
                onClick={() => setSelectedCategory(cat)}
                clickable
                color={isSelected ? "primary" : "default"}
                variant={isSelected ? "filled" : "outlined"}
                sx={{ fontWeight: isSelected ? 700 : 500 }}
              />
            );
          })}
        </Box>
      </Box>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <Card sx={{ p: 6, textAlign: "center", borderRadius: 6 }}>
          <Typography variant="h5" color="primary" fontWeight="bold" gutterBottom>
            No notes found 🔍
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Try clearing your search query, choosing another category, or create a new note.
          </Typography>
          <Button
            variant="contained"
            onClick={() => {
              setSearch("");
              setSelectedCategory("All");
            }}
            sx={{ borderRadius: 20 }}
          >
            Reset Filters
          </Button>
        </Card>
      ) : (
        <Grid container spacing={2.5}>
          {filteredNotes.map((note, index) => {
            const isExpanded = expandedNoteId === note.id;
            const isFav = favorites.includes(note.id);
            const isKuttymaaPOV = (note.category || "").includes("Her Perspective");
            const isDream = (note.category || "").includes("Dream");

            return (
              <Grid size={{ xs: 12 }} key={note.id}>
                <Card
                  sx={{
                    borderRadius: 5,
                    p: { xs: 2.5, sm: 3.5 },
                    background: isDark
                      ? cardSurface
                      : isKuttymaaPOV
                      ? "linear-gradient(135deg, rgba(255, 245, 248, 0.96) 0%, rgba(254, 235, 242, 0.95) 100%)"
                      : isDream
                      ? "linear-gradient(135deg, rgba(250, 245, 255, 0.96) 0%, rgba(243, 235, 255, 0.95) 100%)"
                      : cardSurface,
                    border: "2px solid",
                    borderColor: isKuttymaaPOV
                      ? "rgba(233, 30, 99, 0.35)"
                      : isDream
                      ? "rgba(156, 39, 176, 0.28)"
                      : "rgba(255, 64, 129, 0.2)",
                    transition: "all 0.25s ease",
                    "&:hover": {
                      boxShadow: "0 16px 40px rgba(255, 64, 129, 0.16)",
                      transform: "translateY(-2px)",
                    },
                  }}
                >
                  {/* Top Bar */}
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 1,
                      mb: 2,
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                      <Chip
                        icon={<CalendarMonthIcon sx={{ fontSize: 16 }} />}
                        label={note.displayDate}
                        size="small"
                        color="primary"
                        sx={{ fontWeight: 700, fontFamily: "monospace" }}
                      />
                      <Chip label={`#${index + 1}`} size="small" sx={{ fontWeight: 700 }} />
                      <Chip label={note.category} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
                      {note.author && (
                        <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ px: 1 }}>
                          ✍️ {note.author}
                        </Typography>
                      )}
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <Tooltip title={isFav ? "Remove from Favorites" : "Add to Favorites"}>
                        <IconButton
                          size="small"
                          onClick={(e) => toggleFavorite(note.id, e)}
                          sx={{ color: isFav ? "#ff1744" : "text.secondary" }}
                        >
                          {isFav ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit note">
                        <IconButton size="small" onClick={(e) => openEditModal(note, e)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete note">
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDeleteNote(note);
                          }}
                          sx={{ "&:hover": { color: "error.main" } }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Copy note text">
                        <IconButton size="small" onClick={(e) => handleCopy(note.content, e)}>
                          <ContentCopyIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Open Reader Mode">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => {
                            setReadingNote(note);
                            trackEvent("note_view", { category: note.category });
                          }}
                        >
                          <AutoStoriesIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>

                  {/* Title */}
                  <Typography variant="h5" fontWeight={700} sx={{ mb: 1, fontSize: { xs: "1.18rem", sm: "1.35rem" } }}>
                    {note.title}
                  </Typography>

                  {note.subDate && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", fontStyle: "italic", mb: 1.5 }}>
                      🗓️ {note.subDate}
                    </Typography>
                  )}

                  {/* Note Content */}
                  <Box
                    sx={{
                      p: { xs: 2, sm: 2.5 },
                      borderRadius: 3.5,
                      bgcolor: isDark ? "rgba(18, 10, 24, 0.72)" : "rgba(255,255,255,0.8)",
                      border: "1px solid",
                      borderColor: "divider",
                      fontSize: { xs: "0.95rem", sm: "1.02rem" },
                      lineHeight: 1.85,
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                      position: "relative",
                      maxHeight: isExpanded ? "none" : 220,
                      overflow: "hidden",
                    }}
                  >
                    {note.content}

                    {!isExpanded && note.content.length > 320 && (
                      <Box
                        sx={{
                          position: "absolute",
                          bottom: 0,
                          left: 0,
                          right: 0,
                          height: 85,
                          background: isDark
                            ? "linear-gradient(to top, rgba(18,10,24,0.95) 20%, transparent 100%)"
                            : "linear-gradient(to top, rgba(255,255,255,0.95) 20%, transparent 100%)",
                          pointerEvents: "none",
                        }}
                      />
                    )}
                  </Box>

                  {/* Bottom Bar */}
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      mt: 2,
                      pt: 1,
                      borderTop: "1px dashed",
                      borderColor: "divider",
                      flexWrap: "wrap",
                      gap: 1,
                    }}
                  >
                    {note.mood && (
                      <Chip
                        size="small"
                        label={`Feeling: ${note.mood}`}
                        sx={{ fontStyle: "italic", fontSize: "0.8rem" }}
                      />
                    )}

                    <Box sx={{ display: "flex", gap: 1, ml: "auto" }}>
                      {note.content.length > 320 && (
                        <Button
                          size="small"
                          onClick={() => setExpandedNoteId(isExpanded ? null : note.id)}
                          endIcon={isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                          sx={{ fontWeight: 700, textTransform: "none" }}
                        >
                          {isExpanded ? "Show Less" : "Read In-Page"}
                        </Button>
                      )}
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => {
                          setReadingNote(note);
                          trackEvent("note_view", { category: note.category });
                        }}
                        startIcon={<AutoStoriesIcon />}
                        sx={{ borderRadius: 20, px: 2, fontWeight: 700, textTransform: "none" }}
                      >
                        Reader Mode
                      </Button>
                    </Box>
                  </Box>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Reader Mode Dialog */}
      <Dialog
        open={Boolean(readingNote)}
        onClose={() => setReadingNote(null)}
        fullWidth
        maxWidth="md"
        slotProps={{ paper: { sx: { borderRadius: 5, p: { xs: 1.5, sm: 2.5 } } } }}
      >
        {readingNote && (
          <>
            <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1, flexWrap: "wrap" }}>
                  <Chip label={readingNote.displayDate} color="primary" size="small" />
                  <Chip label={readingNote.category} variant="outlined" size="small" />
                  {readingNote.author && <Chip label={`By: ${readingNote.author}`} size="small" />}
                </Box>
                <Typography variant="h5" fontWeight={700}>
                  {readingNote.title}
                </Typography>
              </Box>
              <IconButton onClick={() => setReadingNote(null)} aria-label="Close reader">
                <CloseIcon />
              </IconButton>
            </DialogTitle>

            <DialogContent dividers>
              <Box
                sx={{
                  fontSize: { xs: "1.02rem", sm: "1.12rem" },
                  lineHeight: 2.0,
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                }}
              >
                {readingNote.content}
              </Box>
            </DialogContent>

            <DialogActions sx={{ justifyContent: "space-between", flexWrap: "wrap", gap: 1, p: 2 }}>
              <Box sx={{ display: "flex", gap: 1 }}>
                <Button
                  startIcon={favorites.includes(readingNote.id) ? <FavoriteIcon color="error" /> : <FavoriteBorderIcon />}
                  onClick={(e) => toggleFavorite(readingNote.id, e)}
                >
                  {favorites.includes(readingNote.id) ? "Favorited" : "Favorite"}
                </Button>
                <Button startIcon={<EditIcon />} onClick={(e) => openEditModal(readingNote, e)}>
                  Edit
                </Button>
                <Button startIcon={<ContentCopyIcon />} onClick={(e) => handleCopy(readingNote.content, e)}>
                  Copy
                </Button>
              </Box>

              <Button variant="contained" onClick={() => setReadingNote(null)} sx={{ borderRadius: 20 }}>
                Close Note
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Create / Edit Note Dialog */}
      <Dialog
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        fullWidth
        maxWidth="sm"
        slotProps={{ paper: { sx: { borderRadius: 5 } } }}
      >
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="h6" fontWeight={700}>
            {editingNoteId ? "Edit Note" : "Create New Note"}
          </Typography>
          <IconButton onClick={() => setEditorOpen(false)} aria-label="Close editor">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 2 }}>
          {formError && <Alert severity="error">{formError}</Alert>}
          <TextField
            label="Note Title"
            value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)}
            fullWidth
            required
          />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Date"
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                label="Category"
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                fullWidth
              >
                {NOTE_CATEGORIES.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Author"
                value={formAuthor}
                onChange={(e) => setFormAuthor(e.target.value)}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Mood / Feeling"
                value={formMood}
                onChange={(e) => setFormMood(e.target.value)}
                placeholder="e.g. Grateful, Dreamy, Happy"
                fullWidth
              />
            </Grid>
          </Grid>
          <TextField
            label="Note Content"
            value={formContent}
            onChange={(e) => setFormContent(e.target.value)}
            multiline
            minRows={5}
            fullWidth
            required
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setEditorOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveNote} sx={{ borderRadius: 20, px: 3 }}>
            {editingNoteId ? "Save Changes" : "Save Note"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(confirmDeleteNote)}
        onClose={() => setConfirmDeleteNote(null)}
        maxWidth="xs"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: 4 } } }}
      >
        <DialogTitle>Delete this note?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            {confirmDeleteNote?.isCustom
              ? `"${confirmDeleteNote?.title}" will be permanently deleted from browser storage.`
              : `"${confirmDeleteNote?.title}" will be hidden from your notes list (you can restore built-in notes anytime).`}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDeleteNote(null)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleDeleteNote} sx={{ borderRadius: 20 }}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast Notification */}
      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3000}
        onClose={() => setToastMessage("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert onClose={() => setToastMessage("")} severity="success" sx={{ borderRadius: 4, fontWeight: 700 }}>
          {toastMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
