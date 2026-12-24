import { useRef, useState, useCallback } from "react";

export default function useCamera() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [status, setStatus] = useState("idle");
  const [error, setError]   = useState(null);

  const startCamera = useCallback(async () => {
    setStatus("requesting");
    setError(null);

    const getUserMedia = navigator.mediaDevices?.getUserMedia?.bind(
      navigator.mediaDevices
    );
    if (!getUserMedia) {
      setStatus("error");
      setError(
        window.isSecureContext
          ? "Camera access is unavailable in this browser. Try the latest version of Chrome, Edge, or Safari."
          : "Camera access requires a secure connection. On this computer, open http://localhost:3000. To use another device, the app must be served over HTTPS."
      );
      return;
    }

    try {
      const mediaStream = await getUserMedia({
        video: {
          width:      { ideal: 1280 },
          height:     { ideal: 720  },
          facingMode: "user",
        },
        audio: false,
      });

      streamRef.current = mediaStream;

      // Wait for videoRef to be available in DOM
      const attachStream = () => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current
              .play()
              .then(() => setStatus("granted"))
              .catch((e) => {
                setStatus("error");
                setError("Could not play video: " + e.message);
              });
          };
        } else {
          // Retry after short delay if ref not ready yet
          setTimeout(attachStream, 100);
        }
      };

      attachStream();

    } catch (err) {
      console.error("Camera error:", err.name, err.message);
      if (
        err.name === "NotAllowedError" ||
        err.name === "PermissionDeniedError"
      ) {
        setStatus("denied");
        setError("Camera permission denied. Please allow and try again.");
      } else if (
        err.name === "NotFoundError" ||
        err.name === "DevicesNotFoundError"
      ) {
        setStatus("error");
        setError("No camera found on this device.");
      } else if (err.name === "NotReadableError") {
        setStatus("error");
        setError("Camera is in use by another app. Close it and retry.");
      } else {
        // Fallback — try without constraints
        try {
          const fallback = await getUserMedia({
            video: true,
            audio: false,
          });
          streamRef.current = fallback;
          const attachFallback = () => {
            if (videoRef.current) {
              videoRef.current.srcObject = fallback;
              videoRef.current.onloadedmetadata = () => {
                videoRef.current.play().then(() => setStatus("granted"));
              };
            } else {
              setTimeout(attachFallback, 100);
            }
          };
          attachFallback();
        } catch (e2) {
          setStatus("error");
          setError("Camera error: " + e2.message);
        }
      }
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStatus("idle");
    setError(null);
  }, []);

  return { videoRef, status, error, startCamera, stopCamera };
}
