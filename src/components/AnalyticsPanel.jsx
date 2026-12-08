import { useState, useEffect } from "react";
import {
  Box,
  Card,
  Typography,
  Grid,
  Chip,
  Button,
  Switch,
  FormControlLabel,
  Alert,
  Stack,
  Divider,
} from "@mui/material";
import AnalyticsIcon from "@mui/icons-material/Analytics";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import SendIcon from "@mui/icons-material/Send";
import {
  getAnalyticsStatus,
  getSessionEvents,
  setAnalyticsConsent,
  trackEvent,
  subscribeAnalytics,
} from "../analytics";

export default function AnalyticsPanel() {
  const [status, setStatus] = useState(() => getAnalyticsStatus());
  const [events, setEvents] = useState(() => getSessionEvents());
  const [pingSent, setPingSent] = useState(false);

  useEffect(() => {
    const sync = () => {
      setStatus(getAnalyticsStatus());
      setEvents(getSessionEvents());
    };
    const unsubscribe = subscribeAnalytics(sync);
    return unsubscribe;
  }, []);

  const handleToggleConsent = (e) => {
    setAnalyticsConsent(e.target.checked ? "granted" : "declined");
  };

  const handleSendVerificationEvent = () => {
    trackEvent("analytics_verify_ping", { source: "analytics_panel" });
    setPingSent(true);
    setTimeout(() => setPingSent(false), 3000);
  };

  const statusColor =
    status.scriptStatus === "loaded"
      ? "success"
      : status.scriptStatus === "blocked_or_offline" || status.scriptStatus === "not_configured"
      ? "warning"
      : "info";

  const statusLabel = {
    loaded: "gtag.js Connected",
    loading: "gtag.js Initializing / Queued",
    blocked_or_offline: "Blocked by Adblocker or Offline",
    opted_out: "Opted Out by User",
    not_configured: "Measurement ID Not Configured",
  }[status.scriptStatus];

  return (
    <Box sx={{ width: "100%", maxWidth: 1100, mx: "auto", px: { xs: 1.5, sm: 3 }, py: 2 }}>
      <Card
        sx={{
          p: { xs: 3, md: 4 },
          mb: 3.5,
          borderRadius: 5,
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 2, mb: 2.5 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <AnalyticsIcon color="primary" sx={{ fontSize: 32 }} />
            <Box>
              <Typography variant="h5" fontWeight={700}>
                Google Analytics 4 (GA4) Verification & Telemetry
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Genuine client-side integration diagnostics & current browser session event stream
              </Typography>
            </Box>
          </Box>

          <FormControlLabel
            control={
              <Switch
                checked={status.consent === "granted"}
                onChange={handleToggleConsent}
                color="primary"
              />
            }
            label={status.consent === "granted" ? "Analytics Enabled" : "Opted Out"}
          />
        </Box>

        <Grid container spacing={2.5} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card variant="outlined" sx={{ p: 2, borderRadius: 3.5, height: "100%" }}>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                MEASUREMENT ID
              </Typography>
              <Typography variant="h6" fontWeight={700} sx={{ mt: 0.5, fontFamily: "monospace" }}>
                {status.measurementId || "Not Set"}
              </Typography>
              <Chip
                size="small"
                color={status.configured ? "success" : "warning"}
                label={status.configured ? "Valid G- ID" : "Missing"}
                sx={{ mt: 1 }}
              />
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card variant="outlined" sx={{ p: 2, borderRadius: 3.5, height: "100%" }}>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                GTAG DELIVERY
              </Typography>
              <Typography variant="subtitle1" fontWeight={700} sx={{ mt: 0.6 }}>
                {statusLabel}
              </Typography>
              <Chip
                size="small"
                icon={status.scriptStatus === "loaded" ? <CheckCircleIcon /> : <WarningAmberIcon />}
                color={statusColor}
                label={status.environment}
                sx={{ mt: 1 }}
              />
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card variant="outlined" sx={{ p: 2, borderRadius: 3.5, height: "100%" }}>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                SESSION PAGE VIEWS
              </Typography>
              <Typography variant="h4" fontWeight={700} color="primary.main" sx={{ mt: 0.5 }}>
                {status.pageViewsInSession}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Recorded this session (deduped)
              </Typography>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card variant="outlined" sx={{ p: 2, borderRadius: 3.5, height: "100%" }}>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                SESSION EVENTS
              </Typography>
              <Typography variant="h4" fontWeight={700} color="secondary.main" sx={{ mt: 0.5 }}>
                {status.totalEventsInSession}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Privacy-sanitized (zero PII)
              </Typography>
            </Card>
          </Grid>
        </Grid>

        <Alert severity="info" icon={<VerifiedUserIcon />} sx={{ borderRadius: 3, mb: 2.5 }}>
          <strong>Cross-User GA4 Reports Unavailable Client-Side:</strong> Historical metrics (Active Users,
          Total Sessions, Engagement Rate, Traffic Sources, Device Breakdown across all visitors) require
          an authorized server-side <strong>Google Analytics Data API</strong> integration with OAuth2/Service
          Account credentials. Because this app runs purely as a static PWA, only genuine diagnostics and
          this browser session&apos;s live telemetry are displayed — never fabricated numbers.
        </Alert>

        <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
          <Button
            variant="contained"
            startIcon={<SendIcon />}
            disabled={!status.enabled}
            onClick={handleSendVerificationEvent}
            sx={{ borderRadius: 20, textTransform: "none", fontWeight: 700 }}
          >
            Send Test Verification Event
          </Button>
          {pingSent && (
            <Chip
              color="success"
              icon={<CheckCircleIcon />}
              label="analytics_verify_ping dispatched to gtag"
            />
          )}
        </Box>
      </Card>

      {/* Live Session Event Stream */}
      <Card sx={{ p: { xs: 2.5, md: 3.5 }, borderRadius: 5, border: "1px solid", borderColor: "divider" }}>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          Current Browser Session Event Log ({events.length})
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2 }}>
          Private text, notes, pins, and passwords are automatically stripped before any event is logged or sent.
        </Typography>
        <Divider sx={{ mb: 2 }} />

        {events.length === 0 ? (
          <Typography color="text.secondary" sx={{ py: 3, textAlign: "center" }}>
            No analytics events recorded in this session yet.
          </Typography>
        ) : (
          <Stack spacing={1.2} sx={{ maxHeight: 380, overflowY: "auto" }}>
            {events.map((ev) => (
              <Box
                key={ev.id}
                sx={{
                  p: 1.5,
                  borderRadius: 3,
                  border: "1px solid",
                  borderColor: "divider",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={700} sx={{ fontFamily: "monospace" }}>
                    {ev.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ wordBreak: "break-all" }}>
                    {Object.keys(ev.params).length > 0 ? JSON.stringify(ev.params) : "{}"}
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Chip
                    size="small"
                    color={ev.dispatchedToGtag ? "success" : "default"}
                    label={ev.dispatchedToGtag ? "Sent to gtag" : "Local only"}
                  />
                  <Typography variant="caption" sx={{ fontFamily: "monospace", color: "text.secondary" }}>
                    {new Date(ev.timestamp).toLocaleTimeString()}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Stack>
        )}
      </Card>
    </Box>
  );
}
