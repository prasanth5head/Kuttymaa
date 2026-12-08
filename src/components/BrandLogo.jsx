import { Box, Typography } from "@mui/material";

/**
 * BrandLogo — Unique "K" + Heart visual identity for Kuttymaa PWA.
 * Supports light and dark themes cleanly across Navbar, Hero, Vault, Loading, and Footer.
 */
export default function BrandLogo({
  size = 44,
  variant = "light",
  showText = true,
  subtitle = "",
  onClick,
}) {
  const isDark = variant === "dark";
  const gradStart = isDark ? "#ff5c93" : "#ff4081";
  const gradEnd = isDark ? "#c084fc" : "#9c27b0";
  const textColor = isDark ? "#fff1f6" : "#ad1457";
  const subColor = isDark ? "rgba(255,228,240,0.72)" : "#6b7280";

  return (
    <Box
      onClick={onClick}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 1.4,
        cursor: onClick ? "pointer" : "default",
        userSelect: "none",
      }}
    >
      <Box
        sx={{
          width: size,
          height: size,
          borderRadius: "28%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          flexShrink: 0,
          boxShadow: isDark
            ? "0 8px 24px rgba(255, 64, 129, 0.38)"
            : "0 8px 22px rgba(216, 27, 96, 0.28)",
          transition: "transform 0.25s ease",
          "&:hover": onClick ? { transform: "scale(1.06)" } : undefined,
        }}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Kuttymaa K Heart Logo"
        >
          <defs>
            <linearGradient id={`kHeartBg-${variant}`} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={gradStart} />
              <stop offset="100%" stopColor={gradEnd} />
            </linearGradient>
            <linearGradient id={`kHeartGlow-${variant}`} x1="14" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#ffe4ef" stopOpacity="0.92" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="60" height="60" rx="18" fill={`url(#kHeartBg-${variant})`} />
          <rect
            x="3"
            y="3"
            width="58"
            height="58"
            rx="17"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.5"
          />
          {/* Subtle integrated heart framing the K */}
          <path
            d="M32 52.5C32 52.5 11.5 40.2 11.5 24.8C11.5 17.8 17 12.5 23.6 12.5C27.5 12.5 30.6 14.4 32 17.2C33.4 14.4 36.5 12.5 40.4 12.5C47 12.5 52.5 17.8 52.5 24.8C52.5 40.2 32 52.5 32 52.5Z"
            fill="rgba(255,255,255,0.16)"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.4"
          />
          {/* Clean geometric K */}
          <path
            d="M21 19.5V43.5"
            stroke={`url(#kHeartGlow-${variant})`}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M37.5 20L24 31.5L39 43.5"
            stroke={`url(#kHeartGlow-${variant})`}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Heart spark accent on the K arm */}
          <path
            d="M44.5 22.8C44.5 21.1 45.9 19.8 47.5 19.8C48.5 19.8 49.4 20.3 49.9 21.1C50.4 20.3 51.3 19.8 52.3 19.8C53.9 19.8 55.3 21.1 55.3 22.8C55.3 25.9 49.9 29.2 49.9 29.2C49.9 29.2 44.5 25.9 44.5 22.8Z"
            fill="#ffd54f"
          />
        </svg>
      </Box>

      {showText && (
        <Box sx={{ lineHeight: 1.1 }}>
          <Typography
            component="span"
            sx={{
              display: "block",
              fontFamily: "'Pacifico', cursive",
              fontSize: size >= 48 ? "1.65rem" : "1.25rem",
              color: textColor,
              letterSpacing: 0.3,
              lineHeight: 1.15,
            }}
          >
            Kuttymaa
          </Typography>
          {subtitle && (
            <Typography
              component="span"
              sx={{
                display: "block",
                fontFamily: "'Outfit', sans-serif",
                fontSize: "0.72rem",
                fontWeight: 600,
                color: subColor,
                letterSpacing: 0.4,
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>
      )}
    </Box>
  );
}
