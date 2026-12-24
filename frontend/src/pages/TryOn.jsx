import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getProduct } from "../api/products";
import useCamera from "../hooks/useCamera";
import FilterCanvas from "../components/FilterCanvas";

export default function TryOn() {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterOn, setFilterOn] = useState(true);
  const [compareMode, setCompareMode] = useState(false);

  const { videoRef, status, error: camError, startCamera, stopCamera } =
    useCamera();

  const isLive = status === "granted";
  const filterVisible = filterOn && !compareMode;

  useEffect(() => {
    getProduct(productId)
      .then((data) => setProduct(data))
      .catch(() => setError("Product not found"))
      .finally(() => setLoading(false));
  }, [productId]);

  const startCompare = () => {
    if (filterOn) {
      setCompareMode(true);
    }
  };

  const stopCompare = () => {
    setCompareMode(false);
  };

  const toggleFilter = () => {
    setFilterOn((value) => {
      const nextValue = !value;
      if (!nextValue) {
        setCompareMode(false);
      }
      return nextValue;
    });
  };

  if (loading) return <div style={styles.center}>Loading product...</div>;
  if (error) return <div style={styles.center}>{error}</div>;

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <a href="/" style={styles.back}>
          Back
        </a>
        <div style={styles.headerInfo}>
          <h2 style={styles.title}>{product.name}</h2>
          <span style={styles.brand}>{product.brand}</span>
        </div>
        <div
          style={{
            ...styles.colorDot,
            backgroundColor: product.filter_config?.color,
          }}
        />
      </div>

      <div style={styles.cameraArea}>
        {!isLive && (
          <div style={styles.permBox}>
            <div style={styles.iconRing}>
              {status === "requesting" ? "..." : "CAM"}
            </div>
            <h2 style={styles.permTitle}>
              {status === "requesting"
                ? "Waiting for Permission..."
                : status === "denied"
                ? "Permission Denied"
                : status === "error"
                ? "Camera Error"
                : "Virtual Try-On"}
            </h2>
            <p style={styles.permText}>
              {status === "denied" || status === "error"
                ? camError
                : "Tap the button to allow camera access and preview the makeup filter on your face."}
            </p>

            {status === "denied" && (
              <div style={styles.hintBox}>
                Allow camera access from the browser address bar, then refresh.
              </div>
            )}

            {status !== "requesting" && (
              <button style={styles.startBtn} onClick={startCamera}>
                {status === "idle" ? "Allow Camera and Try On" : "Try Again"}
              </button>
            )}

            {status === "requesting" && <div style={styles.spinner} />}
          </div>
        )}

        <div
          style={{
            ...styles.videoBox,
            display: isLive ? "block" : "none",
          }}
        >
          <div
            style={{
              ...styles.filterShell,
              borderColor: filterVisible
                ? product.filter_config?.color || "#ff6b9d"
                : compareMode
                ? "#f5c451"
                : "#2d2d2d",
              boxShadow: filterVisible
                ? `0 0 0 2px ${(product.filter_config?.color || "#ff6b9d")}55, inset 0 0 36px ${(product.filter_config?.color || "#ff6b9d")}22`
                : compareMode
                ? "0 0 0 2px #f5c45155, inset 0 0 24px #f5c45118"
                : "none",
            }}
          />

          <video ref={videoRef} style={styles.video} autoPlay playsInline muted />

          {isLive && (
            <FilterCanvas
              videoRef={videoRef}
              filterConfig={product.filter_config}
              isActive={filterVisible}
            />
          )}

          <div style={styles.liveBadge}>
            <span style={styles.liveDot} /> LIVE
          </div>

          <div
            style={{
              ...styles.effectBadge,
              background: filterVisible
                ? "linear-gradient(90deg,rgba(255,107,157,0.95),rgba(196,77,255,0.95))"
                : compareMode
                ? "rgba(245,196,81,0.92)"
                : "rgba(36,36,36,0.92)",
              color: compareMode ? "#111" : "#fff",
            }}
          >
            {filterVisible
              ? "FILTER APPLIED"
              : compareMode
              ? "COMPARE MODE: ORIGINAL CAMERA"
              : "FILTER PAUSED"}
          </div>

          {compareMode && (
            <div style={styles.compareOverlay}>
              <div style={styles.compareCard}>Original camera preview</div>
            </div>
          )}

          <div style={styles.controls}>
            <button
              style={{
                ...styles.controlBtn,
                background: filterOn
                  ? "linear-gradient(90deg,#ff6b9d,#c44dff)"
                  : "#2a2a2a",
              }}
              onClick={toggleFilter}
            >
              {filterOn ? "Filter On" : "Filter Off"}
            </button>
            <button
              style={{
                ...styles.controlBtn,
                background: compareMode ? "#f5c451" : "#202020",
                color: compareMode ? "#111" : "#fff",
                border: compareMode ? "1px solid #f5c451" : "1px solid #3a3a3a",
                opacity: filterOn ? 1 : 0.55,
              }}
              onMouseDown={startCompare}
              onMouseUp={stopCompare}
              onMouseLeave={stopCompare}
              onTouchStart={startCompare}
              onTouchEnd={stopCompare}
              onTouchCancel={stopCompare}
              disabled={!filterOn}
            >
              Hold to Compare
            </button>
            <button
              style={{ ...styles.controlBtn, background: "#1a1a1a" }}
              onClick={stopCamera}
            >
              Stop
            </button>
          </div>
        </div>
      </div>

      <div style={styles.chipRow}>
        <span style={styles.chip}>Type: {product.filter_config?.type}</span>
        <span style={styles.chip}>
          Opacity: {product.filter_config?.opacity}
        </span>
        <span
          style={{
            ...styles.chip,
            borderColor: filterVisible
              ? product.filter_config?.color || "#ff6b9d"
              : compareMode
              ? "#f5c451"
              : "#333",
            color: filterVisible ? "#fff" : compareMode ? "#f5c451" : "#bbb",
          }}
        >
          {filterVisible
            ? "Preview: Filter applied"
            : compareMode
            ? "Preview: Original camera"
            : "Preview: Filter paused"}
        </span>
        <span
          style={{
            ...styles.chip,
            color: product.filter_config?.color,
            borderColor: product.filter_config?.color,
            backgroundColor: `${product.filter_config?.color || "#ff6b9d"}22`,
          }}
        >
          Shade: {product.filter_config?.color}
        </span>
      </div>

      <div style={styles.infoCard}>
        <h3 style={styles.infoTitle}>About this product</h3>
        <p style={styles.desc}>{product.description}</p>
        {product.price && <p style={styles.price}>${product.price}</p>}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#0a0a0a",
    color: "#fff",
    fontFamily: "'Segoe UI', sans-serif",
    padding: "20px",
    maxWidth: "800px",
    margin: "0 auto",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    marginBottom: "16px",
  },
  back: {
    color: "#ff6b9d",
    textDecoration: "none",
    fontWeight: "600",
    whiteSpace: "nowrap",
  },
  headerInfo: { flex: 1 },
  title: { fontSize: "1.2rem", fontWeight: "700", margin: 0 },
  brand: { color: "#888", fontSize: "0.85rem" },
  colorDot: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    border: "3px solid #333",
    flexShrink: 0,
  },
  cameraArea: {
    borderRadius: "20px",
    overflow: "hidden",
    backgroundColor: "#111",
    border: "1px solid #222",
    marginBottom: "16px",
    minHeight: "300px",
  },
  permBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "52px 28px",
    textAlign: "center",
    gap: "14px",
  },
  iconRing: {
    fontSize: "1.1rem",
    width: "88px",
    height: "88px",
    borderRadius: "50%",
    background: "linear-gradient(135deg,#ff6b9d18,#c44dff18)",
    border: "1px solid #333",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    letterSpacing: "1.5px",
    fontWeight: "700",
  },
  permTitle: { fontSize: "1.4rem", fontWeight: "700", color: "#fff", margin: 0 },
  permText: {
    color: "#999",
    fontSize: "0.92rem",
    maxWidth: "340px",
    lineHeight: "1.65",
    margin: 0,
  },
  hintBox: {
    backgroundColor: "#ff6b9d11",
    border: "1px solid #ff6b9d33",
    borderRadius: "10px",
    padding: "12px 18px",
    color: "#ff6b9d",
    fontSize: "0.83rem",
    maxWidth: "320px",
    lineHeight: "1.7",
  },
  startBtn: {
    padding: "15px 40px",
    background: "linear-gradient(90deg,#ff6b9d,#c44dff)",
    color: "#fff",
    border: "none",
    borderRadius: "50px",
    fontSize: "1rem",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 4px 24px #c44dff44",
  },
  spinner: {
    width: "48px",
    height: "48px",
    border: "4px solid #2a2a2a",
    borderTop: "4px solid #ff6b9d",
    borderRadius: "50%",
    animation: "spin 0.9s linear infinite",
  },
  videoBox: {
    position: "relative",
    width: "100%",
  },
  filterShell: {
    position: "absolute",
    inset: 0,
    border: "3px solid transparent",
    borderRadius: "20px",
    pointerEvents: "none",
    zIndex: 4,
    transition: "all 0.2s ease",
  },
  video: {
    width: "100%",
    maxHeight: "520px",
    objectFit: "cover",
    display: "block",
    transform: "scaleX(-1)",
  },
  controls: {
    position: "absolute",
    bottom: "54px",
    left: "50%",
    transform: "translateX(-50%)",
    display: "flex",
    gap: "10px",
    zIndex: 10,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  controlBtn: {
    padding: "10px 22px",
    border: "1px solid transparent",
    borderRadius: "50px",
    color: "#fff",
    fontWeight: "700",
    fontSize: "0.85rem",
    cursor: "pointer",
    backdropFilter: "blur(6px)",
    boxShadow: "0 2px 12px #00000066",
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
    zIndex: 10,
  },
  liveDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#ff3b3b",
  },
  effectBadge: {
    position: "absolute",
    top: "14px",
    right: "14px",
    borderRadius: "999px",
    padding: "7px 14px",
    fontSize: "0.74rem",
    fontWeight: "800",
    letterSpacing: "0.8px",
    zIndex: 10,
    boxShadow: "0 10px 30px rgba(0,0,0,0.28)",
  },
  compareOverlay: {
    position: "absolute",
    inset: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    pointerEvents: "none",
    zIndex: 8,
    background: "linear-gradient(180deg,rgba(0,0,0,0.08),rgba(0,0,0,0.2))",
  },
  compareCard: {
    backgroundColor: "rgba(245,196,81,0.92)",
    color: "#111",
    padding: "10px 18px",
    borderRadius: "999px",
    fontWeight: "800",
    fontSize: "0.82rem",
    letterSpacing: "0.4px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
  },
  chipRow: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
    marginBottom: "16px",
  },
  chip: {
    backgroundColor: "#1a1a1a",
    border: "1px solid #333",
    color: "#ccc",
    padding: "6px 12px",
    borderRadius: "20px",
    fontSize: "0.8rem",
  },
  infoCard: {
    backgroundColor: "#1a1a1a",
    borderRadius: "12px",
    padding: "20px",
  },
  infoTitle: { fontSize: "1rem", fontWeight: "700", marginBottom: "8px" },
  desc: { color: "#aaa", lineHeight: "1.6", fontSize: "0.95rem" },
  price: {
    color: "#c44dff",
    fontWeight: "700",
    fontSize: "1.3rem",
    marginTop: "12px",
  },
  center: {
    textAlign: "center",
    marginTop: "100px",
    color: "#aaa",
    fontFamily: "sans-serif",
  },
};
