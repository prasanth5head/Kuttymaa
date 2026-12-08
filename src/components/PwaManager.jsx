import { Snackbar, Alert, Button, Box } from "@mui/material";
import SystemUpdateAltIcon from "@mui/icons-material/SystemUpdateAlt";
import WifiOffIcon from "@mui/icons-material/WifiOff";
import WifiIcon from "@mui/icons-material/Wifi";

export default function PwaManager({ pwa }) {
  if (!pwa) return null;

  return (
    <Box>
      {/* Update Available Banner */}
      <Snackbar
        open={pwa.hasUpdate}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="info"
          icon={<SystemUpdateAltIcon />}
          action={
            <Button color="inherit" size="small" variant="outlined" onClick={pwa.applyUpdate}>
              Update Now
            </Button>
          }
          sx={{ borderRadius: 3, fontWeight: 600 }}
        >
          A new version of Kuttymaa is ready!
        </Alert>
      </Snackbar>

      {/* Online / Offline Status Notice */}
      <Snackbar
        open={Boolean(pwa.connectionNotice)}
        autoHideDuration={4000}
        onClose={pwa.clearConnectionNotice}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={pwa.clearConnectionNotice}
          severity={pwa.isOnline ? "success" : "warning"}
          icon={pwa.isOnline ? <WifiIcon /> : <WifiOffIcon />}
          sx={{ borderRadius: 3, fontWeight: 600 }}
        >
          {pwa.connectionNotice}
        </Alert>
      </Snackbar>
    </Box>
  );
}
