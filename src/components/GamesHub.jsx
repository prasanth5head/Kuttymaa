import { useState, useEffect, useRef, useCallback } from "react";
import {
  Box,
  Card,
  Typography,
  Grid,
  Button,
  IconButton,
  Chip,
  Stack,
  Switch,
  FormControlLabel,
  Tooltip,
  MenuItem,
  TextField,
  useTheme,
} from "@mui/material";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import ExtensionIcon from "@mui/icons-material/Extension";
import GridViewIcon from "@mui/icons-material/GridView";
import AppsIcon from "@mui/icons-material/Apps";
import FavoriteIcon from "@mui/icons-material/Favorite";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import VolumeOffIcon from "@mui/icons-material/VolumeOff";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import ShuffleIcon from "@mui/icons-material/Shuffle";
import VisibilityIcon from "@mui/icons-material/Visibility";
import TimerIcon from "@mui/icons-material/Timer";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { motion, AnimatePresence } from "framer-motion";
import { trackEvent } from "../analytics";
import {
  PUZZLE_SIZE,
  EMPTY_TILE,
  isSolvedBoard,
  createSolvable4x4Board,
} from "../utils/puzzleUtils";

function formatClock(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function playGameTone(enabled, type = "move") {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes =
      type === "win"
        ? [523.25, 659.25, 783.99, 1046.5]
        : type === "match"
        ? [587.33, 880]
        : [440];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === "win" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
      gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.08);
      osc.stop(ctx.currentTime + idx * 0.08 + 0.16);
    });
  } catch {
    // Web Audio unavailable
  }
}

/* -------------------------------------------------------------------------- */
/* GAME 1: 4x4 PICTURE SLIDING PUZZLE                                         */
/* -------------------------------------------------------------------------- */
function PictureSlidingPuzzle({ images, soundEnabled, onBestUpdate }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [selectedImage, setSelectedImage] = useState(
    () => images[Math.floor(Math.random() * images.length)] || ""
  );
  const [board, setBoard] = useState(() => createSolvable4x4Board());
  const [initialBoard, setInitialBoard] = useState(() => [...board]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [isWon, setIsWon] = useState(false);
  const [showNumbers, setShowNumbers] = useState(true);
  const [showReference, setShowReference] = useState(false);

  useEffect(() => {
    if (!hasStarted || isWon) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [hasStarted, isWon]);

  const startNewPuzzle = useCallback(
    (nextImage) => {
      const img =
        typeof nextImage === "string"
          ? nextImage
          : images[Math.floor(Math.random() * images.length)] || selectedImage;
      const fresh = createSolvable4x4Board();
      setSelectedImage(img);
      setBoard(fresh);
      setInitialBoard([...fresh]);
      setMoves(0);
      setSeconds(0);
      setHasStarted(false);
      setIsWon(false);
      trackEvent("game_restart", { game: "picture_sliding_puzzle" });
    },
    [images, selectedImage]
  );

  const restartSamePuzzle = () => {
    setBoard([...initialBoard]);
    setMoves(0);
    setSeconds(0);
    setHasStarted(false);
    setIsWon(false);
    trackEvent("game_restart", { game: "picture_sliding_puzzle", mode: "same_board" });
  };

  const canMoveTile = (idx, emptyIdx) => {
    const r1 = Math.floor(idx / PUZZLE_SIZE);
    const c1 = idx % PUZZLE_SIZE;
    const r2 = Math.floor(emptyIdx / PUZZLE_SIZE);
    const c2 = emptyIdx % PUZZLE_SIZE;
    return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
  };

  const moveTile = useCallback(
    (idx) => {
      if (isWon) return;
      const emptyIdx = board.indexOf(EMPTY_TILE);
      if (!canMoveTile(idx, emptyIdx)) return;

      const next = [...board];
      [next[idx], next[emptyIdx]] = [next[emptyIdx], next[idx]];
      const nextMoves = moves + 1;

      setBoard(next);
      setMoves(nextMoves);
      if (!hasStarted) setHasStarted(true);

      if (isSolvedBoard(next)) {
        setIsWon(true);
        playGameTone(soundEnabled, "win");
        trackEvent("puzzle_complete", { moves: nextMoves, seconds });
        onBestUpdate?.("puzzle", nextMoves, seconds);
      } else {
        playGameTone(soundEnabled, "move");
      }
    },
    [board, hasStarted, isWon, moves, onBestUpdate, seconds, soundEnabled]
  );

  // Keyboard arrow navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      if (isWon) return;
      const emptyIdx = board.indexOf(EMPTY_TILE);
      const r = Math.floor(emptyIdx / PUZZLE_SIZE);
      const c = emptyIdx % PUZZLE_SIZE;
      let target = -1;
      if (e.key === "ArrowUp" && r < PUZZLE_SIZE - 1) target = (r + 1) * PUZZLE_SIZE + c;
      if (e.key === "ArrowDown" && r > 0) target = (r - 1) * PUZZLE_SIZE + c;
      if (e.key === "ArrowLeft" && c < PUZZLE_SIZE - 1) target = r * PUZZLE_SIZE + (c + 1);
      if (e.key === "ArrowRight" && c > 0) target = r * PUZZLE_SIZE + (c - 1);
      if (target !== -1) {
        e.preventDefault();
        moveTile(target);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [board, isWon, moveTile]);

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1.5, mb: 2.5 }}>
        <Box>
          <Typography variant="h5" fontWeight={700} color="primary.main">
            🧩 Picture Sliding Puzzle (4×4)
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Slide adjacent tiles into the empty slot to reconstruct the photo. Guaranteed solvable every time!
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          <Chip icon={<TimerIcon />} label={formatClock(seconds)} color="secondary" variant="outlined" />
          <Chip label={`Moves: ${moves}`} color="primary" />
        </Stack>
      </Box>

      {/* Controls Bar */}
      <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center", mb: 3 }}>
        <TextField
          select
          size="small"
          label="Puzzle Image"
          value={selectedImage}
          onChange={(e) => startNewPuzzle(e.target.value)}
          sx={{ minWidth: 210 }}
        >
          {images.map((img, i) => (
            <MenuItem key={img} value={img}>
              Memory Photo #{i + 1}
            </MenuItem>
          ))}
        </TextField>

        <Button
          variant="contained"
          startIcon={<ShuffleIcon />}
          onClick={() => startNewPuzzle()}
          sx={{ borderRadius: 20, textTransform: "none", fontWeight: 700 }}
        >
          New Random Puzzle
        </Button>

        <Button
          variant="outlined"
          startIcon={<RestartAltIcon />}
          onClick={restartSamePuzzle}
          sx={{ borderRadius: 20, textTransform: "none", fontWeight: 700 }}
        >
          Restart
        </Button>

        <Button
          variant="outlined"
          startIcon={<VisibilityIcon />}
          onClick={() => setShowReference((v) => !v)}
          sx={{ borderRadius: 20, textTransform: "none", fontWeight: 700 }}
        >
          {showReference ? "Hide Preview" : "Preview"}
        </Button>

        <FormControlLabel
          control={<Switch checked={showNumbers} onChange={(e) => setShowNumbers(e.target.checked)} size="small" />}
          label="Tile #s"
        />
      </Box>

      <Grid container spacing={3} alignItems="center" justifyContent="center">
        <Grid size={{ xs: 12, md: showReference || isWon ? 7 : 12 }}>
          <Box
            sx={{
              width: "100%",
              maxWidth: 420,
              aspectRatio: "1 / 1",
              mx: "auto",
              p: 1,
              borderRadius: 4,
              bgcolor: isDark ? "rgba(255,255,255,0.06)" : "rgba(255,64,129,0.08)",
              border: "2px solid",
              borderColor: isWon ? "success.main" : "primary.main",
              display: "grid",
              gridTemplateColumns: `repeat(${PUZZLE_SIZE}, 1fr)`,
              gridTemplateRows: `repeat(${PUZZLE_SIZE}, 1fr)`,
              gap: 0.75,
              boxShadow: "0 16px 36px rgba(0,0,0,0.16)",
              position: "relative",
            }}
          >
            {board.map((tileValue, idx) => {
              if (tileValue === EMPTY_TILE && !isWon) {
                return (
                  <Box
                    key="empty"
                    sx={{
                      borderRadius: 2,
                      bgcolor: isDark ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.45)",
                      border: "1px dashed",
                      borderColor: "divider",
                    }}
                  />
                );
              }

              const origRow = Math.floor(tileValue / PUZZLE_SIZE);
              const origCol = tileValue % PUZZLE_SIZE;
              const emptyIdx = board.indexOf(EMPTY_TILE);
              const movable = !isWon && canMoveTile(idx, emptyIdx);

              return (
                <Box
                  key={tileValue}
                  onClick={() => moveTile(idx)}
                  role="button"
                  aria-label={`Puzzle tile ${tileValue + 1}`}
                  sx={{
                    position: "relative",
                    borderRadius: 2,
                    cursor: movable ? "pointer" : "default",
                    backgroundImage: `url("${selectedImage}")`,
                    backgroundSize: `${PUZZLE_SIZE * 100}% ${PUZZLE_SIZE * 100}%`,
                    backgroundPosition: `${(origCol * 100) / (PUZZLE_SIZE - 1)}% ${(origRow * 100) / (PUZZLE_SIZE - 1)}%`,
                    boxShadow: movable
                      ? "0 0 0 2px rgba(255,64,129,0.75)"
                      : "0 2px 6px rgba(0,0,0,0.2)",
                    transition: "transform 0.15s ease, box-shadow 0.15s ease",
                    "&:hover": movable ? { transform: "scale(0.97)" } : undefined,
                  }}
                >
                  {showNumbers && !isWon && (
                    <Box
                      sx={{
                        position: "absolute",
                        top: 4,
                        left: 4,
                        px: 0.7,
                        py: 0.1,
                        borderRadius: 1,
                        bgcolor: "rgba(0,0,0,0.62)",
                        color: "#fff",
                        fontSize: "0.7rem",
                        fontWeight: 700,
                      }}
                    >
                      {tileValue + 1}
                    </Box>
                  )}
                </Box>
              );
            })}
          </Box>
        </Grid>

        {(showReference || isWon) && (
          <Grid size={{ xs: 12, md: 5 }}>
            <Card
              variant="outlined"
              sx={{
                p: 2.5,
                borderRadius: 4,
                textAlign: "center",
                borderColor: isWon ? "success.main" : "divider",
              }}
            >
              <Typography variant="subtitle1" fontWeight={700} gutterBottom color={isWon ? "success.main" : "text.primary"}>
                {isWon ? "🎉 Puzzle Completed!" : "Original Reference Image"}
              </Typography>
              <Box
                component="img"
                src={selectedImage}
                alt="Completed puzzle reference"
                sx={{
                  width: "100%",
                  maxWidth: 280,
                  height: 240,
                  objectFit: "cover",
                  borderRadius: 3,
                  mb: 1.5,
                }}
              />
              {isWon && (
                <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                  <Typography variant="body1" fontWeight={700} color="success.main" sx={{ mb: 1.5 }}>
                    Solved in {moves} moves and {formatClock(seconds)}! ✨
                  </Typography>
                  <Button variant="contained" onClick={() => startNewPuzzle()} sx={{ borderRadius: 20 }}>
                    Play Next Picture
                  </Button>
                </motion.div>
              )}
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}

/* -------------------------------------------------------------------------- */
/* GAME 2: PHOTO MEMORY MATCHING GAME                                         */
/* -------------------------------------------------------------------------- */
const MEMORY_DIFFICULTIES = {
  easy: { label: "Easy (6 Pairs)", pairs: 6, cols: { xs: 3, sm: 4 } },
  medium: { label: "Medium (8 Pairs)", pairs: 8, cols: { xs: 4, sm: 4 } },
  hard: { label: "Hard (12 Pairs)", pairs: 12, cols: { xs: 4, sm: 6 } },
};

function buildMemoryDeck(images, difficultyKey) {
  const pairsCount = MEMORY_DIFFICULTIES[difficultyKey]?.pairs || 6;
  const pool = [...images].sort(() => Math.random() - 0.5).slice(0, Math.min(pairsCount, images.length));
  return [...pool, ...pool]
    .sort(() => Math.random() - 0.5)
    .map((img, idx) => ({ uid: `${idx}-${img}`, img }));
}

function MemoryMatchGame({ images, soundEnabled, onBestUpdate }) {
  const [difficulty, setDifficulty] = useState("easy");
  const [cards, setCards] = useState(() => buildMemoryDeck(images, "easy"));
  const [flippedIndices, setFlippedIndices] = useState([]);
  const [matchedIndices, setMatchedIndices] = useState([]);
  const [attempts, setAttempts] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const lockRef = useRef(false);

  useEffect(() => {
    if (!hasStarted || gameWon) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [hasStarted, gameWon]);

  const restartGame = (nextDiff = difficulty) => {
    setDifficulty(nextDiff);
    setCards(buildMemoryDeck(images, nextDiff));
    setFlippedIndices([]);
    setMatchedIndices([]);
    setAttempts(0);
    setSeconds(0);
    setHasStarted(false);
    setGameWon(false);
    lockRef.current = false;
    trackEvent("game_restart", { game: "memory_match", difficulty: nextDiff });
  };

  const handleCardClick = (index) => {
    if (lockRef.current || gameWon) return;
    if (flippedIndices.includes(index) || matchedIndices.includes(index)) return;

    if (!hasStarted) setHasStarted(true);
    playGameTone(soundEnabled, "move");

    const nextFlipped = [...flippedIndices, index];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      const [firstIdx, secondIdx] = nextFlipped;

      if (cards[firstIdx].img === cards[secondIdx].img) {
        const nextMatched = [...matchedIndices, firstIdx, secondIdx];
        setMatchedIndices(nextMatched);
        setFlippedIndices([]);

        if (nextMatched.length === cards.length) {
          setGameWon(true);
          playGameTone(soundEnabled, "win");
          trackEvent("memory_complete", {
            difficulty,
            attempts: nextAttempts,
            seconds,
          });
          onBestUpdate?.(`memory_${difficulty}`, nextAttempts, seconds);
        } else {
          playGameTone(soundEnabled, "match");
        }
      } else {
        lockRef.current = true;
        setTimeout(() => {
          setFlippedIndices([]);
          lockRef.current = false;
        }, 780);
      }
    }
  };

  const cfg = MEMORY_DIFFICULTIES[difficulty];

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1.5, mb: 2.5 }}>
        <Box>
          <Typography variant="h5" fontWeight={700} color="primary.main">
            🃏 Photo Memory Match
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Flip cards with smooth animations and match every photo pair in as few attempts as possible!
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          <Chip icon={<TimerIcon />} label={formatClock(seconds)} color="secondary" variant="outlined" />
          <Chip label={`Attempts: ${attempts}`} color="primary" />
          <Chip label={`Pairs: ${matchedIndices.length / 2}/${cards.length / 2}`} variant="outlined" />
        </Stack>
      </Box>

      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 3, alignItems: "center" }}>
        {Object.entries(MEMORY_DIFFICULTIES).map(([key, info]) => (
          <Chip
            key={key}
            label={info.label}
            clickable
            color={difficulty === key ? "primary" : "default"}
            variant={difficulty === key ? "filled" : "outlined"}
            onClick={() => restartGame(key)}
            sx={{ fontWeight: 700 }}
          />
        ))}
        <Button
          variant="outlined"
          startIcon={<RestartAltIcon />}
          onClick={() => restartGame(difficulty)}
          sx={{ ml: "auto", borderRadius: 20, textTransform: "none", fontWeight: 700 }}
        >
          Shuffle &amp; Restart
        </Button>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: `repeat(${cfg.cols.xs}, 1fr)`,
            sm: `repeat(${cfg.cols.sm}, 1fr)`,
          },
          gap: 1.5,
          maxWidth: difficulty === "hard" ? 640 : 480,
          mx: "auto",
        }}
      >
        {cards.map((card, index) => {
          const isFlipped = flippedIndices.includes(index) || matchedIndices.includes(index);
          const isMatched = matchedIndices.includes(index);
          return (
            <Box
              key={card.uid}
              onClick={() => handleCardClick(index)}
              sx={{
                cursor: isFlipped ? "default" : "pointer",
                width: "100%",
                pt: "100%",
                position: "relative",
                perspective: 900,
              }}
            >
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  transition: "transform 0.52s cubic-bezier(0.22, 1, 0.36, 1)",
                  transformStyle: "preserve-3d",
                  transform: isFlipped ? "rotateY(180deg)" : "none",
                  borderRadius: 3,
                }}
              >
                {/* Card Back */}
                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    backfaceVisibility: "hidden",
                    background: "linear-gradient(135deg, #ff4081, #9c27b0)",
                    borderRadius: 3,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    boxShadow: "0 6px 16px rgba(255,64,129,0.28)",
                  }}
                >
                  <FavoriteIcon sx={{ fontSize: 28 }} />
                </Box>
                {/* Card Front */}
                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                    borderRadius: 3,
                    overflow: "hidden",
                    border: isMatched ? "3px solid #2e7d32" : "2px solid #ff80ab",
                    boxShadow: "0 6px 16px rgba(0,0,0,0.18)",
                  }}
                >
                  <Box
                    component="img"
                    src={card.img}
                    alt="Memory pair"
                    sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                </Box>
              </Box>
            </Box>
          );
        })}
      </Box>

      <AnimatePresence>
        {gameWon && (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <Card
              variant="outlined"
              sx={{
                mt: 3,
                p: 3,
                borderRadius: 4,
                textAlign: "center",
                borderColor: "success.main",
                bgcolor: "rgba(46, 125, 50, 0.08)",
              }}
            >
              <EmojiEventsIcon sx={{ fontSize: 46, color: "#ffd54f", mb: 1 }} />
              <Typography variant="h5" fontWeight={700} color="success.main" gutterBottom>
                All Pairs Matched! 🎉
              </Typography>
              <Typography variant="body1" sx={{ mb: 2 }}>
                Completed <strong>{cfg.label}</strong> in <strong>{attempts}</strong> attempts and{" "}
                <strong>{formatClock(seconds)}</strong>.
              </Typography>
              <Button variant="contained" onClick={() => restartGame(difficulty)} sx={{ borderRadius: 20 }}>
                Play Again
              </Button>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
}

/* -------------------------------------------------------------------------- */
/* GAME 3: LOVE TIC-TAC-TOE (2-PLAYER & AI)                                   */
/* -------------------------------------------------------------------------- */
const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkTttWinner(squares) {
  for (const [a, b, c] of WIN_LINES) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: [a, b, c] };
    }
  }
  if (squares.every(Boolean)) return { winner: "draw", line: [] };
  return null;
}

function chooseBestAiMove(squares) {
  const empty = squares.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);
  // 1. Win if possible
  for (const idx of empty) {
    const copy = [...squares];
    copy[idx] = "O";
    if (checkTttWinner(copy)?.winner === "O") return idx;
  }
  // 2. Block player X
  for (const idx of empty) {
    const copy = [...squares];
    copy[idx] = "X";
    if (checkTttWinner(copy)?.winner === "X") return idx;
  }
  // 3. Take center, corners, or random
  if (squares[4] === null) return 4;
  const corners = [0, 2, 6, 8].filter((i) => squares[i] === null);
  if (corners.length > 0) return corners[Math.floor(Math.random() * corners.length)];
  return empty[Math.floor(Math.random() * empty.length)];
}

function TicTacToeGame({ soundEnabled }) {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [mode, setMode] = useState("ai"); // "ai" | "pvp"
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });
  const result = checkTttWinner(board);

  const resetRound = () => {
    setBoard(Array(9).fill(null));
    setXIsNext(true);
    trackEvent("game_restart", { game: "tic_tac_toe", mode });
  };

  const applyMove = useCallback(
    (index, player, currentBoard) => {
      if (currentBoard[index] || checkTttWinner(currentBoard)) return null;
      const next = [...currentBoard];
      next[index] = player;
      const nextResult = checkTttWinner(next);

      setBoard(next);
      setXIsNext(player !== "X");

      if (nextResult) {
        playGameTone(soundEnabled, nextResult.winner === "draw" ? "move" : "win");
        setScores((prev) => ({
          X: prev.X + (nextResult.winner === "X" ? 1 : 0),
          O: prev.O + (nextResult.winner === "O" ? 1 : 0),
          draws: prev.draws + (nextResult.winner === "draw" ? 1 : 0),
        }));
      } else {
        playGameTone(soundEnabled, "move");
      }
      return next;
    },
    [soundEnabled]
  );

  // Computer opponent turn
  useEffect(() => {
    if (mode !== "ai" || xIsNext || result) return;
    const timer = setTimeout(() => {
      const move = chooseBestAiMove(board);
      if (move !== undefined && move >= 0) {
        applyMove(move, "O", board);
      }
    }, 420);
    return () => clearTimeout(timer);
  }, [mode, xIsNext, result, board, applyMove]);

  const handleCellClick = (index) => {
    if (result || board[index]) return;
    if (mode === "ai" && !xIsNext) return;
    applyMove(index, xIsNext ? "X" : "O", board);
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1.5, mb: 2.5 }}>
        <Box>
          <Typography variant="h5" fontWeight={700} color="primary.main">
            ⭕ Love Tic-Tac-Toe (X ❤️ vs O 💫)
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Challenge the smart AI or play 2-player together!
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Chip
            label="vs Computer AI"
            clickable
            color={mode === "ai" ? "primary" : "default"}
            variant={mode === "ai" ? "filled" : "outlined"}
            onClick={() => {
              setMode("ai");
              setBoard(Array(9).fill(null));
              setXIsNext(true);
            }}
          />
          <Chip
            label="2 Players Local"
            clickable
            color={mode === "pvp" ? "primary" : "default"}
            variant={mode === "pvp" ? "filled" : "outlined"}
            onClick={() => {
              setMode("pvp");
              setBoard(Array(9).fill(null));
              setXIsNext(true);
            }}
          />
        </Stack>
      </Box>

      {/* Scoreboard */}
      <Grid container spacing={2} sx={{ maxWidth: 460, mx: "auto", mb: 3 }}>
        <Grid size={{ xs: 4 }}>
          <Card variant="outlined" sx={{ p: 1.5, textAlign: "center", borderRadius: 3 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={700}>
              PLAYER X ❤️
            </Typography>
            <Typography variant="h5" fontWeight={700} color="primary.main">
              {scores.X}
            </Typography>
          </Card>
        </Grid>
        <Grid size={{ xs: 4 }}>
          <Card variant="outlined" sx={{ p: 1.5, textAlign: "center", borderRadius: 3 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={700}>
              DRAWS
            </Typography>
            <Typography variant="h5" fontWeight={700}>
              {scores.draws}
            </Typography>
          </Card>
        </Grid>
        <Grid size={{ xs: 4 }}>
          <Card variant="outlined" sx={{ p: 1.5, textAlign: "center", borderRadius: 3 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={700}>
              {mode === "ai" ? "AI O 💫" : "PLAYER O 💫"}
            </Typography>
            <Typography variant="h5" fontWeight={700} color="secondary.main">
              {scores.O}
            </Typography>
          </Card>
        </Grid>
      </Grid>

      <Typography align="center" variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>
        {result
          ? result.winner === "draw"
            ? "It's a Draw! 🤝"
            : `${result.winner === "X" ? "Player X ❤️" : mode === "ai" ? "AI 💫" : "Player O 💫"} Wins! 🎉`
          : `Turn: ${xIsNext ? "Player X ❤️" : mode === "ai" ? "AI thinking..." : "Player O 💫"}`}
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 1.5,
          maxWidth: 320,
          mx: "auto",
          mb: 3,
        }}
      >
        {board.map((cell, i) => {
          const isWinCell = result?.line?.includes(i);
          return (
            <Button
              key={i}
              variant={isWinCell ? "contained" : "outlined"}
              color={isWinCell ? "success" : cell === "X" ? "primary" : "secondary"}
              onClick={() => handleCellClick(i)}
              sx={{
                aspectRatio: "1 / 1",
                fontSize: "2rem",
                fontWeight: 800,
                borderRadius: 3.5,
                borderWidth: 2,
              }}
            >
              {cell === "X" ? "❤️" : cell === "O" ? "💫" : ""}
            </Button>
          );
        })}
      </Box>

      <Box sx={{ display: "flex", justifyContent: "center", gap: 1.5 }}>
        <Button variant="contained" startIcon={<RestartAltIcon />} onClick={resetRound} sx={{ borderRadius: 20 }}>
          Next Round
        </Button>
        <Button
          variant="outlined"
          onClick={() => {
            setScores({ X: 0, O: 0, draws: 0 });
            resetRound();
          }}
          sx={{ borderRadius: 20 }}
        >
          Reset Scoreboard
        </Button>
      </Box>
    </Box>
  );
}

/* -------------------------------------------------------------------------- */
/* MAIN GAMING HUB COMPONENT                                                  */
/* -------------------------------------------------------------------------- */
const BEST_SCORES_KEY = "kuttymaa_game_bests";

export default function GamesHub({
  images,
  legacyCatchHearts,
  legacyQuizChallenge,
  legacyRandomPhotos,
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [activeGame, setActiveGame] = useState("dashboard");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [bestScores, setBestScores] = useState(() => {
    try {
      const saved = localStorage.getItem(BEST_SCORES_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const handleBestUpdate = useCallback((gameKey, moves, seconds) => {
    setBestScores((prev) => {
      const existing = prev[gameKey];
      const isBetter =
        !existing || moves < existing.moves || (moves === existing.moves && seconds < existing.seconds);
      if (!isBetter) return prev;
      const next = { ...prev, [gameKey]: { moves, seconds } };
      try {
        localStorage.setItem(BEST_SCORES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const launchGame = (gameId) => {
    setActiveGame(gameId);
    trackEvent("game_launch", { game: gameId });
  };

  const gameCards = [
    {
      id: "puzzle",
      title: "Picture Sliding Puzzle (4×4)",
      badge: "Upgraded 4×4",
      desc: "Slide 15 photo tiles into order to restore random gallery memories. Always 100% solvable.",
      icon: <ExtensionIcon sx={{ fontSize: 36, color: "#ff4081" }} />,
      thumb: images[0],
      best: bestScores.puzzle ? `Best: ${bestScores.puzzle.moves} moves (${formatClock(bestScores.puzzle.seconds)})` : "No record yet",
    },
    {
      id: "memory",
      title: "Photo Memory Match",
      badge: "3 Difficulties",
      desc: "Flip cards and match photo pairs across Easy, Medium, and Hard modes with timer & best scores.",
      icon: <GridViewIcon sx={{ fontSize: 36, color: "#9c27b0" }} />,
      thumb: images[1] || images[0],
      best: bestScores.memory_easy ? `Easy Best: ${bestScores.memory_easy.moves} attempts` : "No record yet",
    },
    {
      id: "tictactoe",
      title: "Love Tic-Tac-Toe",
      badge: "2P & Smart AI",
      desc: "Play ❤️ vs 💫 against the smart computer opponent or pass-and-play with 2 players.",
      icon: <AppsIcon sx={{ fontSize: 36, color: "#ec407a" }} />,
      thumb: images[2] || images[0],
      best: "Live Match Scoreboard",
    },
    {
      id: "classic",
      title: "Catch Hearts & Couple Quiz",
      badge: "Classic Arcade",
      desc: "All original arcade mini-games preserved: Catch the Hearts, Random Photos & Couple Quiz.",
      icon: <FavoriteIcon sx={{ fontSize: 36, color: "#e91e63" }} />,
      thumb: images[3] || images[0],
      best: "Original Classics",
    },
  ];

  return (
    <Box sx={{ width: "100%", maxWidth: 1120, mx: "auto", px: { xs: 1.5, sm: 3 }, py: 2 }}>
      {/* Gaming Header Bar */}
      <Card
        sx={{
          p: { xs: 2.5, sm: 3.5 },
          mb: 3.5,
          borderRadius: 5,
          background: isDark
            ? "linear-gradient(135deg, rgba(38,19,46,0.95) 0%, rgba(52,20,48,0.93) 100%)"
            : "linear-gradient(135deg, rgba(255,255,255,0.94) 0%, rgba(255,238,245,0.92) 100%)",
          border: "2px solid rgba(255, 64, 129, 0.24)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          {activeGame !== "dashboard" && (
            <IconButton onClick={() => setActiveGame("dashboard")} color="primary" aria-label="Back to Games Hub">
              <ArrowBackIcon />
            </IconButton>
          )}
          <SportsEsportsIcon color="primary" sx={{ fontSize: 34 }} />
          <Box>
            <Typography
              variant="h4"
              sx={{
                fontFamily: "'Pacifico', cursive",
                color: isDark ? "#ff80ab" : "#d81b60",
                fontSize: { xs: "1.6rem", sm: "2.1rem" },
              }}
            >
              Kuttymaa Gaming Hub 🎮
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Playable puzzles, memory cards, Tic-Tac-Toe &amp; classic mini-games
            </Typography>
          </Box>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center">
          <Tooltip title={soundEnabled ? "Mute Game Sound" : "Enable Game Sound"}>
            <Button
              variant="outlined"
              size="small"
              startIcon={soundEnabled ? <VolumeUpIcon /> : <VolumeOffIcon />}
              onClick={() => setSoundEnabled((s) => !s)}
              sx={{ borderRadius: 20, textTransform: "none", fontWeight: 700 }}
            >
              Sound: {soundEnabled ? "On" : "Off"}
            </Button>
          </Tooltip>
          {activeGame !== "dashboard" && (
            <Button
              variant="contained"
              size="small"
              onClick={() => setActiveGame("dashboard")}
              sx={{ borderRadius: 20, textTransform: "none", fontWeight: 700 }}
            >
              All Games
            </Button>
          )}
        </Stack>
      </Card>

      {activeGame === "dashboard" && (
        <Grid container spacing={3}>
          {gameCards.map((game) => (
            <Grid size={{ xs: 12, sm: 6 }} key={game.id}>
              <Card
                onClick={() => launchGame(game.id)}
                sx={{
                  height: "100%",
                  borderRadius: 5,
                  overflow: "hidden",
                  cursor: "pointer",
                  border: "1.5px solid",
                  borderColor: "divider",
                  display: "flex",
                  flexDirection: "column",
                  transition: "transform 0.24s ease, box-shadow 0.24s ease",
                  "&:hover": {
                    transform: "translateY(-5px)",
                    boxShadow: "0 18px 40px rgba(255,64,129,0.22)",
                  },
                }}
              >
                <Box sx={{ position: "relative", height: 170, overflow: "hidden" }}>
                  <Box
                    component="img"
                    src={game.thumb}
                    alt={game.title}
                    sx={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.75)" }}
                  />
                  <Box
                    sx={{
                      position: "absolute",
                      inset: 0,
                      background: "linear-gradient(to top, rgba(0,0,0,0.65), transparent)",
                      display: "flex",
                      alignItems: "flex-end",
                      justifyContent: "space-between",
                      p: 2,
                    }}
                  >
                    <Chip label={game.badge} color="primary" size="small" sx={{ fontWeight: 700 }} />
                    <Box sx={{ bgcolor: "rgba(255,255,255,0.92)", borderRadius: "50%", p: 1, display: "flex" }}>
                      {game.icon}
                    </Box>
                  </Box>
                </Box>

                <Box sx={{ p: 3, flexGrow: 1, display: "flex", flexDirection: "column" }}>
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    {game.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2, flexGrow: 1 }}>
                    {game.desc}
                  </Typography>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1 }}>
                    <Chip size="small" icon={<EmojiEventsIcon />} label={game.best} variant="outlined" />
                    <Button variant="contained" size="small" sx={{ borderRadius: 20, fontWeight: 700 }}>
                      Play Now
                    </Button>
                  </Box>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {activeGame === "puzzle" && (
        <Card sx={{ p: { xs: 2.5, sm: 4 }, borderRadius: 5 }}>
          <PictureSlidingPuzzle
            images={images}
            soundEnabled={soundEnabled}
            onBestUpdate={handleBestUpdate}
          />
        </Card>
      )}

      {activeGame === "memory" && (
        <Card sx={{ p: { xs: 2.5, sm: 4 }, borderRadius: 5 }}>
          <MemoryMatchGame
            images={images}
            soundEnabled={soundEnabled}
            onBestUpdate={handleBestUpdate}
          />
        </Card>
      )}

      {activeGame === "tictactoe" && (
        <Card sx={{ p: { xs: 2.5, sm: 4 }, borderRadius: 5 }}>
          <TicTacToeGame soundEnabled={soundEnabled} />
        </Card>
      )}

      {activeGame === "classic" && (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={{ p: 3, borderRadius: 5, height: "100%" }}>{legacyCatchHearts}</Card>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={{ p: 3, borderRadius: 5, height: "100%" }}>{legacyRandomPhotos}</Card>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Card sx={{ p: { xs: 3, md: 4 }, borderRadius: 5 }}>{legacyQuizChallenge}</Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}
