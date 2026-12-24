import React, { useRef } from "react";
import useFaceMesh from "../hooks/useFaceMesh";

export default function FilterCanvas({ videoRef, filterConfig, isActive }) {
  const canvasRef = useRef(null);
  const { faceDetected } = useFaceMesh(
    videoRef,
    canvasRef,
    filterConfig,
    isActive
  );

  let badgeText = "Point camera at your face";
  let badgeStyle = styles.warningBadge;

  if (!isActive) {
    badgeText = "Original camera view";
    badgeStyle = styles.pausedBadge;
  } else if (faceDetected) {
    badgeText = "Face detected - filter active";
    badgeStyle = styles.activeBadge;
  }

  return (
    <>
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          transform: "scaleX(-1)",
          pointerEvents: "none",
        }}
      />

      <div style={{ ...styles.badge, ...badgeStyle }}>{badgeText}</div>
    </>
  );
}

const styles = {
  badge: {
    position: "absolute",
    bottom: "14px",
    left: "50%",
    transform: "translateX(-50%)",
    borderRadius: "20px",
    padding: "7px 16px",
    color: "#fff",
    fontSize: "0.78rem",
    fontWeight: "700",
    letterSpacing: "0.5px",
    pointerEvents: "none",
    whiteSpace: "nowrap",
    backdropFilter: "blur(6px)",
    border: "1px solid transparent",
    boxShadow: "0 8px 24px rgba(0,0,0,0.22)",
  },
  activeBadge: {
    backgroundColor: "rgba(16,16,16,0.7)",
    borderColor: "#ffffff22",
  },
  warningBadge: {
    backgroundColor: "rgba(160,24,24,0.32)",
    borderColor: "#ff6b6b88",
  },
  pausedBadge: {
    backgroundColor: "rgba(245,196,81,0.18)",
    borderColor: "#f5c45188",
    color: "#ffe29a",
  },
};
