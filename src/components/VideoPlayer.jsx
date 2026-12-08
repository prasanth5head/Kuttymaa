import { useState, useRef, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  Grid,
  IconButton,
  Button,
  Slider,
  Chip,
  Tooltip,
  Stack,
  TextField,
  InputAdornment,
  useTheme,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import Forward10Icon from "@mui/icons-material/Forward10";
import Replay10Icon from "@mui/icons-material/Replay10";
import SkipNextIcon from "@mui/icons-material/SkipNext";
import SkipPreviousIcon from "@mui/icons-material/SkipPrevious";
import ShuffleIcon from "@mui/icons-material/Shuffle";
import RepeatIcon from "@mui/icons-material/Repeat";
import RepeatOneIcon from "@mui/icons-material/RepeatOne";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import VolumeOffIcon from "@mui/icons-material/VolumeOff";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import VideocamIcon from "@mui/icons-material/Videocam";
import VideoLibraryIcon from "@mui/icons-material/VideoLibrary";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import ViewListIcon from "@mui/icons-material/ViewList";
import GridViewIcon from "@mui/icons-material/GridView";
import { trackEvent } from "../analytics";

const MIDDLE_VIDEO_FILES = [
  "The Old Kuttymaa Story.mp4",
  "20260217205358247.mp4",
  "20260505150509051.mp4",
  "20260505153707293.mp4",
  "20260505171142464.mp4",
  "20260506103710945.mp4",
  "20260506114602494.mp4",
  "20260506120119329.mp4",
  "20260506122912883.mp4",
  "20260506142643095.mp4",
  "20260507091419592.mp4",
  "20260508153514922.mp4",
  "20260508163611495.mp4",
  "20260508170135384.mp4",
  "20260508170450649.mp4",
  "20260508172523860.mp4",
  "20260508175445224.mp4",
  "20260508180553830.mp4",
  "20260508181812494.mp4",
  "20260508184511758.mp4",
  "20260508190530475.mp4",
  "20260509105908560.mp4",
  "20260509113041436.mp4",
  "20260509115241304.mp4",
  "20260509121104171.mp4",
  "20260509130821003.mp4",
  "20260509132707108.mp4",
  "20260511203956065.mp4",
  "20260511214914424.mp4",
];

function formatVideoTitle(filename) {
  const base = filename.replace(/\.[^/.]+$/, "");
  const match = base.match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/);
  if (match) {
    const [, year, month, day, hour, minute] = match;
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthName = months[Number(month) - 1] || month;
    return `Memory Clip — ${day} ${monthName} ${year}, ${hour}:${minute}`;
  }
  return base.replace(/\s+/g, " ").trim();
}

const DEFAULT_VIDEOS = [
  {
    id: "video-first",
    title: "Kuttymaa — The First One",
    subtitle: "Opening Video 🎬💖",
    src: encodeURI("/videoplayer/Kuttymaa  The First One.mp4"),
    isCustom: false,
    tag: "First",
  },
  ...MIDDLE_VIDEO_FILES.map((filename, idx) => ({
    id: `video-mid-${idx + 1}`,
    title: formatVideoTitle(filename),
    subtitle: filename,
    src: encodeURI(`/videoplayer/${filename}`),
    isCustom: false,
    tag: "Memory",
  })),
  {
    id: "video-last",
    title: "Mine Dance",
    subtitle: "Finale Video 💃✨",
    src: encodeURI("/videoplayer/Mine dance.mp4"),
    isCustom: false,
    tag: "Last",
  },
];

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

export default function VideoPlayer({ onBeforePlay }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [videos, setVideos] = useState(DEFAULT_VIDEOS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeatAll, setIsRepeatAll] = useState(true);
  const [isLoopOne, setIsLoopOne] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [statusNote, setStatusNote] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [searchQuery, setSearchQuery] = useState("");

  const videoRef = useRef(null);
  const playerContainerRef = useRef(null);
  const fileInputRef = useRef(null);
  const objectUrlsRef = useRef([]);
  const shouldAutoPlayOnSwitchRef = useRef(false);

  const currentVideo = videos[currentIndex] || videos[0];

  // Clean up object URLs on unmount
  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  // Attempt to start the first video immediately when the module loads
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video
      .play()
      .then(() => {
        onBeforePlay?.();
        setIsPlaying(true);
      })
      .catch(() => {
        // Browser may block unmuted autoplay until user clicks Play
        setIsPlaying(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = isMuted ? 0 : volume;
    video.muted = isMuted;
  }, [volume, isMuted]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = playbackRate;
  }, [playbackRate, currentIndex]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.loop = isLoopOne;
  }, [isLoopOne]);

  // Load selected video source when switching videos
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !currentVideo) return;
    setStatusNote("");
    setCurrentTime(0);
    setDuration(0);
    video.src = currentVideo.src;
    video.load();
    video.playbackRate = playbackRate;
    video.loop = isLoopOne;

    if (shouldAutoPlayOnSwitchRef.current) {
      shouldAutoPlayOnSwitchRef.current = false;
      onBeforePlay?.();
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setIsPlaying(false);
          setStatusNote("Tap Play to start this video.");
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentVideo?.id, currentVideo?.src]);

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    setStatusNote("");

    if (video.paused) {
      onBeforePlay?.();
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setStatusNote("Could not play this video.");
          setIsPlaying(false);
        });
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleSeekBy = (deltaSeconds) => {
    const video = videoRef.current;
    if (!video) return;
    const maxTime = Number.isFinite(video.duration) ? video.duration : duration;
    const nextTime = Math.min(Math.max(0, video.currentTime + deltaSeconds), maxTime || 0);
    video.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleSliderChange = (_, newValue) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = newValue;
    setCurrentTime(newValue);
  };

  const getRandomNextIndex = () => {
    if (videos.length <= 1) return currentIndex;
    let next = currentIndex;
    while (next === currentIndex) {
      next = Math.floor(Math.random() * videos.length);
    }
    return next;
  };

  const handleNextVideo = () => {
    if (videos.length === 0) return;
    shouldAutoPlayOnSwitchRef.current = true;
    if (isShuffle) {
      setCurrentIndex(getRandomNextIndex());
      return;
    }
    if (currentIndex + 1 < videos.length) {
      setCurrentIndex(currentIndex + 1);
    } else if (isRepeatAll) {
      setCurrentIndex(0);
    }
  };

  const handlePrevVideo = () => {
    const video = videoRef.current;
    if (video && video.currentTime > 3) {
      video.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    shouldAutoPlayOnSwitchRef.current = true;
    if (isShuffle) {
      setCurrentIndex(getRandomNextIndex());
      return;
    }
    setCurrentIndex((prev) => (prev - 1 + videos.length) % videos.length);
  };

  const handleVideoEnded = () => {
    if (isLoopOne) return;
    if (isShuffle) {
      shouldAutoPlayOnSwitchRef.current = true;
      setCurrentIndex(getRandomNextIndex());
      return;
    }
    if (currentIndex + 1 < videos.length) {
      shouldAutoPlayOnSwitchRef.current = true;
      setCurrentIndex(currentIndex + 1);
    } else if (isRepeatAll) {
      shouldAutoPlayOnSwitchRef.current = true;
      setCurrentIndex(0);
    } else {
      setIsPlaying(false);
    }
  };

  const handleSelectVideo = (idx) => {
    if (idx === currentIndex) {
      handleTogglePlay();
      return;
    }
    shouldAutoPlayOnSwitchRef.current = true;
    setCurrentIndex(idx);
  };

  const handleFullscreen = () => {
    const target = videoRef.current || playerContainerRef.current;
    if (!target) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else if (target.requestFullscreen) {
      target.requestFullscreen().catch(() => {});
    }
  };

  const cycleSpeed = () => {
    const speeds = [0.75, 1, 1.25, 1.5];
    const nextIdx = (speeds.indexOf(playbackRate) + 1) % speeds.length;
    setPlaybackRate(speeds[nextIdx]);
  };

  const handleFileInputChange = (e) => {
    const files = Array.from(e.target.files || []).filter(
      (f) => f.type.startsWith("video/") || /\.(mp4|webm|mov|mkv|ogg|m4v)$/i.test(f.name)
    );
    e.target.value = "";
    if (files.length === 0) {
      setStatusNote("Please choose valid video files (.mp4, .webm, .mov, etc.).");
      return;
    }

    const added = files.map((file, i) => {
      const url = URL.createObjectURL(file);
      objectUrlsRef.current.push(url);
      return {
        id: `custom-video-${Date.now()}-${i}`,
        title: file.name.replace(/\.[^/.]+$/, ""),
        subtitle: "Added Video 🎥",
        src: url,
        isCustom: true,
        tag: "Added",
      };
    });

    // Insert before the last video ("Mine Dance") so "Mine Dance" stays last
    const insertAt = videos.length > 0 ? videos.length - 1 : 0;
    shouldAutoPlayOnSwitchRef.current = true;
    setVideos((prev) => {
      if (prev.length === 0) return added;
      const last = prev[prev.length - 1];
      const beforeLast = prev.slice(0, prev.length - 1);
      return [...beforeLast, ...added, last];
    });
    setCurrentIndex(insertAt);
  };

  const handleRemoveCustomVideo = (id, idx, e) => {
    e.stopPropagation();
    const target = videos[idx];
    if (target?.isCustom) {
      URL.revokeObjectURL(target.src);
    }
    setVideos((prev) => prev.filter((v) => v.id !== id));
    if (idx === currentIndex) {
      setIsPlaying(false);
      setCurrentIndex(0);
    } else if (idx < currentIndex) {
      setCurrentIndex((c) => Math.max(0, c - 1));
    }
  };

  return (
    <Box sx={{ width: "100%", maxWidth: 1050, mx: "auto", px: { xs: 1.5, sm: 3 }, py: 2 }}>
      {/* Main Video Player Card */}
      <Card
        ref={playerContainerRef}
        sx={{
          p: { xs: 2.5, sm: 4 },
          mb: 3.5,
          borderRadius: 6,
          background: isDark
            ? "linear-gradient(135deg, rgba(36,18,44,0.95) 0%, rgba(48,20,46,0.93) 100%)"
            : "linear-gradient(135deg, rgba(255,255,255,0.94) 0%, rgba(255,238,245,0.92) 100%)",
          backdropFilter: "blur(20px)",
          border: "2px solid rgba(255, 64, 129, 0.25)",
          boxShadow: "0 20px 50px rgba(255, 64, 129, 0.16)",
        }}
      >
        {/* Top Bar */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1.5,
            mb: 2.5,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
            <Chip
              icon={<VideocamIcon sx={{ color: "#d81b60 !important" }} />}
              label="Video Player Module"
              sx={{
                bgcolor: "rgba(255, 64, 129, 0.12)",
                color: "#d81b60",
                fontWeight: 700,
                fontFamily: "'Outfit', sans-serif",
              }}
            />
            <Chip
              label={`Video ${currentIndex + 1} of ${videos.length}`}
              size="small"
              sx={{ bgcolor: "#d81b60", color: "#fff", fontWeight: 700 }}
            />
          </Box>

          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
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
              py: 0.85,
              bgcolor: "#ff4081",
              fontFamily: "'Outfit', sans-serif",
              fontWeight: 700,
              textTransform: "none",
              boxShadow: "0 6px 18px rgba(255, 64, 129, 0.3)",
              "&:hover": { bgcolor: "#d81b60" },
            }}
          >
            Add Video
          </Button>
        </Box>

        {/* Video Viewport */}
        <Box
          sx={{
            position: "relative",
            borderRadius: 4,
            overflow: "hidden",
            bgcolor: "#0d0d12",
            boxShadow: "0 14px 35px rgba(0,0,0,0.28)",
            mb: 2.5,
            cursor: "pointer",
          }}
          onClick={handleTogglePlay}
        >
          <video
            ref={videoRef}
            playsInline
            preload="metadata"
            onTimeUpdate={() => {
              if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
            }}
            onLoadedMetadata={() => {
              if (videoRef.current) setDuration(videoRef.current.duration || 0);
            }}
            onEnded={handleVideoEnded}
            onPlay={() => {
              setIsPlaying(true);
              trackEvent("video_play", { title: currentVideo?.title || "video" });
            }}
            onPause={() => setIsPlaying(false)}
            onError={() => {
              setIsPlaying(false);
              setStatusNote("Unable to load this video file. Try another clip or check connection.");
            }}
            style={{
              width: "100%",
              maxHeight: "540px",
              display: "block",
              objectFit: "contain",
              backgroundColor: "#0d0d12",
            }}
          />

          {!isPlaying && (
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "rgba(0,0,0,0.28)",
              }}
            >
              <IconButton
                sx={{
                  width: 76,
                  height: 76,
                  bgcolor: "rgba(255, 64, 129, 0.92)",
                  color: "#fff",
                  boxShadow: "0 10px 30px rgba(255,64,129,0.5)",
                  "&:hover": { bgcolor: "#d81b60", transform: "scale(1.06)" },
                }}
              >
                <PlayArrowIcon sx={{ fontSize: 44 }} />
              </IconButton>
            </Box>
          )}
        </Box>

        {/* Now Playing Title */}
        <Box sx={{ textAlign: "center", mb: 2 }}>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "'Pacifico', cursive",
              color: "#d81b60",
              fontSize: { xs: "1.5rem", sm: "2rem" },
              mb: 0.4,
            }}
          >
            {currentVideo?.title}
          </Typography>
          <Typography
            variant="body2"
            sx={{ fontFamily: "'Outfit', sans-serif", color: "#6b7280", fontWeight: 600 }}
          >
            {currentVideo?.subtitle}
          </Typography>
          {statusNote && (
            <Typography variant="caption" sx={{ display: "block", mt: 0.8, color: "#c62828", fontWeight: 600 }}>
              {statusNote}
            </Typography>
          )}
        </Box>

        {/* Seek Slider */}
        <Box sx={{ px: { xs: 0.5, sm: 2 }, mb: 2 }}>
          <Slider
            value={Math.min(currentTime, duration || 0)}
            max={duration || 100}
            onChange={handleSliderChange}
            aria-label="Video progress"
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

        {/* Transport Controls: Shuffle, Prev, -10s, Play/Pause, +10s, Next, Repeat, Loop */}
        <Stack
          direction="row"
          spacing={{ xs: 0.6, sm: 1.5 }}
          alignItems="center"
          justifyContent="center"
          flexWrap="wrap"
          useFlexGap
          sx={{ mb: 3 }}
        >
          <Tooltip title={isShuffle ? "Shuffle On" : "Shuffle Off"}>
            <IconButton
              onClick={() => setIsShuffle((s) => !s)}
              sx={{
                color: isShuffle ? "#fff" : "#ad1457",
                bgcolor: isShuffle ? "#ff4081" : "rgba(255, 64, 129, 0.08)",
                "&:hover": { bgcolor: isShuffle ? "#d81b60" : "rgba(255, 64, 129, 0.18)" },
              }}
            >
              <ShuffleIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Previous Video">
            <IconButton
              onClick={handlePrevVideo}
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
                px: { xs: 1.4, sm: 2.2 },
                py: 0.85,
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
                width: 66,
                height: 66,
                bgcolor: "#ff4081",
                color: "#fff",
                boxShadow: "0 10px 25px rgba(255, 64, 129, 0.4)",
                "&:hover": { bgcolor: "#d81b60", transform: "scale(1.06)" },
                transition: "all 0.2s ease",
              }}
            >
              {isPlaying ? <PauseIcon sx={{ fontSize: 34 }} /> : <PlayArrowIcon sx={{ fontSize: 34 }} />}
            </IconButton>
          </Tooltip>

          <Tooltip title="Forward 10 Seconds">
            <Button
              onClick={() => handleSeekBy(10)}
              variant="outlined"
              endIcon={<Forward10Icon />}
              sx={{
                borderRadius: 50,
                px: { xs: 1.4, sm: 2.2 },
                py: 0.85,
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

          <Tooltip title="Next Video">
            <IconButton
              onClick={handleNextVideo}
              sx={{
                color: "#ad1457",
                bgcolor: "rgba(255, 64, 129, 0.08)",
                "&:hover": { bgcolor: "rgba(255, 64, 129, 0.18)" },
              }}
            >
              <SkipNextIcon fontSize="medium" />
            </IconButton>
          </Tooltip>

          <Tooltip title={isRepeatAll ? "Repeat Playlist On" : "Repeat Playlist Off"}>
            <IconButton
              onClick={() => setIsRepeatAll((r) => !r)}
              sx={{
                color: isRepeatAll ? "#fff" : "#ad1457",
                bgcolor: isRepeatAll ? "#ff4081" : "rgba(255, 64, 129, 0.08)",
                "&:hover": { bgcolor: isRepeatAll ? "#d81b60" : "rgba(255, 64, 129, 0.18)" },
              }}
            >
              <RepeatIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title={isLoopOne ? "Loop Current Video On" : "Loop Current Video Off"}>
            <IconButton
              onClick={() => setIsLoopOne((l) => !l)}
              sx={{
                color: isLoopOne ? "#fff" : "#ad1457",
                bgcolor: isLoopOne ? "#9c27b0" : "rgba(156, 39, 176, 0.08)",
                "&:hover": { bgcolor: isLoopOne ? "#7b1fa2" : "rgba(156, 39, 176, 0.18)" },
              }}
            >
              <RepeatOneIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>

        {/* Bottom Controls: Volume, Speed, Mode Status, Fullscreen */}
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

          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
            {isShuffle && <Chip size="small" label="Shuffle" sx={{ bgcolor: "#fce4ec", color: "#c2185b", fontWeight: 700 }} />}
            {isRepeatAll && <Chip size="small" label="Repeat" sx={{ bgcolor: "#fce4ec", color: "#c2185b", fontWeight: 700 }} />}
            {isLoopOne && <Chip size="small" label="Loop 1" sx={{ bgcolor: "#f3e5f5", color: "#7b1fa2", fontWeight: 700 }} />}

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

            <Tooltip title="Fullscreen">
              <IconButton
                size="small"
                onClick={handleFullscreen}
                sx={{
                  color: "#d81b60",
                  bgcolor: "rgba(255,64,129,0.08)",
                  "&:hover": { bgcolor: "rgba(255,64,129,0.18)" },
                }}
              >
                <FullscreenIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Card>

      {/* Video Playlist Card */}
      <Card
        sx={{
          p: { xs: 2.5, sm: 3.5 },
          borderRadius: 5,
          background: isDark ? "rgba(32, 18, 40, 0.92)" : "rgba(255,255,255,0.92)",
          backdropFilter: "blur(16px)",
          border: "2px solid rgba(255, 64, 129, 0.18)",
          boxShadow: "0 14px 35px rgba(0, 0, 0, 0.08)",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2, flexWrap: "wrap", gap: 1.5 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <VideoLibraryIcon color="primary" />
            <Typography variant="h6" fontWeight={700} color="primary.main">
              Video Playlist ({videos.length})
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
            <TextField
              size="small"
              placeholder="Filter videos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" color="primary" />
                  </InputAdornment>
                ),
                endAdornment: searchQuery ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearchQuery("")} aria-label="Clear video search">
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
              sx={{ width: { xs: "100%", sm: 220 } }}
            />
            <Tooltip title="Thumbnail Grid View">
              <IconButton
                size="small"
                color={viewMode === "grid" ? "primary" : "default"}
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
              >
                <GridViewIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Compact List View">
              <IconButton
                size="small"
                color={viewMode === "list" ? "primary" : "default"}
                onClick={() => setViewMode("list")}
                aria-label="List view"
              >
                <ViewListIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {viewMode === "grid" ? (
          <Grid container spacing={2} sx={{ maxHeight: 540, overflowY: "auto", pr: 0.5 }}>
            {videos
              .map((vid, idx) => ({ vid, idx }))
              .filter(({ vid }) => {
                if (!searchQuery.trim()) return true;
                const q = searchQuery.toLowerCase();
                return vid.title.toLowerCase().includes(q) || vid.subtitle.toLowerCase().includes(q);
              })
              .map(({ vid, idx }) => {
                const active = idx === currentIndex;
                return (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={vid.id}>
                    <Card
                      onClick={() => handleSelectVideo(idx)}
                      sx={{
                        borderRadius: 3.5,
                        overflow: "hidden",
                        cursor: "pointer",
                        border: active ? "2px solid #ff4081" : "1px solid",
                        borderColor: active ? "#ff4081" : "divider",
                        transition: "transform 0.2s ease",
                        "&:hover": { transform: "translateY(-3px)" },
                      }}
                    >
                      <Box sx={{ position: "relative", height: 150, bgcolor: "#111" }}>
                        <Box
                          component="video"
                          src={vid.src}
                          muted
                          preload="metadata"
                          sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                        />
                        <Box
                          sx={{
                            position: "absolute",
                            inset: 0,
                            bgcolor: active ? "rgba(255,64,129,0.22)" : "rgba(0,0,0,0.25)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <IconButton size="small" sx={{ bgcolor: "rgba(255,64,129,0.9)", color: "#fff" }}>
                            {active && isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
                          </IconButton>
                        </Box>
                        <Chip
                          size="small"
                          label={`#${idx + 1} · ${vid.tag}`}
                          sx={{
                            position: "absolute",
                            top: 8,
                            left: 8,
                            bgcolor: "rgba(0,0,0,0.7)",
                            color: "#fff",
                            fontWeight: 700,
                            fontSize: "0.7rem",
                          }}
                        />
                      </Box>
                      <Box sx={{ p: 1.5, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="body2" fontWeight={700} noWrap>
                            {vid.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                            {vid.subtitle}
                          </Typography>
                        </Box>
                        {vid.isCustom && (
                          <IconButton
                            size="small"
                            onClick={(e) => handleRemoveCustomVideo(vid.id, idx, e)}
                            sx={{ "&:hover": { color: "error.main" } }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Box>
                    </Card>
                  </Grid>
                );
              })}
          </Grid>
        ) : (
          <Stack spacing={1.2} sx={{ maxHeight: 460, overflowY: "auto", pr: 0.5 }}>
            {videos
              .map((vid, idx) => ({ vid, idx }))
              .filter(({ vid }) => {
                if (!searchQuery.trim()) return true;
                const q = searchQuery.toLowerCase();
                return vid.title.toLowerCase().includes(q) || vid.subtitle.toLowerCase().includes(q);
              })
              .map(({ vid, idx }) => {
                const active = idx === currentIndex;
                return (
                  <Box
                    key={vid.id}
                    onClick={() => handleSelectVideo(idx)}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1.5,
                      p: 1.5,
                      borderRadius: 3.5,
                      cursor: "pointer",
                      bgcolor: active ? "rgba(255, 64, 129, 0.14)" : "action.hover",
                      border: active ? "1.5px solid #ff4081" : "1px solid transparent",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        bgcolor: "rgba(255, 64, 129, 0.1)",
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
                        <Typography noWrap fontWeight={active ? 700 : 600} fontSize="0.95rem">
                          #{idx + 1} · {vid.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                          {vid.subtitle}
                        </Typography>
                      </Box>
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}>
                      <Chip size="small" label={vid.tag} color={active ? "primary" : "default"} />
                      {vid.isCustom && (
                        <IconButton
                          size="small"
                          onClick={(e) => handleRemoveCustomVideo(vid.id, idx, e)}
                          sx={{ "&:hover": { color: "error.main" } }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      )}
                    </Box>
                  </Box>
                );
              })}
          </Stack>
        )}
      </Card>
    </Box>
  );
}
