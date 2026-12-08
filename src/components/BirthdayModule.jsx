import { useState, useRef, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  Card,
  Grid,
  Chip,
  Button,
  IconButton,
  Dialog,
  DialogContent,
  DialogTitle,
  Snackbar,
  Alert,
  Tooltip,
  useTheme,
} from "@mui/material";
import CakeIcon from "@mui/icons-material/Cake";
import CelebrationIcon from "@mui/icons-material/Celebration";
import PlayCircleIcon from "@mui/icons-material/PlayCircle";
import PhotoLibraryIcon from "@mui/icons-material/PhotoLibrary";
import AutoStoriesIcon from "@mui/icons-material/AutoStories";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CloseIcon from "@mui/icons-material/Close";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import FavoriteIcon from "@mui/icons-material/Favorite";
import { motion, AnimatePresence } from "framer-motion";
import { trackEvent } from "../analytics";

const BIRTHDAY_PHOTOS = [
  {
    src: "/birthday/birthday-poem-1.jpg",
    title: "Birthday Poem I — By Prasanth. P (30.11.2026, 4:00 PM)",
    caption: "குட்டிமா... குட்டிமா... என்று பாட்டுரைத்தேன்...",
  },
  {
    src: "/birthday/birthday-poem-2.jpg",
    title: "Birthday Poem II — என் குட்டிமா..!",
    caption: "இந்நாள் போல் சிறந்த நாள் நான் எந்நாளும் உணர்ந்ததில்லை...",
  },
];

const BIRTHDAY_NOTE = {
  date: "30.11.2026",
  title: "Kuttymaaa👀 birthday Parthu enakku gift tharanum Dream la Vanthutiyaa 🫣🫠 (30.11.26)",
  content: `Kuttymaaa👀 birthday Parthu enakku gift tharanum Dream la Vanthutiyaa 🫣🫠(30.11.26)         Today Morning wake Agum pothe oon presences en kannu munnadi rendu perum again pesa start pannitom... Nee thairiyama veetla pesikalam da nan irukanu sollura.. 🫠 kuttymaaa kai pudichu pakkathula ukkantgu pesurom enganu niyabaggam illa 10mins tha apro poittu varan da bye sollitu pora enakku kannu la kalanguthu🫠🥹apeo edpyoo unakku bye kattitu thirumburan wake agita🫣 but unnoda presence sorgam mari iruku kuttymaaa i Love you kuttymaaa🫂❣️`,
};

const CELEBRATION_COLORS = [
  "#ff4081",
  "#ff80ab",
  "#ffd54f",
  "#ff6e40",
  "#ba68c8",
  "#4fc3f7",
  "#69f0ae",
  "#ffffff",
];

const FLOATING_EMOJIS = Array.from({ length: 24 }).map((_, i) => ({
  id: i,
  emoji: ["🎈", "🎂", "🎉", "💖", "✨", "🥳", "🌸", "🎊"][i % 8],
  left: 4 + ((i * 4.1) % 92),
  delay: (i % 6) * 0.25,
  duration: 3.4 + (i % 4) * 0.65,
  size: 26 + (i % 3) * 10,
  sway: (i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 10),
}));

function FullscreenCelebration({ active, origin, celebrationKey, onComplete }) {
  const canvasRef = useRef(null);
  const [showHeadline, setShowHeadline] = useState(false);

  useEffect(() => {
    if (!active) return;

    const showHeadlineTimer = setTimeout(() => setShowHeadline(true), 16);
    const hideHeadlineTimer = setTimeout(() => setShowHeadline(false), 3200);
    const finishTimer = setTimeout(() => {
      onComplete?.();
    }, 6200);

    const canvas = canvasRef.current;
    if (!canvas) {
      return () => {
        clearTimeout(showHeadlineTimer);
        clearTimeout(hideHeadlineTimer);
        clearTimeout(finishTimer);
      };
    }

    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const particles = [];
    const confetti = [];

    const spawnBurst = (cx, cy, count = 68) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 2.5 + Math.random() * 8.5;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          radius: 2 + Math.random() * 3.2,
          color: CELEBRATION_COLORS[Math.floor(Math.random() * CELEBRATION_COLORS.length)],
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          gravity: 0.11,
        });
      }
    };

    const spawnConfettiWave = (count = 95) => {
      const w = window.innerWidth;
      for (let i = 0; i < count; i++) {
        confetti.push({
          x: Math.random() * w,
          y: -20 - Math.random() * 240,
          vx: (Math.random() - 0.5) * 3.2,
          vy: 2.6 + Math.random() * 4.2,
          w: 7 + Math.random() * 7,
          h: 10 + Math.random() * 8,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.22,
          color: CELEBRATION_COLORS[Math.floor(Math.random() * CELEBRATION_COLORS.length)],
          alpha: 1,
        });
      }
    };

    // First firework right at the user's touch point, then staggered sky bursts
    const startX = origin?.x ?? window.innerWidth / 2;
    const startY = origin?.y ?? window.innerHeight / 2;
    spawnBurst(startX, startY, 85);
    spawnConfettiWave(110);

    const burstTimers = [
      setTimeout(() => spawnBurst(window.innerWidth * 0.22, window.innerHeight * 0.28, 70), 320),
      setTimeout(() => spawnBurst(window.innerWidth * 0.78, window.innerHeight * 0.26, 70), 620),
      setTimeout(() => spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.2, 85), 980),
      setTimeout(() => spawnBurst(window.innerWidth * 0.32, window.innerHeight * 0.42, 65), 1450),
      setTimeout(() => spawnBurst(window.innerWidth * 0.68, window.innerHeight * 0.4, 65), 1850),
      setTimeout(() => spawnConfettiWave(60), 1500),
    ];

    let rafId;
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = now - startTime;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.985;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const fadeOutFactor = elapsed > 4600 ? Math.max(0, 1 - (elapsed - 4600) / 1500) : 1;
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.x += c.vx + Math.sin(elapsed * 0.004 + i) * 0.45;
        c.y += c.vy;
        c.rotation += c.vRot;

        if (c.y > h + 40) {
          confetti.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = c.alpha * fadeOutFactor;
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotation);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      if (elapsed < 6100) {
        rafId = requestAnimationFrame(animate);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(showHeadlineTimer);
      clearTimeout(hideHeadlineTimer);
      clearTimeout(finishTimer);
      burstTimers.forEach(clearTimeout);
      window.removeEventListener("resize", resize);
    };
  }, [active, celebrationKey, origin, onComplete]);

  return (
    <AnimatePresence>
      {active && (
        <Box
          key={celebrationKey}
          sx={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            pointerEvents: "none",
            overflow: "hidden",
          }}
        >
          {/* Soft Celebratory Spotlight Glow */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.85, 0.45, 0] }}
            transition={{ duration: 4.5, ease: "easeInOut" }}
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(circle at 50% 42%, rgba(255,64,129,0.28) 0%, rgba(156,39,176,0.16) 45%, rgba(0,0,0,0) 78%)",
            }}
          />

          {/* Fireworks + Confetti Canvas */}
          <canvas
            ref={canvasRef}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              display: "block",
            }}
          />

          {/* Rising Birthday Balloons & Hearts */}
          {FLOATING_EMOJIS.map((item) => (
            <motion.div
              key={`${celebrationKey}-${item.id}`}
              initial={{ y: "106vh", x: 0, opacity: 0, scale: 0.7 }}
              animate={{
                y: "-18vh",
                x: [0, item.sway, -item.sway * 0.6, 0],
                opacity: [0, 1, 1, 0],
                scale: [0.8, 1.15, 1, 0.9],
              }}
              transition={{
                duration: item.duration,
                delay: item.delay,
                ease: "easeOut",
              }}
              style={{
                position: "absolute",
                left: `${item.left}%`,
                bottom: 0,
                fontSize: `${item.size}px`,
                filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.22))",
              }}
            >
              {item.emoji}
            </motion.div>
          ))}

          {/* Fullscreen Center Birthday Greeting Pop-In */}
          <AnimatePresence>
            {showHeadline && (
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  px: 2,
                }}
              >
                <motion.div
                  initial={{ scale: 0.4, opacity: 0, y: 25 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 1.12, opacity: 0, y: -20 }}
                  transition={{ type: "spring", stiffness: 220, damping: 16 }}
                >
                  <Box
                    sx={{
                      px: { xs: 3, sm: 5 },
                      py: { xs: 2.2, sm: 3 },
                      borderRadius: 6,
                      textAlign: "center",
                      background:
                        "linear-gradient(135deg, rgba(255,255,255,0.92) 0%, rgba(255,228,240,0.94) 100%)",
                      border: "2.5px solid rgba(255, 64, 129, 0.55)",
                      boxShadow:
                        "0 25px 70px rgba(216, 27, 96, 0.4), 0 0 40px rgba(255, 213, 79, 0.45)",
                      backdropFilter: "blur(16px)",
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: "'Pacifico', cursive",
                        fontSize: { xs: "1.9rem", sm: "3rem" },
                        color: "#d81b60",
                        textShadow: "0 3px 14px rgba(255,64,129,0.25)",
                      }}
                    >
                      Happy Birthday Kuttymaa! 🎂🎉
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: "'Outfit', sans-serif",
                        fontWeight: 700,
                        color: "#7b1fa2",
                        fontSize: { xs: "0.95rem", sm: "1.15rem" },
                        mt: 0.6,
                      }}
                    >
                      30.11.2026 • Forever Special & Cherished 💖✨
                    </Typography>
                  </Box>
                </motion.div>
              </Box>
            )}
          </AnimatePresence>
        </Box>
      )}
    </AnimatePresence>
  );
}

export default function BirthdayModule({ onBeforePlay }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [hasCelebratedFirstTouch, setHasCelebratedFirstTouch] = useState(false);
  const [celebrationActive, setCelebrationActive] = useState(false);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const [celebrationOrigin, setCelebrationOrigin] = useState(null);
  const videoRef = useRef(null);
  const firstTouchDoneRef = useRef(false);
  const justTriggeredByFirstTouchRef = useRef(false);

  const launchCelebration = useCallback((x, y) => {
    setCelebrationOrigin({
      x: typeof x === "number" ? x : window.innerWidth / 2,
      y: typeof y === "number" ? y : window.innerHeight / 2,
    });
    setCelebrationKey((k) => k + 1);
    setCelebrationActive(true);
  }, []);

  const handleFirstTouch = (e) => {
    if (firstTouchDoneRef.current) return;
    firstTouchDoneRef.current = true;
    justTriggeredByFirstTouchRef.current = true;
    setTimeout(() => {
      justTriggeredByFirstTouchRef.current = false;
    }, 450);
    setHasCelebratedFirstTouch(true);
    const touchPoint = e?.touches?.[0];
    const x = touchPoint?.clientX ?? e?.clientX;
    const y = touchPoint?.clientY ?? e?.clientY;
    launchCelebration(x, y);
  };

  const handleCelebrationComplete = useCallback(() => {
    setCelebrationActive(false);
  }, []);

  const handleCopyNote = () => {
    navigator.clipboard.writeText(BIRTHDAY_NOTE.content);
    setToastMessage("Birthday note copied to clipboard! 📋");
  };

  return (
    <Box
      onPointerDownCapture={handleFirstTouch}
      onTouchStartCapture={handleFirstTouch}
      sx={{ width: "100%", maxWidth: 1100, mx: "auto", px: { xs: 1.5, sm: 3 }, py: 2 }}
    >
      {/* Fullscreen First-Touch Celebration Overlay */}
      <FullscreenCelebration
        active={celebrationActive}
        origin={celebrationOrigin}
        celebrationKey={celebrationKey}
        onComplete={handleCelebrationComplete}
      />

      {/* Header Banner */}
      <Card
        sx={{
          p: { xs: 3, md: 4.5 },
          mb: 4,
          borderRadius: 6,
          background: isDark
            ? "linear-gradient(135deg, rgba(36,18,44,0.95) 0%, rgba(48,20,46,0.93) 100%)"
            : "linear-gradient(135deg, rgba(255,255,255,0.94) 0%, rgba(255,235,244,0.92) 100%)",
          backdropFilter: "blur(20px)",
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
            gap: 1,
            px: 2.5,
            py: 0.8,
            borderRadius: 50,
            bgcolor: "rgba(255, 64, 129, 0.12)",
            color: "#d81b60",
            mb: 2,
            fontWeight: 700,
            fontSize: "0.9rem",
            letterSpacing: 0.8,
            textTransform: "uppercase",
          }}
        >
          <CakeIcon sx={{ fontSize: 20 }} /> 30.11.2026 — Special Birthday Collection
        </Box>

        <Typography
          variant="h3"
          sx={{
            fontFamily: "'Pacifico', cursive",
            color: "#d81b60",
            mb: 1.5,
            fontSize: { xs: "2rem", md: "2.8rem" },
            textShadow: "0 2px 12px rgba(255,64,129,0.2)",
          }}
        >
          Happy Birthday Kuttymaa 🎂🫂❣️
        </Typography>

        <Typography
          variant="body1"
          sx={{
            fontFamily: "'Outfit', sans-serif",
            color: "#4b5563",
            maxWidth: 740,
            mx: "auto",
            lineHeight: 1.7,
            fontSize: { xs: "0.98rem", md: "1.06rem" },
            mb: 2.5,
          }}
        >
          Your birthday celebration video, two handwritten Tamil love poems from November 30,
          and the birthday morning dream note saved together in one special place.
        </Typography>

        <Button
          variant="contained"
          startIcon={<CelebrationIcon />}
          onClick={(e) => {
            if (justTriggeredByFirstTouchRef.current) {
              justTriggeredByFirstTouchRef.current = false;
              return;
            }
            firstTouchDoneRef.current = true;
            setHasCelebratedFirstTouch(true);
            launchCelebration(e.clientX, e.clientY);
          }}
          sx={{
            borderRadius: 50,
            px: 3,
            py: 1,
            fontFamily: "'Outfit', sans-serif",
            fontWeight: 700,
            textTransform: "none",
            background: "linear-gradient(45deg, #ff4081, #ab47bc)",
            boxShadow: "0 8px 22px rgba(255, 64, 129, 0.35)",
            animation: !hasCelebratedFirstTouch ? "pulseCelebrate 1.8s infinite" : "none",
            "@keyframes pulseCelebrate": {
              "0%, 100%": { transform: "scale(1)" },
              "50%": { transform: "scale(1.05)" },
            },
            "&:hover": { background: "linear-gradient(45deg, #d81b60, #8e24aa)" },
          }}
        >
          {hasCelebratedFirstTouch
            ? "Celebrate Again 🎉"
            : "Touch Anywhere to Celebrate ✨🎂"}
        </Button>
      </Card>

      {/* Birthday Video Section */}
      <Card
        sx={{
          p: { xs: 2.5, sm: 4 },
          mb: 4,
          borderRadius: 5,
          background: isDark ? "rgba(32,18,40,0.92)" : "rgba(255,255,255,0.93)",
          backdropFilter: "blur(16px)",
          border: "2px solid rgba(255, 64, 129, 0.22)",
          boxShadow: "0 14px 36px rgba(0,0,0,0.08)",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1, mb: 2.5 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <PlayCircleIcon sx={{ color: "#d81b60", fontSize: 28 }} />
            <Typography variant="h5" fontWeight={700} color="primary.main">
              Kuttymaa Birthday Video 🎬
            </Typography>
          </Box>
          <Chip
            label="30.11.2026"
            size="small"
            sx={{ bgcolor: "#d81b60", color: "#fff", fontWeight: 700 }}
          />
        </Box>

        <Box
          sx={{
            borderRadius: 4,
            overflow: "hidden",
            bgcolor: "#111",
            boxShadow: "0 12px 30px rgba(0,0,0,0.22)",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <video
            ref={videoRef}
            src="/Kuttymaa birthday Video.mp4"
            controls
            playsInline
            preload="metadata"
            onPlay={() => {
              onBeforePlay?.();
              trackEvent("video_play", { title: "Kuttymaa Birthday Video" });
            }}
            style={{
              width: "100%",
              maxHeight: "560px",
              display: "block",
              objectFit: "contain",
            }}
          />
        </Box>
      </Card>

      {/* Handwritten Birthday Poems (2 Photos) */}
      <Card
        sx={{
          p: { xs: 2.5, sm: 4 },
          mb: 4,
          borderRadius: 5,
          background: isDark ? "rgba(32,18,40,0.92)" : "rgba(255,255,255,0.93)",
          backdropFilter: "blur(16px)",
          border: "2px solid rgba(255, 64, 129, 0.22)",
          boxShadow: "0 14px 36px rgba(0,0,0,0.08)",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
          <PhotoLibraryIcon sx={{ color: "#d81b60", fontSize: 26 }} />
          <Typography variant="h5" fontWeight={700} color="primary.main">
            Handwritten Birthday Poems ✍️💌
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {BIRTHDAY_PHOTOS.map((photo, idx) => (
            <Grid size={{ xs: 12, md: 6 }} key={idx}>
              <Card
                onClick={() => setSelectedPhoto(photo)}
                sx={{
                  borderRadius: 4,
                  overflow: "hidden",
                  cursor: "pointer",
                  border: "1.5px solid rgba(255, 64, 129, 0.2)",
                  bgcolor: "#fff9fb",
                  transition: "all 0.25s ease",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: "0 16px 35px rgba(255, 64, 129, 0.2)",
                  },
                }}
              >
                <Box sx={{ position: "relative", bgcolor: "#f8f4f6" }}>
                  <img
                    src={photo.src}
                    alt={photo.title}
                    style={{
                      width: "100%",
                      height: "420px",
                      objectFit: "contain",
                      display: "block",
                    }}
                  />
                  <Tooltip title="View Full Size">
                    <IconButton
                      size="small"
                      sx={{
                        position: "absolute",
                        top: 10,
                        right: 10,
                        bgcolor: "rgba(255,255,255,0.9)",
                        color: "#d81b60",
                        "&:hover": { bgcolor: "#fff" },
                      }}
                    >
                      <ZoomInIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
                <Box sx={{ p: 2 }}>
                  <Typography
                    variant="subtitle1"
                    sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, color: "#ad1457" }}
                  >
                    {photo.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#6b7280", mt: 0.4 }}>
                    {photo.caption}
                  </Typography>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Card>

      {/* Birthday Dream Note Card */}
      <Card
        sx={{
          p: { xs: 2.5, sm: 4 },
          borderRadius: 5,
          background: isDark
            ? "linear-gradient(135deg, rgba(36,18,48,0.96) 0%, rgba(48,20,46,0.95) 100%)"
            : "linear-gradient(135deg, rgba(250, 245, 255, 0.96) 0%, rgba(255, 242, 248, 0.95) 100%)",
          backdropFilter: "blur(16px)",
          border: "2px solid rgba(156, 39, 176, 0.25)",
          boxShadow: "0 14px 36px rgba(0,0,0,0.08)",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1.5,
            mb: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
            <Chip
              label={BIRTHDAY_NOTE.date}
              size="small"
              sx={{ bgcolor: "#d81b60", color: "#fff", fontWeight: 700 }}
            />
            <Chip
              icon={<AutoStoriesIcon sx={{ fontSize: 16 }} />}
              label="Birthday Morning Dream 🌙"
              size="small"
              variant="outlined"
              sx={{ borderColor: "#9c27b0", color: isDark ? "#e1bee7" : "#7b1fa2", fontWeight: 700 }}
            />
          </Box>

          <Button
            size="small"
            startIcon={<ContentCopyIcon />}
            onClick={handleCopyNote}
            sx={{ color: isDark ? "#ff80ab" : "#d81b60", fontWeight: 700, textTransform: "none" }}
          >
            Copy Note
          </Button>
        </Box>

        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            color: isDark ? "#ff80ab" : "#ad1457",
            mb: 2,
            fontSize: { xs: "1.18rem", sm: "1.35rem" },
          }}
        >
          {BIRTHDAY_NOTE.title}
        </Typography>

        <Box
          sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: 4,
            bgcolor: isDark ? "rgba(18, 10, 24, 0.72)" : "rgba(255,255,255,0.85)",
            border: "1px solid rgba(255, 64, 129, 0.15)",
            fontSize: { xs: "0.98rem", sm: "1.06rem" },
            lineHeight: 1.9,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
          }}
        >
          {BIRTHDAY_NOTE.content}
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 2, color: isDark ? "#f48fb1" : "#c2185b" }}>
          <FavoriteIcon fontSize="small" />
          <Typography variant="caption" sx={{ fontWeight: 700, fontStyle: "italic" }}>
            Feeling: Heavenly Presence &amp; Birthday Gift
          </Typography>
        </Box>
      </Card>

      {/* Full-size Photo Viewer Dialog */}
      <Dialog
        open={Boolean(selectedPhoto)}
        onClose={() => setSelectedPhoto(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 5,
            background: "rgba(255,255,255,0.98)",
          },
        }}
      >
        {selectedPhoto && (
          <>
            <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Typography variant="h6" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, color: "#ad1457" }}>
                {selectedPhoto.title}
              </Typography>
              <IconButton onClick={() => setSelectedPhoto(null)}>
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <DialogContent dividers sx={{ textAlign: "center", bgcolor: "#faf5f7" }}>
              <img
                src={selectedPhoto.src}
                alt={selectedPhoto.title}
                style={{
                  width: "100%",
                  maxHeight: "78vh",
                  objectFit: "contain",
                  display: "block",
                  margin: "0 auto",
                  borderRadius: 12,
                }}
              />
            </DialogContent>
          </>
        )}
      </Dialog>

      {/* Copy Toast */}
      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3000}
        onClose={() => setToastMessage("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setToastMessage("")}
          severity="success"
          sx={{
            width: "100%",
            borderRadius: 4,
            bgcolor: "#d81b60",
            color: "#fff",
            fontWeight: 700,
            "& .MuiAlert-icon": { color: "#fff" },
          }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
