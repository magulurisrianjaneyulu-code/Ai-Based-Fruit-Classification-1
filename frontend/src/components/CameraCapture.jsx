import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, StopCircle, VideoOff } from 'lucide-react';

export default function CameraCapture({ onCapture, onError }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const nativeCameraInputRef = useRef(null);

  const [isActive, setIsActive] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [facingMode, setFacingMode] = useState('environment');
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false);
  const [cameraError, setCameraError] = useState('');

  const stopCameraTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop();
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCameraTracks();
    };
  }, [stopCameraTracks]);

  const refreshCameraCount = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = devices.filter((d) => d.kind === 'videoinput');
      setHasMultipleCameras(videoInputs.length > 1);
    } catch {
      // Ignore device enumeration restrictions on older browsers
    }
  }, []);

  const startCamera = useCallback(
    async (requestedFacing = facingMode) => {
      setCameraError('');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        const msg =
          'Live webcam preview requires HTTPS or localhost. On mobile, you can still use "Device Camera" below.';
        setCameraError(msg);
        onError?.(msg);
        return;
      }

      setIsStarting(true);
      stopCameraTracks();

      try {
        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: requestedFacing },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          });
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }

        streamRef.current = stream;
        // Reveal video element before play() so Android Chrome initializes video frames properly
        setIsActive(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        await refreshCameraCount();
      } catch (err) {
        stopCameraTracks();
        let friendly = 'Unable to access camera. Please check browser permissions.';
        if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
          friendly =
            'Camera permission was denied. Allow camera access in your browser settings or use Device Camera below.';
        } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
          friendly = 'No camera device was detected on this computer or phone.';
        } else if (err?.name === 'NotReadableError') {
          friendly = 'Camera is currently in use by another application.';
        }
        setCameraError(friendly);
        onError?.(friendly);
      } finally {
        setIsStarting(false);
      }
    },
    [facingMode, onError, refreshCameraCount, stopCameraTracks]
  );

  const handleSwitchCamera = async () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    if (isActive) {
      await startCamera(next);
    }
  };

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !isActive) return;

    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setCameraError('Unable to initialize image capture canvas.');
      return;
    }
    ctx.drawImage(video, 0, 0, width, height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setCameraError('Failed to capture image frame from camera.');
          return;
        }
        const file = new File([blob], `camera-capture-${Date.now()}.jpg`, {
          type: 'image/jpeg',
        });
        stopCameraTracks();
        onCapture?.(file);
      },
      'image/jpeg',
      0.92
    );
  };

  const handleNativeCameraChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      stopCameraTracks();
      onCapture?.(file);
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-950 dark:border-white/10">
        <video
          ref={videoRef}
          playsInline
          autoPlay
          muted
          className={`aspect-video w-full object-cover ${
            isActive ? 'relative block' : 'pointer-events-none absolute inset-0 opacity-0'
          }`}
        />

        {!isActive && (
          <div className="relative z-10 flex aspect-video flex-col items-center justify-center p-6 text-center text-slate-300">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
              {cameraError ? <VideoOff className="h-7 w-7 text-rose-400" /> : <Camera className="h-7 w-7" />}
            </div>
            <p className="mt-3 text-sm font-medium text-white">
              {isStarting ? 'Starting camera...' : 'Live Camera Preview'}
            </p>
            <p className="mt-1 max-w-sm text-xs text-slate-400">
              {cameraError ||
                'Capture a fruit photo directly using your webcam or mobile camera on localhost/HTTPS.'}
            </p>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />
      <input
        ref={nativeCameraInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        capture="environment"
        onChange={handleNativeCameraChange}
        className="hidden"
      />

      <div className="flex flex-wrap items-center gap-2.5">
        {!isActive ? (
          <>
            <button
              type="button"
              onClick={() => startCamera(facingMode)}
              disabled={isStarting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-glow-green transition hover:opacity-95 disabled:opacity-60"
            >
              <Camera className="h-4 w-4" />
              {isStarting ? 'Connecting...' : 'Start Camera'}
            </button>

            <button
              type="button"
              onClick={() => nativeCameraInputRef.current?.click()}
              className="glass-card inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-emerald-400/50 dark:text-slate-200"
            >
              <Camera className="h-4 w-4 text-orange-500" />
              Device Camera
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={handleCapturePhoto}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-lime-500 px-4 py-2.5 text-sm font-semibold text-white shadow-glow-green transition hover:opacity-95"
            >
              <Camera className="h-4 w-4" />
              Capture Photo
            </button>

            {hasMultipleCameras && (
              <button
                type="button"
                onClick={handleSwitchCamera}
                className="glass-card inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-emerald-400/50 dark:text-slate-200"
              >
                <RefreshCw className="h-4 w-4" />
                Switch ({facingMode === 'environment' ? 'Rear' : 'Front'})
              </button>
            )}

            <button
              type="button"
              onClick={stopCameraTracks}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm font-medium text-rose-500 transition hover:bg-rose-500/20"
            >
              <StopCircle className="h-4 w-4" />
              Stop Camera
            </button>
          </>
        )}
      </div>
    </div>
  );
}
