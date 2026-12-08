import { Box, Typography, CircularProgress, useTheme } from "@mui/material";
import BrandLogo from "./BrandLogo";

export default function LoadingScreen({ message = "Loading Kuttymaa..." }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  return (
    <Box
      sx={{
        minHeight: "65vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 2.5,
        py: 6,
      }}
    >
      <Box
        sx={{
          animation: "heartbeat 1.8s ease-in-out infinite",
        }}
      >
        <BrandLogo size={74} variant={isDark ? "dark" : "light"} showText={false} />
      </Box>
      <Typography
        variant="h5"
        sx={{
          fontFamily: "'Pacifico', cursive",
          color: isDark ? "#ff80ab" : "#d81b60",
        }}
      >
        {message}
      </Typography>
      <CircularProgress size={28} thickness={4} color="primary" />
    </Box>
  );
}
