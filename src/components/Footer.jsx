import { Box, Container, Grid, Typography, Button, Divider, IconButton, useTheme } from "@mui/material";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import BrandLogo from "./BrandLogo";

export default function Footer({ onNavigate }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Box
      component="footer"
      sx={{
        mt: 8,
        pt: 6,
        pb: { xs: 11, md: 5 },
        px: 2,
        bgcolor: isDark ? "rgba(18, 8, 24, 0.92)" : "rgba(255, 255, 255, 0.85)",
        backdropFilter: "blur(18px)",
        borderTop: "1px solid",
        borderColor: "divider",
        position: "relative",
        zIndex: 10,
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4} alignItems="flex-start">
          {/* Brand Column */}
          <Grid size={{ xs: 12, md: 5 }}>
            <BrandLogo
              size={46}
              variant={isDark ? "dark" : "light"}
              showText
              subtitle="Our Romantic PWA Universe"
              onClick={() => onNavigate("home")}
            />
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 2, lineHeight: 1.75, maxWidth: 420 }}
            >
              Every photo, melody, poem, diary note, and interactive surprise gathered into one personal space.
            </Typography>
            <Typography
              variant="subtitle2"
              sx={{
                mt: 2,
                fontStyle: "italic",
                color: isDark ? "#ff80ab" : "#c2185b",
                lineHeight: 1.7,
              }}
            >
              &ldquo;Every little detail carries a piece of my heart. Built with endless love, care, and passion — by Prasanth.&rdquo;
            </Typography>
          </Grid>

          {/* Quick Navigation */}
          <Grid size={{ xs: 6, md: 3.5 }}>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
              Quick Links
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 0.4 }}>
              {[
                { id: "home", label: "Home Dashboard" },
                { id: "memories", label: "Picture Gallery" },
                { id: "videoplayer", label: "Video Player" },
                { id: "notes", label: "Notes Vault" },
                { id: "arcade", label: "Gaming Hub" },
              ].map((link) => (
                <Button
                  key={link.id}
                  size="small"
                  onClick={() => {
                    onNavigate(link.id);
                    scrollToTop();
                  }}
                  sx={{ textTransform: "none", fontWeight: 600, color: "text.secondary", px: 0 }}
                >
                  {link.label}
                </Button>
              ))}
            </Box>
          </Grid>

          {/* Special Modules */}
          <Grid size={{ xs: 6, md: 3.5 }}>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
              Special Modules
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 0.4 }}>
              {[
                { id: "birthday", label: "Birthday Celebration" },
                { id: "musicplayer", label: "Music Player" },
                { id: "vault", label: "Love Vault & Poems" },
                { id: "journey", label: "Our Journey" },
                { id: "analytics", label: "GA4 Analytics Status" },
              ].map((link) => (
                <Button
                  key={link.id}
                  size="small"
                  onClick={() => {
                    onNavigate(link.id);
                    scrollToTop();
                  }}
                  sx={{ textTransform: "none", fontWeight: 600, color: "text.secondary", px: 0 }}
                >
                  {link.label}
                </Button>
              ))}
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3.5 }} />

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="body2" fontWeight={700} color="primary.main">
              Created with passion by Prasanth ❤️
            </Typography>
            <Typography variant="caption" color="text.secondary">
              © {currentYear} Kuttymaa. All rights reserved.
            </Typography>
          </Box>

          <IconButton
            onClick={scrollToTop}
            color="primary"
            aria-label="Back to top"
            sx={{
              border: "1px solid",
              borderColor: "primary.main",
              bgcolor: "rgba(255, 64, 129, 0.08)",
            }}
          >
            <KeyboardArrowUpIcon />
          </IconButton>
        </Box>
      </Container>
    </Box>
  );
}
