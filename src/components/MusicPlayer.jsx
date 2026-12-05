import { useState, useRef, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  IconButton,
  Button,
  Slider,
  Chip,
  Tooltip,
  Stack,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import Forward10Icon from "@mui/icons-material/Forward10";
import Replay10Icon from "@mui/icons-material/Replay10";
import SkipNextIcon from "@mui/icons-material/SkipNext";
import SkipPreviousIcon from "@mui/icons-material/SkipPrevious";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import VolumeOffIcon from "@mui/icons-material/VolumeOff";
import MusicNoteIcon from "@mui/icons-material/MusicNote";
import LibraryMusicIcon from "@mui/icons-material/LibraryMusic";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import DeleteIcon from "@mui/icons-material/Delete";
import RepeatIcon from "@mui/icons-material/Repeat";
import QueueMusicIcon from "@mui/icons-material/QueueMusic";

const DEFAULT_TRACKS = [
  {
    id: "uploaded-default",
    title: "Kuttymaa Notes for love last 5Months 4 Dec, 2.11 pm",
    artist: "Your Inputted Audio 💝",
    src: "/Kuttymaa Notes for love last 5Months 4 Dec, 2.11 pm.mp3",
    isCustom: false,
    tag: "Uploaded",
  },
  {
    id: "track-1",
    title: "Mine Kuttymaa Songs",
    artist: "Our Special Mix 💝",
    src: "/MINE KUTTYMAA SONGS.mp3",
    isCustom: false,
    tag: "Favorite",
  },
  {
    id: "track-2",
    title: "Mudhal Nee Mudivum Nee",
    artist: "Title Track 🎼",
    src: "/Mudhal-Nee-Mudivum-Nee-Title-Track-MassTamilan.io.mp3",
    isCustom: false,
    tag: "Memory",
  },
  {
    id: "track-3",
    title: "Kadhaippoma",
    artist: "Oh My Kadavule 💕",
    src: "/Kadhaippoma-MassTamilan.io.mp3",
    isCustom: false,
    tag: "Memory",
  },
  {
    id: "track-4",
    title: "Maru Varthai Pesathey",
    artist: "Enai Noki Paayum Thota 🌙",
    src: "/Maru-Varthai-Pesathey-MassTamilan.com.mp3",
    isCustom: false,
    tag: "Memory",
  },
  {
    id: "track-5",
    title: "Thalli Pogathey",
    artist: "Achcham Yenbadhu Madamaiyada 🌺",
    src: "/Thalli-Pogathey.mp3",
    isCustom: false,
    tag: "Memory",
  },
  {
    id: "track-6",
    title: "Enna Nenatche",
    artist: "Our Soundtrack ✨",
    src: "/Enna Nenatche.mp3",
    isCustom: false,
    tag: "Memory",
  },
  {
    id: "track-7",
    title: "Enna Solla Pogirai",
    artist: "Kandukondain Kandukondain 💌",
    src: "/Enna-Solla-Pogirai.mp3",
    isCustom: false,
    tag: "Memory",
  },
];

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

export default function MusicPlayer({ onBeforePlay }) {
  const [tracks, setTracks] = useState(DEFAULT_TRACKS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isLooping, setIsLooping] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [statusError, setStatusError] = useState("");

  const audioRef = useRef(null);
  const fileInputRef = useRef(null);
  const objectUrlsRef = useRef([]);

  const currentTrack = tracks[currentIndex] || tracks[0];

  // Clean up any Blob URLs on unmount
  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  // Sync audio element properties
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = playbackRate;
  }, [playbackRate, currentIndex]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.loop = isLooping;
  }, [isLooping]);

  // Load new source when currentTrack changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    setStatusError("");
    setCurrentTime(0);
    setDuration(0);
    audio.src = currentTrack.src;
    audio.load();
    audio.playbackRate = playbackRate;

    if (isPlaying) {
      onBeforePlay?.();
      audio.play().catch((err) => {
        console.error("Audio play failed:", err);
        setIsPlaying(false);
        setStatusError("Tap Play to start audio playback.");
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack?.id, currentTrack?.src]);

  const handleTogglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    setStatusError("");

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      onBeforePlay?.();
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => {
          console.error("Playback error:", err);
          setStatusError("Could not play this audio file.");
          setIsPlaying(false);
        });
    }
  };

  const handleSeekBy = (deltaSeconds) => {
    const audio = audioRef.current;
    if (!audio) return;
    const maxTime = Number.isFinite(audio.duration) ? audio.duration : duration;
    const nextTime = Math.min(Math.max(0, audio.currentTime + deltaSeconds), maxTime || 0);
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleSliderChange = (_, newValue) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = newValue;
    setCurrentTime(newValue);
  };

  const handleSelectTrack = (index) => {
    if (index === currentIndex) {
      handleTogglePlay();
      return;
    }
    setCurrentIndex(index);
    setIsPlaying(true);
  };

  const handlePrevTrack = () => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    setCurrentIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
  };

  const handleNextTrack = () => {
    setCurrentIndex((prev) => (prev + 1) % tracks.length);
  };

  const handleAudioEnded = () => {
    if (isLooping) return;
    if (tracks.length > 1) {
      setCurrentIndex((prev) => (prev + 1) % tracks.length);
    } else {
      setIsPlaying(false);
    }
  };

  const addAudioFiles = (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|aac|flac|webm)$/i.test(f.name));
    if (files.length === 0) {
      setStatusError("Please select valid audio files (.mp3, .wav, .ogg, .m4a, etc.).");
      return;
    }

    const newEntries = files.map((file, idx) => {
      const url = URL.createObjectURL(file);
      objectUrlsRef.current.push(url);
      const cleanName = file.name.replace(/\.[^/.]+$/, "");
      return {
        id: `custom-${Date.now()}-${idx}`,
        title: cleanName,
        artist: "Custom Input Audio 🎧",
        src: url,
        isCustom: true,
        tag: "Inputted",
      };
    });

    setTracks((prev) => {
      const updated = [...newEntries, ...prev];
      return updated;
    });
    setCurrentIndex(0);
    setIsPlaying(true);
    setStatusError("");
  };

  const handleFileInputChange = (e) => {
    addAudioFiles(e.target.files);
    e.target.value = "";
  };

  const handleRemoveCustomTrack = (id, index, e) => {
    e.stopPropagation();
    const removed = tracks[index];
    if (removed?.isCustom) {
      URL.revokeObjectURL(removed.src);
    }
    setTracks((prev) => prev.filter((t) => t.id !== id));
    if (index === currentIndex) {
      setIsPlaying(false);
      setCurrentIndex(0);
    } else if (index < currentIndex) {
      setCurrentIndex((c) => Math.max(0, c - 1));
    }
  };

  const cycleSpeed = () => {
    const speeds = [0.75, 1, 1.25, 1.5];
    const nextIdx = (speeds.indexOf(playbackRate) + 1) % speeds.length;
    setPlaybackRate(speeds[nextIdx]);
  };

  return (
    <Box sx={{ width: "100%", maxWidth: 960, mx: "auto", px: { xs: 1.5, sm: 3 }, py: 2 }}>
      <audio
        ref={audioRef}
        onTimeUpdate={() => {
          if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
        }}
        onLoadedMetadata={() => {
          if (audioRef.current) setDuration(audioRef.current.duration || 0);
        }}
        onEnded={handleAudioEnded}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      {/* Main Player Card */}
      <Card
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingFile(true);
        }}
        onDragLeave={() => setIsDraggingFile(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingFile(false);
          addAudioFiles(e.dataTransfer.files);
        }}
        sx={{
          p: { xs: 3, sm: 4.5 },
          mb: 3.5,
          borderRadius: 6,
          background: isDraggingFile
            ? "linear-gradient(135deg, rgba(255,228,240,0.98) 0%, rgba(243,229,245,0.98) 100%)"
            : "linear-gradient(135deg, rgba(255,255,255,0.94) 0%, rgba(255,238,245,0.92) 100%)",
          backdropFilter: "blur(20px)",
          border: isDraggingFile
            ? "2px dashed #d81b60"
            : "2px solid rgba(255, 64, 129, 0.25)",
          boxShadow: "0 20px 50px rgba(255, 64, 129, 0.16)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Header Badge & Upload Button */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1.5,
            mb: 3,
          }}
        >
          <Chip
            icon={<LibraryMusicIcon sx={{ color: "#d81b60 !important" }} />}
            label="Music Player Module"
            sx={{
              bgcolor: "rgba(255, 64, 129, 0.12)",
              color: "#d81b60",
              fontWeight: 700,
              fontFamily: "'Outfit', sans-serif",
            }}
          />

          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            multiple
            hidden
            onChange={handleFileInputChange}
          />
          <Button
            variant="contained"
            startIcon={<UploadFileIcon />}
            onClick={() => fileInputRef.current?.click()}
            sx={{
              borderRadius: 50,
              px: 2.5,
              py: 0.9,
              bgcolor: "#ff4081",
              fontFamily: "'Outfit', sans-serif",
              fontWeight: 700,
              textTransform: "none",
              boxShadow: "0 6px 18px rgba(255, 64, 129, 0.3)",
              "&:hover": { bgcolor: "#d81b60" },
            }}
          >
            Input / Upload Audio
          </Button>
        </Box>

        {/* Disc Art + Now Playing Info */}
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <Box
            sx={{
              width: 112,
              height: 112,
              mx: "auto",
              mb: 2,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #ff4081 0%, #9c27b0 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: isPlaying
                ? "0 0 0 8px rgba(255,64,129,0.18), 0 15px 30px rgba(216,27,96,0.35)"
                : "0 12px 25px rgba(216,27,96,0.22)",
              transition: "all 0.35s ease",
              animation: isPlaying ? "spinDisc 6s linear infinite" : "none",
              "@keyframes spinDisc": {
                "0%": { transform: "rotate(0deg)" },
                "100%": { transform: "rotate(360deg)" },
              },
            }}
          >
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                bgcolor: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <MusicNoteIcon sx={{ color: "#d81b60", fontSize: 20 }} />
            </Box>
          </Box>

          <Typography
            variant="h4"
            sx={{
              fontFamily: "'Pacifico', cursive",
              color: "#d81b60",
              fontSize: { xs: "1.6rem", sm: "2.1rem" },
              mb: 0.5,
            }}
          >
            {currentTrack?.title}
          </Typography>
          <Typography
            variant="body1"
            sx={{
              fontFamily: "'Outfit', sans-serif",
              color: "#6b7280",
              fontWeight: 600,
            }}
          >
            {currentTrack?.artist}
          </Typography>

          {statusError && (
            <Typography variant="caption" sx={{ display: "block", mt: 1, color: "#c62828", fontWeight: 600 }}>
              {statusError}
            </Typography>
          )}
        </Box>

        {/* Progress Seek Slider */}
        <Box sx={{ px: { xs: 0.5, sm: 2 }, mb: 2 }}>
          <Slider
            value={Math.min(currentTime, duration || 0)}
            max={duration || 100}
            onChange={handleSliderChange}
            aria-label="Audio progress"
            sx={{
              color: "#ff4081",
              height: 6,
              "& .MuiSlider-thumb": {
                width: 16,
                height: 16,
                bgcolor: "#d81b60",
                "&:hover, &.Mui-focusVisible": {
                  boxShadow: "0 0 0 8px rgba(255, 64, 129, 0.2)",
                },
              },
              "& .MuiSlider-rail": { opacity: 0.25, bgcolor: "#ff80ab" },
            }}
          />
          <Box sx={{ display: "flex", justifyContent: "space-between", mt: -0.5 }}>
            <Typography variant="caption" sx={{ fontFamily: "monospace", fontWeight: 700, color: "#6b7280" }}>
              {formatTime(currentTime)}
            </Typography>
            <Typography variant="caption" sx={{ fontFamily: "monospace", fontWeight: 700, color: "#6b7280" }}>
              {formatTime(duration)}
            </Typography>
          </Box>
        </Box>

        {/* Transport Controls: Prev, -10s, Play/Pause, +10s, Next */}
        <Stack
          direction="row"
          spacing={{ xs: 1, sm: 2 }}
          alignItems="center"
          justifyContent="center"
          sx={{ mb: 3 }}
        >
          <Tooltip title="Previous Track">
            <IconButton
              onClick={handlePrevTrack}
              sx={{
                color: "#ad1457",
                bgcolor: "rgba(255, 64, 129, 0.08)",
                "&:hover": { bgcolor: "rgba(255, 64, 129, 0.18)" },
              }}
            >
              <SkipPreviousIcon fontSize="medium" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Backward 10 Seconds">
            <Button
              onClick={() => handleSeekBy(-10)}
              variant="outlined"
              startIcon={<Replay10Icon />}
              sx={{
                borderRadius: 50,
                px: { xs: 1.5, sm: 2.2 },
                py: 0.9,
                borderColor: "rgba(255, 64, 129, 0.4)",
                color: "#d81b60",
                fontFamily: "'Outfit', sans-serif",
                fontWeight: 700,
                textTransform: "none",
                "&:hover": { bgcolor: "rgba(255, 64, 129, 0.1)", borderColor: "#d81b60" },
              }}
            >
              10s
            </Button>
          </Tooltip>

          <Tooltip title={isPlaying ? "Pause" : "Play"}>
            <IconButton
              onClick={handleTogglePlay}
              sx={{
                width: 68,
                height: 68,
                bgcolor: "#ff4081",
                color: "#fff",
                boxShadow: "0 10px 25px rgba(255, 64, 129, 0.4)",
                "&:hover": { bgcolor: "#d81b60", transform: "scale(1.06)" },
                transition: "all 0.2s ease",
              }}
            >
              {isPlaying ? <PauseIcon sx={{ fontSize: 36 }} /> : <PlayArrowIcon sx={{ fontSize: 36 }} />}
            </IconButton>
          </Tooltip>

          <Tooltip title="Forward 10 Seconds">
            <Button
              onClick={() => handleSeekBy(10)}
              variant="outlined"
              endIcon={<Forward10Icon />}
              sx={{
                borderRadius: 50,
                px: { xs: 1.5, sm: 2.2 },
                py: 0.9,
                borderColor: "rgba(255, 64, 129, 0.4)",
                color: "#d81b60",
                fontFamily: "'Outfit', sans-serif",
                fontWeight: 700,
                textTransform: "none",
                "&:hover": { bgcolor: "rgba(255, 64, 129, 0.1)", borderColor: "#d81b60" },
              }}
            >
              10s
            </Button>
          </Tooltip>

          <Tooltip title="Next Track">
            <IconButton
              onClick={handleNextTrack}
              sx={{
                color: "#ad1457",
                bgcolor: "rgba(255, 64, 129, 0.08)",
                "&:hover": { bgcolor: "rgba(255, 64, 129, 0.18)" },
              }}
            >
              <SkipNextIcon fontSize="medium" />
            </IconButton>
          </Tooltip>
        </Stack>

        {/* Bottom Controls: Volume, Speed, Repeat */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 2,
            pt: 2,
            borderTop: "1px dashed rgba(255, 64, 129, 0.25)",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 180, flex: "1 1 200px", maxWidth: 260 }}>
            <IconButton size="small" onClick={() => setIsMuted((m) => !m)} sx={{ color: "#d81b60" }}>
              {isMuted || volume === 0 ? <VolumeOffIcon /> : <VolumeUpIcon />}
            </IconButton>
            <Slider
              size="small"
              value={isMuted ? 0 : Math.round(volume * 100)}
              onChange={(_, val) => {
                setIsMuted(false);
                setVolume(val / 100);
              }}
              aria-label="Volume"
              sx={{ color: "#ff4081" }}
            />
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Tooltip title="Playback Speed">
              <Button
                size="small"
                variant="outlined"
                onClick={cycleSpeed}
                sx={{
                  borderRadius: 20,
                  borderColor: "rgba(255,64,129,0.35)",
                  color: "#c2185b",
                  fontWeight: 700,
                  minWidth: 58,
                }}
              >
                {playbackRate}x
              </Button>
            </Tooltip>

            <Tooltip title={isLooping ? "Looping Track" : "Loop Off"}>
              <IconButton
                size="small"
                onClick={() => setIsLooping((l) => !l)}
                sx={{
                  color: isLooping ? "#fff" : "#d81b60",
                  bgcolor: isLooping ? "#ff4081" : "rgba(255,64,129,0.08)",
                  "&:hover": { bgcolor: isLooping ? "#d81b60" : "rgba(255,64,129,0.18)" },
                }}
              >
                <RepeatIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Card>

      {/* Playlist Card */}
      <Card
        sx={{
          p: { xs: 2.5, sm: 3.5 },
          borderRadius: 5,
          background: "rgba(255,255,255,0.9)",
          backdropFilter: "blur(16px)",
          border: "2px solid rgba(255, 64, 129, 0.18)",
          boxShadow: "0 14px 35px rgba(0, 0, 0, 0.08)",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2, flexWrap: "wrap", gap: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <QueueMusicIcon sx={{ color: "#d81b60" }} />
            <Typography variant="h6" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, color: "#ad1457" }}>
              Audio Playlist ({tracks.length})
            </Typography>
          </Box>
          <Typography variant="caption" sx={{ color: "#6b7280", fontStyle: "italic" }}>
            Tip: Drag & drop any audio file above or click "Input / Upload Audio"
          </Typography>
        </Box>

        <Stack spacing={1.2}>
          {tracks.map((track, idx) => {
            const active = idx === currentIndex;
            return (
              <Box
                key={track.id}
                onClick={() => handleSelectTrack(idx)}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1.5,
                  p: 1.5,
                  borderRadius: 3.5,
                  cursor: "pointer",
                  bgcolor: active ? "rgba(255, 64, 129, 0.12)" : "rgba(255,255,255,0.75)",
                  border: active ? "1.5px solid #ff4081" : "1px solid rgba(0,0,0,0.06)",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    bgcolor: active ? "rgba(255, 64, 129, 0.16)" : "rgba(255, 64, 129, 0.06)",
                    transform: "translateX(4px)",
                  },
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
                  <IconButton
                    size="small"
                    sx={{
                      bgcolor: active ? "#ff4081" : "rgba(255, 64, 129, 0.12)",
                      color: active ? "#fff" : "#d81b60",
                    }}
                  >
                    {active && isPlaying ? <PauseIcon fontSize="small" /> : <PlayArrowIcon fontSize="small" />}
                  </IconButton>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      noWrap
                      sx={{
                        fontFamily: "'Outfit', sans-serif",
                        fontWeight: active ? 700 : 600,
                        color: active ? "#ad1457" : "#2d3748",
                        fontSize: "0.96rem",
                      }}
                    >
                      {track.title}
                    </Typography>
                    <Typography variant="caption" noWrap sx={{ color: "#6b7280", display: "block" }}>
                      {track.artist}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}>
                  <Chip
                    size="small"
                    label={track.tag}
                    sx={{
                      fontWeight: 700,
                      fontSize: "0.72rem",
                      bgcolor: track.tag === "Uploaded" || track.tag === "Inputted" ? "#fce4ec" : "rgba(0,0,0,0.05)",
                      color: track.tag === "Uploaded" || track.tag === "Inputted" ? "#c2185b" : "#555",
                    }}
                  />
                  {track.isCustom && (
                    <IconButton
                      size="small"
                      onClick={(e) => handleRemoveCustomTrack(track.id, idx, e)}
                      sx={{ color: "#9e9e9e", "&:hover": { color: "#e53935" } }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  )}
                </Box>
              </Box>
            );
          })}
        </Stack>
      </Card>
    </Box>
  );
}
