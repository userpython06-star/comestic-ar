import React, { useEffect } from "react";
import useCamera from "../hooks/useCamera";

export default function CameraFeed({ onReady, onStop }) {
  const { videoRef, status, error, startCamera, stopCamera } = useCamera();

  // Notify parent when camera is granted
  useEffect(() => {
    if (status === "granted" && onReady) {
      onReady(videoRef);
    }
    if (status === "idle" && onStop) {
      onStop();
    }
  }, [status]);

  const handleStop = () => {
    stopCamera();
    if (onStop) onStop();
  };

  return (
    <div style={styles.wrapper}>

      {/* ── IDLE — Ask user to start ── */}
      {status === "idle" && (
        <div style={styles.box}>
          <div style={styles.iconRing}>📷</div>
          <h2 style={styles.heading}>Virtual Try‑On</h2>
          <p style={styles.subtext}>
            To apply makeup filters, we need access to your camera.
            Your video stays on your device and is <b>never recorded</b>.
          </p>
          {/* ← THIS button click triggers the browser permission popup */}
          <button style={styles.primaryBtn} onClick={startCamera}>
            Allow Camera & Start Try‑On
          </button>
        </div>
      )}

      {/* ── REQUESTING — Waiting for user to click Allow in browser popup ── */}
      {status === "requesting" && (
        <div style={styles.box}>
          <div style={styles.spinner} />
          <h2 style={styles.heading}>Waiting for Permission</h2>
          <p style={styles.subtext}>
            Please click <b>"Allow"</b> when your browser asks for camera access.
          </p>
        </div>
      )}

      {/* ── DENIED — User clicked Block ── */}
      {status === "denied" && (
        <div style={styles.box}>
          <div style={styles.iconRing}>🚫</div>
          <h2 style={styles.heading}>Permission Denied</h2>
          <p style={styles.subtext}>{error}</p>
          <div style={styles.hintBox}>
            <p style={styles.hintText}>
              <b>How to fix:</b><br />
              🔒 Tap the lock icon in your browser address bar<br />
              → Camera → <b>Allow</b><br />
              → Refresh the page and try again
            </p>
          </div>
          <button style={styles.primaryBtn} onClick={startCamera}>
            Try Again
          </button>
        </div>
      )}

      {/* ── ERROR ── */}
      {status === "error" && (
        <div style={styles.box}>
          <div style={styles.iconRing}>⚠️</div>
          <h2 style={styles.heading}>Camera Error</h2>
          <p style={styles.subtext}>{error}</p>
          <button style={styles.primaryBtn} onClick={startCamera}>
            Retry
          </button>
        </div>
      )}

      {/* ── GRANTED — Live video feed ── */}
      {status === "granted" && (
        <div style={styles.videoWrapper}>
          <video
            ref={videoRef}
            style={styles.video}
            autoPlay
            playsInline
            muted
          />
          {/* Overlay label */}
          <div style={styles.liveBadge}>
            <span style={styles.liveDot} />
            LIVE
          </div>
          {/* Stop button */}
          <button style={styles.stopBtn} onClick={handleStop}>
            ✕ Stop Camera
          </button>
        </div>
      )}

    </div>
  );
}

const styles = {
  wrapper: {
    width: "100%",
    borderRadius: "20px",
    overflow: "hidden",
    backgroundColor: "#111",
    border: "1px solid #222",
  },
  box: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "52px 28px",
    textAlign: "center",
    minHeight: "440px",
    gap: "12px",
  },
  iconRing: {
    fontSize: "2.8rem",
    width: "88px",
    height: "88px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #ff6b9d18, #c44dff18)",
    border: "1px solid #333",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "8px",
  },
  heading: {
    fontSize: "1.4rem",
    fontWeight: "700",
    color: "#fff",
    margin: 0,
  },
  subtext: {
    color: "#999",
    fontSize: "0.92rem",
    maxWidth: "340px",
    lineHeight: "1.65",
    margin: 0,
  },
  primaryBtn: {
    marginTop: "8px",
    padding: "15px 40px",
    background: "linear-gradient(90deg, #ff6b9d, #c44dff)",
    color: "#fff",
    border: "none",
    borderRadius: "50px",
    fontSize: "1rem",
    fontWeight: "700",
    cursor: "pointer",
    letterSpacing: "0.4px",
    boxShadow: "0 4px 24px #c44dff44",
  },
  hintBox: {
    backgroundColor: "#ff6b9d11",
    border: "1px solid #ff6b9d33",
    borderRadius: "10px",
    padding: "14px 18px",
    maxWidth: "320px",
  },
  hintText: {
    color: "#ff6b9d",
    fontSize: "0.85rem",
    lineHeight: "1.8",
    margin: 0,
  },
  spinner: {
    width: "52px",
    height: "52px",
    border: "4px solid #2a2a2a",
    borderTop: "4px solid #ff6b9d",
    borderRadius: "50%",
    animation: "spin 0.9s linear infinite",
    marginBottom: "16px",
  },
  videoWrapper: {
    position: "relative",
    width: "100%",
    backgroundColor: "#000",
  },
  video: {
    width: "100%",
    maxHeight: "520px",
    objectFit: "cover",
    display: "block",
    transform: "scaleX(-1)", // mirror like selfie cam
  },
  liveBadge: {
    position: "absolute",
    top: "14px",
    left: "14px",
    backgroundColor: "#00000088",
    backdropFilter: "blur(6px)",
    border: "1px solid #ffffff22",
    borderRadius: "20px",
    padding: "5px 12px",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    color: "#fff",
    fontSize: "0.75rem",
    fontWeight: "700",
    letterSpacing: "1px",
  },
  liveDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#ff3b3b",
    animation: "spin 1s ease-in-out infinite", // reuse for pulse
  },
  stopBtn: {
    position: "absolute",
    top: "14px",
    right: "14px",
    backgroundColor: "#00000088",
    backdropFilter: "blur(6px)",
    color: "#fff",
    border: "1px solid #ffffff22",
    borderRadius: "20px",
    padding: "6px 16px",
    cursor: "pointer",
    fontSize: "0.8rem",
    fontWeight: "600",
  },
};