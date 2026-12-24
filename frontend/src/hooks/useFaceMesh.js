import { useEffect, useRef, useState } from "react";
import { FaceMesh } from "@mediapipe/face_mesh/face_mesh";

export default function useFaceMesh(videoRef, canvasRef, filterConfig, isActive) {
  const faceMeshRef = useRef(null);
  const animFrameRef = useRef(null);
  const [faceDetected, setFaceDetected] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    // If filter is not active, just clear the canvas and skip everything else
    if (!isActive) {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      setFaceDetected(false);
      return;
    }
    if (!videoRef?.current || !canvasRef?.current) return;

    // ── Initialize MediaPipe FaceMesh ──
    const faceMesh = new FaceMesh({
      locateFile: (file) => `/mediapipe/${file}`,
    });

    faceMesh.setOptions({
      maxNumFaces:          1,
      refineLandmarks:      true,  // more accurate lips/eyes
      minDetectionConfidence: 0.5,
      minTrackingConfidence:  0.5,
    });

    // ── Called every frame with 468 landmarks ──
    faceMesh.onResults((results) => {
      const canvas  = canvasRef.current;
      const video   = videoRef.current;
      if (!canvas || !video) return;

      const ctx = canvas.getContext("2d");
      canvas.width  = video.videoWidth;
      canvas.height = video.videoHeight;

      // Clear previous frame
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (
        results.multiFaceLandmarks &&
        results.multiFaceLandmarks.length > 0
      ) {
        setFaceDetected(true);
        const landmarks = results.multiFaceLandmarks[0];
        applyFilter(ctx, landmarks, canvas.width, canvas.height, filterConfig);
      } else {
        setFaceDetected(false);
      }
    });

    faceMeshRef.current = faceMesh;

    // ── Send frames to MediaPipe in a loop ──
    const renderLoop = async () => {
      if (isCancelled) return;

      const video = videoRef.current;
      if (video && video.readyState >= 2) {
        try {
          await faceMesh.send({ image: video });
        } catch (error) {
          if (!isCancelled) {
            console.error("FaceMesh frame processing failed:", error);
            setFaceDetected(false);
          }
        }
      }

      if (!isCancelled) {
        animFrameRef.current = requestAnimationFrame(renderLoop);
      }
    };

    const startFaceMesh = async () => {
      try {
        await faceMesh.initialize();
        if (!isCancelled) {
          renderLoop();
        }
      } catch (error) {
        console.error("FaceMesh failed to initialize:", error);
        setFaceDetected(false);
      }
    };

    startFaceMesh();

    // Cleanup
    return () => {
      isCancelled = true;
      cancelAnimationFrame(animFrameRef.current);
      faceMesh.close().catch(() => {});
    };
  }, [isActive, filterConfig, videoRef, canvasRef]);

  return { faceDetected };
}

// ════════════════════════════════════════════
//   FILTER ENGINE — applies correct filter
//   based on product filter_config.type
// ════════════════════════════════════════════
function applyFilter(ctx, landmarks, width, height, filterConfig) {
  if (!filterConfig) return;

  const type    = filterConfig.type;
  const color   = filterConfig.color   || "#ff0000";
  const opacity = filterConfig.opacity || 0.5;

  switch (type) {
    case "lipstick":
      applyLipstick(ctx, landmarks, width, height, color, opacity);
      break;
    case "blush":
      applyBlush(ctx, landmarks, width, height, color, opacity);
      break;
    case "eyeshadow":
      applyEyeshadow(ctx, landmarks, width, height, color, opacity);
      break;
    case "foundation":
      applyFoundation(ctx, landmarks, width, height, color, opacity);
      break;
    default:
      applyLipstick(ctx, landmarks, width, height, color, opacity);
  }
}

// ════════════════════════════════════════
//  LIPSTICK FILTER
//  Uses MediaPipe lip landmark indices
// ════════════════════════════════════════
function applyLipstick(ctx, landmarks, width, height, color, opacity) {
  // Outer upper lip
  const upperOuter = [61,185,40,39,37,0,267,269,270,409,291];
  // Outer lower lip
  const lowerOuter = [291,375,321,405,314,17,84,181,91,146,61];
  // Inner upper lip
  const upperInner = [78,191,80,81,82,13,312,311,310,415,308];
  // Inner lower lip
  const lowerInner = [308,324,318,402,317,14,87,178,88,95,78];

  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.globalAlpha = opacity;

  // Draw outer lip shape
  ctx.beginPath();
  [...upperOuter, ...lowerOuter].forEach((idx, i) => {
    const x = landmarks[idx].x * width;
    const y = landmarks[idx].y * height;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  // Draw inner lip (mouth opening) — cut out with destination-out
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  [...upperInner, ...lowerInner].forEach((idx, i) => {
    const x = landmarks[idx].x * width;
    const y = landmarks[idx].y * height;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = "rgba(0,0,0,1)";
  ctx.fill();

  ctx.restore();
}

// ════════════════════════════════════════
//  BLUSH FILTER
//  Soft radial gradient on cheeks
// ════════════════════════════════════════
function applyBlush(ctx, landmarks, width, height, color, opacity) {
  // Left cheek center — landmark 330
  // Right cheek center — landmark 101
  const cheeks = [
    landmarks[330], // left cheek
    landmarks[101], // right cheek
  ];

  cheeks.forEach((point) => {
    const x      = point.x * width;
    const y      = point.y * height;
    const radius = width * 0.09; // size of blush

    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0,   hexToRgba(color, opacity));
    gradient.addColorStop(0.5, hexToRgba(color, opacity * 0.5));
    gradient.addColorStop(1,   hexToRgba(color, 0));

    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.restore();
  });
}

// ════════════════════════════════════════
//  EYESHADOW FILTER
//  Covers upper eyelid area
// ════════════════════════════════════════
function applyEyeshadow(ctx, landmarks, width, height, color, opacity) {
  // Left eye upper lid landmarks
  const leftEye  = [362,382,381,380,374,373,390,249,263,466,388,387,386,385,384,398];
  // Right eye upper lid landmarks
  const rightEye = [33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246];

  [leftEye, rightEye].forEach((eyePoints) => {
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = opacity * 0.7;

    ctx.beginPath();
    eyePoints.forEach((idx, i) => {
      const x = landmarks[idx].x * width;
      const y = landmarks[idx].y * height;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  });
}

// ════════════════════════════════════════
//  FOUNDATION FILTER
//  Smooth skin tone overlay on full face
// ════════════════════════════════════════
function applyFoundation(ctx, landmarks, width, height, color, opacity) {
  // Face oval landmark indices
  const faceOval = [
    10,338,297,332,284,251,389,356,454,323,361,288,
    397,365,379,378,400,377,152,148,176,149,150,136,
    172,58,132,93,234,127,162,21,54,103,67,109,10
  ];

  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.globalAlpha = opacity * 0.35; // lighter for foundation

  ctx.beginPath();
  faceOval.forEach((idx, i) => {
    const x = landmarks[idx].x * width;
    const y = landmarks[idx].y * height;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

// ════════════════════════════════════════
//  UTILITY — hex color to rgba string
// ════════════════════════════════════════
function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}
