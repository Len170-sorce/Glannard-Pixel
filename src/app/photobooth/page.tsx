'use client';

import { useState, useEffect, useRef } from 'react';
import { Camera as CameraIcon, Sparkles, ArrowRight, Download, Trash2, ChevronRight, Play, Smile } from 'lucide-react';
import { Navbar } from '@/components/navigation/Navbar';
import { Footer } from '@/components/shared/Footer';
import { useCamera } from '@/hooks/useCamera';
import { composePhotoStrip, PhotoFilter, StickerType, drawPicnicTheme, drawBeachTheme, drawWavyRect, drawFrameDecorations, drawCottonCandyCheck, drawPolkaDotTheme, drawFilmMarkings } from '@/lib/image-processing';
import { useToast } from '@/components/shared/Toast';
import { motion, AnimatePresence } from 'framer-motion';


interface Frame {
  id: string;
  name: string;
  category: string;
  previewImage: string;
  overlayImage: string; // JSON string
}

function FramePreview({ frame }: { frame: Frame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let config;
    try {
      config = JSON.parse(frame.overlayImage);
    } catch (e) {
      return;
    }
    const layout = config.layout || 'vertical-4';
    const numberOfPhotos = layout === 'horizontal-3' ? 3 : 4;

    // Determine canvas full dimensions matching composePhotoStrip logic
    let fullWidth = 800;
    let fullHeight = 2300;
    const borderWidth = config.borderWidth || 24;
    const gap = config.gap || 16;
    const footerHeight = 160;
    const imageWidth = 800 - borderWidth * 2;
    const imageHeight = Math.round(imageWidth * (2 / 3));

    if (layout === 'vertical-4') {
      fullWidth = 800;
      fullHeight = borderWidth + (imageHeight * 4) + (gap * 3) + footerHeight + borderWidth;
    } else if (layout === 'horizontal-3' || layout === 'horizontal-2x2') {
      fullWidth = 1200;
      fullHeight = 800;
    } else if (layout === 'staggered-horizontal-2x2') {
      fullWidth = 1200;
      fullHeight = 800;
    } else if (layout === 'staggered-vertical-4') {
      fullWidth = 800;
      fullHeight = 1200;
    }

    // Fixed preview width
    const previewWidth = 200;
    const scale = previewWidth / fullWidth;
    const previewHeight = Math.round(fullHeight * scale);

    canvas.width = previewWidth;
    canvas.height = previewHeight;

    ctx.save();
    ctx.scale(scale, scale);

    // Draw background
    if (config.backgroundTheme === 'picnic') {
      drawPicnicTheme(ctx, fullWidth, fullHeight, layout);
    } else if (config.backgroundTheme === 'beach') {
      drawBeachTheme(ctx, fullWidth, fullHeight, layout);
    } else if (config.backgroundTheme === 'cotton-candy') {
      drawCottonCandyCheck(ctx, fullWidth, fullHeight);
    } else if (config.backgroundTheme === 'polka-dot') {
      drawPolkaDotTheme(ctx, fullWidth, fullHeight, config.textColor);
    } else if (config.backgroundTheme === 'film-dark') {
      ctx.fillStyle = '#18181B';
      ctx.fillRect(0, 0, fullWidth, fullHeight);
      drawFilmMarkings(ctx, fullWidth, fullHeight, true);
    } else if (config.backgroundTheme === 'film-light') {
      ctx.fillStyle = '#FDFDFD';
      ctx.fillRect(0, 0, fullWidth, fullHeight);
      drawFilmMarkings(ctx, fullWidth, fullHeight, false);
    } else {
      ctx.fillStyle = config.backgroundColor;
      ctx.fillRect(0, 0, fullWidth, fullHeight);
    }

    if (layout === 'vertical-4' && config.decoration && config.decoration !== 'none') {
      drawFrameDecorations(ctx, config.decoration, fullWidth, fullHeight, borderWidth);
    }

    // Photo placeholder boxes
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.10)';
    ctx.lineWidth = 3;

    // Compute photo slot dimensions for each layout
    let photoWidth = 0;
    let photoHeight = 0;
    if (layout === 'vertical-4') {
      photoWidth = fullWidth - borderWidth * 2;
      photoHeight = imageHeight;
    } else if (layout === 'horizontal-3') {
      photoWidth = Math.round((fullWidth - borderWidth * 2 - gap * 2) / 3);
      photoHeight = fullHeight - borderWidth * 2 - footerHeight;
    } else if (layout === 'horizontal-2x2') {
      const rightBarWidth = 260;
      photoWidth = Math.round((fullWidth - borderWidth - rightBarWidth - gap) / 2);
      photoHeight = Math.round((fullHeight - borderWidth * 2 - gap) / 2);
    } else if (layout === 'staggered-horizontal-2x2') {
      photoWidth = 464;
      photoHeight = 348;
    } else if (layout === 'staggered-vertical-4') {
      photoWidth = 330;
      photoHeight = 440;
    }

    for (let i = 0; i < numberOfPhotos; i++) {
      let x = borderWidth;
      let y = borderWidth;

      if (layout === 'vertical-4') {
        x = borderWidth;
        y = borderWidth + i * (photoHeight + gap);
      } else if (layout === 'horizontal-3') {
        x = borderWidth + i * (photoWidth + gap);
        y = borderWidth;
      } else if (layout === 'horizontal-2x2') {
        const col = i % 2;
        const row = Math.floor(i / 2);
        x = borderWidth + col * (photoWidth + gap);
        y = borderWidth + row * (photoHeight + gap);
      } else if (layout === 'staggered-horizontal-2x2') {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const shiftOffset = 100;
        x = borderWidth + col * (photoWidth + gap) + row * shiftOffset;
        y = borderWidth + row * (photoHeight + gap);
      } else if (layout === 'staggered-vertical-4') {
        if (i === 0)      { x = 50;  y = 100; }
        else if (i === 1) { x = 420; y = 220; }
        else if (i === 2) { x = 50;  y = 580; }
        else              { x = 420; y = 700; }
      }

      ctx.save();
      if (config.backgroundTheme === 'beach') {
        drawWavyRect(ctx, x, y, photoWidth, photoHeight, 8, 4);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 5;
        ctx.stroke();
      } else {
        const radius = 8;
        ctx.beginPath();
        ctx.roundRect(x, y, photoWidth, photoHeight, radius);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw Footer / Branding text
    ctx.save();
    if (layout === 'horizontal-2x2' || layout === 'staggered-horizontal-2x2') {
      const rightBarWidth = layout === 'staggered-horizontal-2x2' ? 0 : 260;
      if (rightBarWidth > 0) {
        const cx = fullWidth - rightBarWidth / 2;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = config.textColor;
        ctx.font = 'bold 28px "Outfit", "Inter", sans-serif';
        ctx.fillText('Glannard', cx, 170);
        ctx.fillText('Pixel', cx, 215);
        ctx.font = 'normal 14px "Inter", sans-serif';
        ctx.fillStyle = config.textColor + 'CC';
        ctx.fillText('STUDIO BOOTH', cx, 255);
        ctx.textAlign = 'right';
        ctx.fillStyle = config.textColor + 'B3';
        ctx.font = 'normal 14px "Inter", sans-serif';
        ctx.fillText('네컷에 담긴 특별한 하루', fullWidth - rightBarWidth - gap, fullHeight - borderWidth / 2);
      } else {
        // staggered-horizontal-2x2 bottom center branding
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = config.textColor;
        ctx.font = 'bold 30px "Outfit", "Inter", sans-serif';
        ctx.fillText(config.logoText, fullWidth / 2, fullHeight - 44);
        ctx.font = 'normal 16px "Inter", sans-serif';
        ctx.fillStyle = config.textColor + 'CC';
        ctx.fillText(config.tagline, fullWidth / 2, fullHeight - 18);
      }
    } else {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = config.textColor;
      let centerY = fullHeight - footerHeight / 2;
      if (layout === 'vertical-4') {
        centerY = borderWidth + (photoHeight * 4) + (gap * 3) + (footerHeight / 2);
      } else if (layout === 'staggered-vertical-4') {
        centerY = fullHeight - 70;
      } else {
        // horizontal-3
        ctx.font = 'normal 14px "Inter", sans-serif';
        ctx.fillStyle = config.textColor + 'B3';
        ctx.fillText('네컷에 담긴 특별한 하루', fullWidth / 2, borderWidth / 2);
      }
      ctx.font = 'bold 36px "Outfit", "Inter", sans-serif';
      ctx.fillText(config.logoText, fullWidth / 2, centerY - 22);
      ctx.font = 'normal 18px "Inter", sans-serif';
      ctx.fillStyle = config.textColor + 'CC';
      ctx.fillText(config.tagline, fullWidth / 2, centerY + 22);
    }
    ctx.restore();

    ctx.restore();
  }, [frame]);

  return (
    <div className="flex items-center justify-center w-full h-full p-1 bg-white/20 dark:bg-black/20 rounded-lg overflow-hidden">
      <canvas
        ref={canvasRef}
        className="max-w-full max-h-full object-contain rounded shadow-sm"
      />
    </div>
  );
}

export default function PhotoBoothPage() {
  const { showToast } = useToast();

  // Step states: 'frame' | 'camera' | 'preview'
  const [step, setStep] = useState<'frame' | 'camera' | 'preview'>('frame');
  const [frames, setFrames] = useState<Frame[]>([]);
  const [selectedFrame, setSelectedFrame] = useState<Frame | null>(null);
  
  // Camera state
  const camera = useCamera();
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [activeStickers, setActiveStickers] = useState<string[]>(['none', 'none', 'none', 'none']);
  const [currentSticker, setCurrentSticker] = useState<StickerType>('none');
  
  // Face detector states
  const [detector, setDetector] = useState<any>(null);
  const [liveFace, setLiveFace] = useState<any>(null);
  const [faceDetections, setFaceDetections] = useState<(any | null)[]>([null, null, null, null]);
  const [detectorLoading, setDetectorLoading] = useState(true);
  const [smoothSkin, setSmoothSkin] = useState(true);

  // Sequenced Capture variables
  const [isCapturingSession, setIsCapturingSession] = useState(false);
  const [currentCaptureIndex, setCurrentCaptureIndex] = useState<number | null>(null);
  const [waitingForReady, setWaitingForReady] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flash, setFlash] = useState(false);

  // Preview options
  const [filter, setFilter] = useState<PhotoFilter>('normal');
  const [composedImageUrl, setComposedImageUrl] = useState<string | null>(null);

  const requestRef = useRef<number | null>(null);

  // Intercept and silence harmless console.error output from Emscripten / WebAssembly / TensorFlow Lite
  useEffect(() => {
    const originalConsoleError = console.error;
    console.error = (...args: any[]) => {
      const msg = args.join(' ');
      if (
        msg.includes('INFO:') ||
        msg.includes('TensorFlow') ||
        msg.includes('XNNPACK') ||
        msg.includes('delegate') ||
        msg.includes('wasm')
      ) {
        // Redirect to console.log so it does not trigger the Next.js dev overlay
        console.log('[WASM/TF Info Redirection]:', ...args);
        return;
      }
      originalConsoleError.apply(console, args);
    };

    return () => {
      console.error = originalConsoleError;
    };
  }, []);

  // 1. Fetch frame templates on mount
  useEffect(() => {
    const fetchFrames = async () => {
      try {
        const res = await fetch('/api/frames');
        if (res.ok) {
          const data = await res.json();
          setFrames(data);
          if (data.length > 0) {
            setSelectedFrame(data[0]); // default
          }
        }
      } catch (err) {
        console.error('Error fetching frames:', err);
      }
    };
    fetchFrames();
  }, []);

  // 2. Initialize MediaPipe FaceLandmarker on Client-Side
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const initDetector = async () => {
      try {
        setDetectorLoading(true);
        // Load Tasks-Vision ESM bundle from CDN via eval-free function wrapper
        const loadModule = new Function(
          'return import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/vision_bundle.mjs")'
        );
        const { FaceLandmarker, FilesetResolver } = await loadModule();

        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm"
        );

        const faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
            delegate: "GPU"
          },
          runningMode: "IMAGE", // Can detect on both video frames and static images
          numFaces: 1
        });

        setDetector(faceLandmarker);
        setDetectorLoading(false);
        console.log("MediaPipe FaceLandmarker loaded successfully!");
      } catch (err) {
        console.error("Error loading MediaPipe FaceLandmarker:", err);
        setDetectorLoading(false);
      }
    };

    initDetector();
  }, []);

  // 3. RequestAnimationFrame Loop for Live Face Tracking
  useEffect(() => {
    if (!detector || step !== 'camera' || !camera.stream) {
      setLiveFace(null);
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
        requestRef.current = null;
      }
      return;
    }

    const detectVideoFrame = () => {
      const video = camera.videoRef.current;
      if (video && video.readyState >= 2) {
        try {
          const result = detector.detect(video);
          if (result && result.faceLandmarks && result.faceLandmarks.length > 0) {
            setLiveFace(result.faceLandmarks[0]);
          } else {
            setLiveFace(null);
          }
        } catch (err) {
          // Suppress noise errors
        }
      }
      requestRef.current = requestAnimationFrame(detectVideoFrame);
    };

    requestRef.current = requestAnimationFrame(detectVideoFrame);

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
        requestRef.current = null;
      }
    };
  }, [detector, step, camera.stream]);

  // Handle step changes & camera management
  useEffect(() => {
    if (step === 'camera') {
      camera.startCamera();
    } else {
      camera.stopCamera();
    }
  }, [step]);

  // Compute current frame configuration
  const selectedFrameConfig = selectedFrame ? JSON.parse(selectedFrame.overlayImage) : null;
  const layout = selectedFrameConfig?.layout || 'vertical-4';
  const numberOfPhotos = layout === 'horizontal-3' ? 3 : 4;
  const isHorizontalLayout = layout === 'horizontal-2x2' || layout === 'horizontal-3' || layout === 'staggered-horizontal-2x2';

  // Start the step-by-step capture session
  const startCaptureSession = () => {
    if (isCapturingSession) return;
    setIsCapturingSession(true);
    setCapturedPhotos([]);
    setActiveStickers(Array(numberOfPhotos).fill('none'));
    setFaceDetections(Array(numberOfPhotos).fill(null));
    setCurrentCaptureIndex(0);
    setWaitingForReady(true);
    setCurrentSticker('none');
    showToast('Capture session started! Choose your filter and click Ready.', 'info');
  };

  // Helper: Run face detection on a snapped base64 photo
  const detectFaceOnSnappedPhoto = (base64Image: string): Promise<any> => {
    return new Promise((resolve) => {
      if (!detector) {
        resolve(null);
        return;
      }
      const img = new Image();
      img.src = base64Image;
      img.onload = () => {
        try {
          const result = detector.detect(img);
          if (result && result.faceLandmarks && result.faceLandmarks.length > 0) {
            resolve(result.faceLandmarks[0]);
          } else {
            resolve(null);
          }
        } catch (err) {
          console.error('Image face detection failed:', err);
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
    });
  };

  // Capture a single photo with 5-second countdown and face detection baking
  const captureSinglePhoto = async () => {
    if (currentCaptureIndex === null || !isCapturingSession) return;
    setWaitingForReady(false);

    // 3 seconds countdown
    for (let c = 3; c > 0; c--) {
      setCountdown(c);
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    setCountdown(null);

    // Flash feedback
    setFlash(true);
    setTimeout(() => setFlash(false), 300);

    // Snap photo
    try {
      const photo = camera.capturePhoto(true); // capture horizontally mirrored
      
      // Immediately run face detection on the captured static image
      const photoDetection = await detectFaceOnSnappedPhoto(photo);

      const newPhotos = [...capturedPhotos, photo];
      setCapturedPhotos(newPhotos);

      const newStickers = [...activeStickers];
      newStickers[currentCaptureIndex] = currentSticker;
      setActiveStickers(newStickers);

      const newDetections = [...faceDetections];
      newDetections[currentCaptureIndex] = photoDetection;
      setFaceDetections(newDetections);

      if (currentCaptureIndex < numberOfPhotos - 1) {
        // Move to next pose
        setCurrentCaptureIndex(currentCaptureIndex + 1);
        setWaitingForReady(true);
        setCurrentSticker('none'); // Reset filter choice for next pose
        showToast(`Photo ${currentCaptureIndex + 1} captured! Prepare for pose ${currentCaptureIndex + 2}.`, 'success');
      } else {
        // Finished all captures
        setIsCapturingSession(false);
        setCurrentCaptureIndex(null);
        setStep('preview');
        showToast(`All ${numberOfPhotos} photos captured! Composing your strip...`, 'success');
      }
    } catch (err) {
      console.error('Capture failed:', err);
      showToast('Failed to capture photo. Please try again.', 'error');
      setWaitingForReady(true);
    }
  };

  // Re-compose the strip when photos, frame config, or filter changes
  useEffect(() => {
    if (step === 'preview' && capturedPhotos.length === numberOfPhotos && selectedFrame) {
      const renderStrip = async () => {
        try {
          const config = JSON.parse(selectedFrame.overlayImage);
          const stripUrl = await composePhotoStrip(
            capturedPhotos,
            config,
            filter,
            undefined,
            activeStickers,
            faceDetections,
            smoothSkin,
            false
          );
          setComposedImageUrl(stripUrl);
        } catch (err) {
          console.error('Rendering error:', err);
          showToast('Failed to compose photo strip.', 'error');
        }
      };
      renderStrip();
    }
  }, [step, capturedPhotos, selectedFrame, filter, activeStickers, faceDetections, smoothSkin, numberOfPhotos]);

  // Download composed image locally
  const downloadImage = () => {
    if (!composedImageUrl) return;
    const link = document.createElement('a');
    link.download = `glannard-pixel-${Date.now()}.png`;
    link.href = composedImageUrl;
    link.click();
    showToast('Downloading photo strip...', 'success');
  };

  const stickerOptions = [
    { type: 'none', label: 'None', emoji: '❌' },
    { type: 'shades', label: 'Shades', emoji: '🕶️' },
    { type: 'dog', label: 'Dog Face', emoji: '🐶' },
    { type: 'cat', label: 'Cat Ears', emoji: '🐱' },
    { type: 'heart-crown', label: 'Heart Crown', emoji: '👑' },
    { type: 'rabbit', label: 'Rabbit Ears', emoji: '🐰' },
    { type: 'angel', label: 'Angel Halo', emoji: '😇' },
    { type: 'devil', label: 'Devil Horns', emoji: '😈' },
    { type: 'mustache', label: 'Mustache', emoji: '👨' },
    { type: 'blushing-star', label: 'Blushing Stars', emoji: '✨' },
  ];

  // Calculate coordinates for the live sticker overlay based on 468 landmarks
  const getLiveStickerStyle = () => {
    if (!liveFace || liveFace.length < 150) return null;

    const rEye = liveFace[33]; // Right outer eye corner
    const lEye = liveFace[263]; // Left outer eye corner
    const nose = liveFace[4];
    const forehead = liveFace[10];
    const mouth = liveFace[164] || liveFace[0];
    const leftCheek = liveFace[280];
    const rightCheek = liveFace[50];
    const templeL = liveFace[297];
    const templeR = liveFace[67];

    const rx = rEye.x * 100;
    const ry = rEye.y * 100;
    const lx = lEye.x * 100;
    const ly = lEye.y * 100;

    // Midpoint between eyes
    const cx = (rx + lx) / 2;
    const cy = (ry + ly) / 2;

    // Distance between eyes (defines scale)
    const dx = lx - rx;
    const dy = ly - ry;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // Tilt angle in degrees
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);

    return {
      cx,
      cy,
      distance,
      angle,
      noseX: nose.x * 100,
      noseY: nose.y * 100,
      foreheadX: forehead.x * 100,
      foreheadY: forehead.y * 100,
      mouthX: mouth.x * 100,
      mouthY: mouth.y * 100,
      leftCheekX: leftCheek.x * 100,
      leftCheekY: leftCheek.y * 100,
      rightCheekX: rightCheek.x * 100,
      rightCheekY: rightCheek.y * 100,
      templeLX: templeL.x * 100,
      templeLY: templeL.y * 100,
      templeRX: templeR.x * 100,
      templeRY: templeR.y * 100
    };
  };



  const liveStickerStyle = getLiveStickerStyle();

  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col items-center">
        
        {/* Progress Stepper */}
        <div className="w-full max-w-3xl flex justify-between items-center mb-8 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <span className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold ${
              step === 'frame' ? 'bg-primary text-white' : 'bg-primary/10 text-primary'
            }`}>1</span>
            <span className={`text-sm font-bold ${step === 'frame' ? 'text-primary' : 'text-slate-400'}`}>Frame Theme</span>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-300" />
          <div className="flex items-center gap-2">
            <span className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold ${
              step === 'camera' ? 'bg-primary text-white' : step === 'preview' ? 'bg-primary/10 text-primary' : 'bg-slate-100 dark:bg-slate-850 text-slate-400'
            }`}>2</span>
            <span className={`text-sm font-bold ${step === 'camera' ? 'text-primary' : 'text-slate-400'}`}>Sequential Capture</span>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-300" />
          <div className="flex items-center gap-2">
            <span className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold ${
              step === 'preview' ? 'bg-primary text-white' : 'bg-slate-100 dark:bg-slate-850 text-slate-400'
            }`}>3</span>
            <span className={`text-sm font-bold ${step === 'preview' ? 'text-primary' : 'text-slate-400'}`}>Preview & Share</span>
          </div>
        </div>

        {/* STEP 1: FRAME SELECTION */}
        <AnimatePresence mode="wait">
          {step === 'frame' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="w-full space-y-6"
            >
              <div className="text-center max-w-md mx-auto space-y-2">
                <h1 className="text-2xl sm:text-3xl font-outfit font-extrabold tracking-tight">Select Frame Theme</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">Choose a border background color and decorative theme for your vertical strip.</p>
              </div>

              {/* Grid of frames */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                {frames.map((frame) => {
                  const isSelected = selectedFrame?.id === frame.id;
                  const config = JSON.parse(frame.overlayImage);
                  return (
                    <button
                      key={frame.id}
                      onClick={() => setSelectedFrame(frame)}
                      className={`group p-4 bg-slate-50 dark:bg-slate-900/40 border-2 rounded-2xl flex flex-col items-center justify-between gap-4 transition-all hover:scale-[1.02] cursor-pointer ${
                        isSelected
                          ? 'border-primary ring-4 ring-primary/10 bg-white dark:bg-slate-900'
                          : 'border-slate-100 dark:border-slate-800 hover:border-slate-200'
                      }`}
                    >
                      {/* Visual swatch simulating a strip preview */}
                      <div className="w-full aspect-[3/4] rounded-xl flex items-center justify-center overflow-hidden border border-black/5 shadow-inner bg-slate-100/40 dark:bg-slate-950/20 p-1">
                        <FramePreview frame={frame} />
                      </div>
                      
                      <div className="text-center w-full">
                        <p className="font-bold text-sm truncate">{frame.name}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {config.layout === 'horizontal-3' ? '3-Shot Strip • ' : config.layout === 'horizontal-2x2' ? '2x2 Grid • ' : ''}
                          {config.decoration && config.decoration !== 'none' ? `${config.decoration} Decor` : `${frame.category} Edition`}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-center pt-4">
                <button
                  onClick={() => setStep('camera')}
                  disabled={!selectedFrame}
                  className="flex items-center gap-2 py-3.5 px-8 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold shadow-md shadow-primary/15 disabled:opacity-50 transition-all cursor-pointer"
                >
                  Proceed to Camera
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: CAMERA CAPTURE */}
          {step === 'camera' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="w-full max-w-4xl flex flex-col md:flex-row gap-8 items-center md:items-start"
            >
              {/* Camera Preview Area */}
              <div className="flex-1 w-full bg-slate-950 rounded-3xl overflow-hidden aspect-[4/3] border-4 border-slate-100 dark:border-slate-800 shadow-xl relative">
                {/* Mirroring class applied standardly for front camera preview */}
                <video
                  ref={camera.videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover -scale-x-100"
                />

                {/* Live Face-Tracking SVG Overlays (Mirrored along with the video for 100% perfect tracking) */}
                {liveStickerStyle && currentSticker !== 'none' && (
                  <svg className="absolute inset-0 w-full h-full pointer-events-none -scale-x-100 z-20" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="live-shades-lens" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FF007F" stopOpacity="0.85"/>
                        <stop offset="50%" stopColor="#7B2CBF" stopOpacity="0.9"/>
                        <stop offset="100%" stopColor="#00F0FF" stopOpacity="0.85"/>
                      </linearGradient>
                      <linearGradient id="live-gold-halo" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FDE047" />
                        <stop offset="50%" stopColor="#EAB308" />
                        <stop offset="100%" stopColor="#FEF08A" />
                      </linearGradient>
                      <filter id="live-glow-crown" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="3.5" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                      </filter>
                      <filter id="live-shades-shadow" x="-10%" y="-10%" width="120%" height="120%">
                        <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000" floodOpacity="0.45"/>
                      </filter>
                    </defs>
                    
                    {/* Shades (Sunglasses) - Centered at eyes corners and offset down slightly */}
                    {currentSticker === 'shades' && (
                      <g
                        transform={`translate(${liveStickerStyle.cx}, ${liveStickerStyle.cy + liveStickerStyle.distance * 0.05}) rotate(${-liveStickerStyle.angle}) scale(${liveStickerStyle.distance * 0.011}) translate(-100, -33)`}
                        filter="url(#live-shades-shadow)"
                      >
                        {/* Left Lens frame */}
                        <path d="M15 12 L85 12 Q95 12 92 24 L82 48 Q78 54 68 54 L28 54 Q18 54 14 48 L8 24 Q5 12 15 12 Z" fill="url(#live-shades-lens)" stroke="#FFFFFF" strokeWidth="2"/>
                        {/* Right Lens frame */}
                        <path d="M185 12 L115 12 Q105 12 108 24 L118 48 Q122 54 132 54 L172 54 Q182 54 186 48 L192 24 Q195 12 185 12 Z" fill="url(#live-shades-lens)" stroke="#FFFFFF" strokeWidth="2"/>
                        {/* Bridge */}
                        <path d="M85 22 Q100 14 115 22" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round"/>
                        {/* Neon Frame Glow Trim */}
                        <path d="M18 15 L82 15 Q88 15 86 24 L78 45 Q75 50 66 50 L34 50 Q25 50 22 45 L14 24 Q12 15 18 15 Z" fill="none" stroke="#F472B6" strokeWidth="1.5" opacity="0.8"/>
                        <path d="M182 15 L118 15 Q112 15 114 24 L122 45 Q125 50 134 50 L166 50 Q175 50 178 45 L186 24 Q188 15 182 15 Z" fill="none" stroke="#F472B6" strokeWidth="1.5" opacity="0.8"/>
                        {/* Lens Reflections */}
                        <path d="M22 20 Q50 16 78 20" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.75"/>
                        <path d="M122 20 Q150 16 178 20" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.75"/>
                        <ellipse cx="26" cy="36" rx="2.5" ry="6" transform="rotate(-15, 26, 36)" fill="#FFFFFF" opacity="0.5"/>
                        <ellipse cx="126" cy="36" rx="2.5" ry="6" transform="rotate(-15, 126, 36)" fill="#FFFFFF" opacity="0.5"/>
                      </g>
                    )}

                    {/* Dog Snout and Ears (Ears track forehead, snout tracks nose tip) */}
                    {currentSticker === 'dog' && (
                      <>
                        {/* Ears centered above head top */}
                        <g
                          transform={`translate(${liveStickerStyle.foreheadX}, ${liveStickerStyle.foreheadY}) rotate(${-liveStickerStyle.angle}) scale(${liveStickerStyle.distance * 0.014}) translate(-100, -35)`}
                        >
                          {/* Left Floppy Ear */}
                          <path d="M20 50 C5 20, 50 5, 45 40 C40 65, 50 95, 30 105 C15 112, 10 85, 20 50 Z" fill="#854D0E" stroke="#451A03" strokeWidth="2"/>
                          <path d="M22 55 C12 35, 40 20, 36 43 C32 60, 42 80, 28 88 C18 92, 16 75, 22 55 Z" fill="#FDA4AF" opacity="0.85"/>
                          {/* Right Floppy Ear (shifted to align on 200px width base) */}
                          <g transform="translate(115, 0)">
                            <path d="M35 50 C50 20, 5 5, 10 40 C15 65, 5 95, 25 105 C40 112, 45 85, 35 50 Z" fill="#854D0E" stroke="#451A03" strokeWidth="2"/>
                            <path d="M33 55 C43 35, 15 20, 19 43 C23 60, 13 80, 27 88 C37 92, 39 75, 33 55 Z" fill="#FDA4AF" opacity="0.85"/>
                          </g>
                        </g>
                        
                        {/* Snout centered on Nose Tip exactly */}
                        <g
                          transform={`translate(${liveStickerStyle.noseX}, ${liveStickerStyle.noseY + liveStickerStyle.distance * 0.03}) rotate(${-liveStickerStyle.angle}) scale(${liveStickerStyle.distance * 0.0075}) translate(-100, -100)`}
                        >
                          {/* Snout Mound */}
                          <ellipse cx="100" cy="104" rx="26" ry="18" fill="#FAFAFA" stroke="#E4E4E7" strokeWidth="2"/>
                          <circle cx="94" cy="106" r="1" fill="#D4D4D8"/>
                          <circle cx="106" cy="106" r="1" fill="#D4D4D8"/>
                          {/* Dog Nose */}
                          <path d="M88 100 C88 100, 100 94, 112 100 C115 105, 109 113, 100 113 C91 113, 85 105, 88 100 Z" fill="#18181B"/>
                          <ellipse cx="96" cy="103" rx="3" ry="1.5" fill="#FFFFFF" opacity="0.6"/>
                          {/* Tongue sticking out */}
                          <path d="M94 114 C94 114, 94 128, 100 128 C106 128, 106 114, 100 114 Z" fill="#F43F5E"/>
                          <line x1="100" y1="108" x2="100" y2="121" stroke="#A1A1AA" strokeWidth="1.5"/>
                        </g>
                      </>
                    )}

                    {/* Cat Ears and Whiskers (Ears track forehead, whiskers track nose tip) */}
                    {currentSticker === 'cat' && (
                      <>
                        {/* Ears centered above head top */}
                        <g
                          transform={`translate(${liveStickerStyle.foreheadX}, ${liveStickerStyle.foreheadY}) rotate(${-liveStickerStyle.angle}) scale(${liveStickerStyle.distance * 0.0125}) translate(-100, -32)`}
                        >
                          {/* Left Pointy Cat Ear */}
                          <path d="M30 45 L5 12 Q2 8 6 10 L45 35 Z" fill="#475569" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round"/>
                          <path d="M28 40 L12 20 Q10 18 12 19 L38 32 Z" fill="#FDA4AF"/>
                          {/* Right Pointy Cat Ear (shifted to align on 200px width base) */}
                          <g transform="translate(120, 0)">
                            <path d="M20 45 L45 12 Q48 8 44 10 L5 35 Z" fill="#475569" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round"/>
                            <path d="M22 40 L38 20 Q40 18 38 19 L12 32 Z" fill="#FDA4AF"/>
                          </g>
                        </g>
                        
                        {/* Whiskers & Nose centered on Nose Tip */}
                        <g
                          transform={`translate(${liveStickerStyle.noseX}, ${liveStickerStyle.noseY}) rotate(${-liveStickerStyle.angle}) scale(${liveStickerStyle.distance * 0.0115}) translate(-100, -85)`}
                        >
                          {/* Tiny Pink Nose */}
                          <path d="M94 81 Q100 76 106 81 Q108 86 100 89 Q92 86 94 81 Z" fill="#FB7185"/>
                          {/* Left Whiskers */}
                          <line x1="88" y1="85" x2="48" y2="77" stroke="#F1F5F9" strokeWidth="2.5" strokeLinecap="round"/>
                          <line x1="88" y1="87" x2="44" y2="87" stroke="#F1F5F9" strokeWidth="2.5" strokeLinecap="round"/>
                          <line x1="88" y1="89" x2="48" y2="97" stroke="#F1F5F9" strokeWidth="2.5" strokeLinecap="round"/>
                          {/* Right Whiskers */}
                          <line x1="112" y1="85" x2="152" y2="77" stroke="#F1F5F9" strokeWidth="2.5" strokeLinecap="round"/>
                          <line x1="112" y1="87" x2="156" y2="87" stroke="#F1F5F9" strokeWidth="2.5" strokeLinecap="round"/>
                          <line x1="112" y1="89" x2="152" y2="97" stroke="#F1F5F9" strokeWidth="2.5" strokeLinecap="round"/>
                        </g>
                      </>
                    )}

                    {/* Heart Crown (Centered above forehead) */}
                    {currentSticker === 'heart-crown' && (
                      <g
                        transform={`translate(${liveStickerStyle.foreheadX}, ${liveStickerStyle.foreheadY}) rotate(${-liveStickerStyle.angle}) scale(${liveStickerStyle.distance * 0.012}) translate(-100, -70)`}
                      >
                        <path d="M30 52 Q100 70 170 52" fill="none" stroke="#FFE4E6" strokeWidth="3" strokeDasharray="1 6" filter="url(#live-glow-crown)"/>
                        {/* Left Heart */}
                        <g transform="translate(42, 32) scale(0.85)">
                          <path d="M12,5 C8,1.5 2,1.5 0,7 C-2,12 12,22 12,22 C12,22 26,12 24,7 C22,1.5 16,1.5 12,5 Z" fill="#FF007F" filter="url(#live-glow-crown)"/>
                        </g>
                        {/* Center Heart + Mini Crown */}
                        <g transform="translate(100, 22) scale(1.15)">
                          <path d="M12,5 C8,1.5 2,1.5 0,7 C-2,12 12,22 12,22 C12,22 26,12 24,7 C22,1.5 16,1.5 12,5 Z" fill="#FF007F" filter="url(#live-glow-crown)"/>
                          <text x="12" y="38" fontSize="11" fill="#FFFFFF" textAnchor="middle">👑</text>
                        </g>
                        {/* Right Heart */}
                        <g transform="translate(158, 32) scale(0.85)">
                          <path d="M12,5 C8,1.5 2,1.5 0,7 C-2,12 12,22 12,22 C12,22 26,12 24,7 C22,1.5 16,1.5 12,5 Z" fill="#FF007F" filter="url(#live-glow-crown)"/>
                        </g>
                        <text x="76" y="18" fontSize="12" fill="#FEF08A">✨</text>
                        <text x="124" y="18" fontSize="12" fill="#FEF08A">✨</text>
                      </g>
                    )}

                    {/* Rabbit Ears (Ears track forehead, nose tracks nose tip) */}
                    {currentSticker === 'rabbit' && (
                      <>
                        {/* Ears centered above head top */}
                        <g
                          transform={`translate(${liveStickerStyle.foreheadX}, ${liveStickerStyle.foreheadY}) rotate(${-liveStickerStyle.angle}) scale(${liveStickerStyle.distance * 0.01}) translate(-100, -140)`}
                        >
                          {/* Left Ear */}
                          <path d="M50 150 C30 90, 30 10, 55 10 C80 10, 80 90, 60 150 Z" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2.5"/>
                          <path d="M52 140 C38 95, 38 25, 55 25 C72 25, 72 95, 58 140 Z" fill="#FDA4AF" opacity="0.9"/>
                          {/* Right Ear (with cute fold!) */}
                          <g transform="translate(90, 0)">
                            <path d="M40 150 C20 90, 20 10, 45 10 C70 10, 70 90, 50 150 Z" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2.5"/>
                            <path d="M42 140 C28 95, 28 25, 45 25 C62 25, 62 95, 48 140 Z" fill="#FDA4AF" opacity="0.9"/>
                          </g>
                        </g>
                        {/* Pink Bunny Heart Nose on Nose Tip */}
                        <g
                          transform={`translate(${liveStickerStyle.noseX}, ${liveStickerStyle.noseY}) rotate(${-liveStickerStyle.angle}) scale(${liveStickerStyle.distance * 0.0075}) translate(-100, -100)`}
                        >
                          <path d="M100,94 C96,90.5 90,90.5 88,96 C86,101 100,111 100,111 C100,111 114,101 112,96 C110,90.5 104,90.5 100,94 Z" fill="#FB7185" />
                        </g>
                      </>
                    )}

                    {/* Angel Halo (Floating above head top) */}
                    {currentSticker === 'angel' && (
                      <g
                        transform={`translate(${liveStickerStyle.foreheadX}, ${liveStickerStyle.foreheadY - liveStickerStyle.distance * 0.7}) rotate(${-liveStickerStyle.angle})`}
                      >
                        {/* Halo Ring */}
                        <ellipse cx="0" cy="0" rx={liveStickerStyle.distance * 0.75} ry={liveStickerStyle.distance * 0.22} fill="none" stroke="url(#live-gold-halo)" strokeWidth={Math.max(3, liveStickerStyle.distance * 0.09)} filter="url(#live-glow-crown)"/>
                        <text x={-liveStickerStyle.distance * 0.7} y={-liveStickerStyle.distance * 0.15} fontSize={Math.round(liveStickerStyle.distance * 0.35)} fill="#FDE047">✨</text>
                        <text x={liveStickerStyle.distance * 0.7} y={-liveStickerStyle.distance * 0.15} fontSize={Math.round(liveStickerStyle.distance * 0.35)} fill="#FDE047">✨</text>
                      </g>
                    )}

                    {/* Devil Horns (Temples) */}
                    {currentSticker === 'devil' && (
                      <>
                        {/* Left temple horn */}
                        <g
                          transform={`translate(${liveStickerStyle.templeLX}, ${liveStickerStyle.templeLY}) rotate(${-liveStickerStyle.angle - 10}) scale(${liveStickerStyle.distance * 0.005})`}
                        >
                          <path d="M0 0 C-30 -40, -30 -90, -10 -95 C0 -80, 10 -30, 0 0 Z" fill="#DC2626" stroke="#FEE2E2" strokeWidth="2" filter="url(#live-glow-crown)" />
                        </g>
                        {/* Right temple horn */}
                        <g
                          transform={`translate(${liveStickerStyle.templeRX}, ${liveStickerStyle.templeRY}) rotate(${-liveStickerStyle.angle + 10}) scale(${liveStickerStyle.distance * 0.005})`}
                        >
                          <path d="M0 0 C30 -40, 30 -90, 10 -95 C0 -80, -10 -30, 0 0 Z" fill="#DC2626" stroke="#FEE2E2" strokeWidth="2" filter="url(#live-glow-crown)" />
                        </g>
                      </>
                    )}

                    {/* Mustache (Between Nose Tip & Mouth Center) */}
                    {currentSticker === 'mustache' && (
                      <g
                        transform={`translate(${(liveStickerStyle.noseX + liveStickerStyle.mouthX) / 2}, ${(liveStickerStyle.noseY + liveStickerStyle.mouthY) / 2}) rotate(${-liveStickerStyle.angle}) scale(${liveStickerStyle.distance * 0.0075}) translate(-50, -15)`}
                      >
                        <path d="M50,15 C45,10 30,10 10,20 C15,25 35,25 50,18 C65,25 85,25 90,20 C70,10 55,10 50,15 Z" fill="#18181B"/>
                      </g>
                    )}

                    {/* Blushing Stars (Cheeks) */}
                    {currentSticker === 'blushing-star' && (
                      <>
                        {/* Left cheek blush & star */}
                        <g transform={`translate(${liveStickerStyle.leftCheekX}, ${liveStickerStyle.leftCheekY}) rotate(${-liveStickerStyle.angle})`}>
                          <circle cx="0" cy="0" r={liveStickerStyle.distance * 0.3} fill="url(#live-blush)" />
                          <text x="0" y="0" fontSize={Math.round(liveStickerStyle.distance * 0.32)} fill="#FDE047" textAnchor="middle" dominantBaseline="middle" className="animate-pulse">⭐</text>
                        </g>
                        {/* Right cheek blush & star */}
                        <g transform={`translate(${liveStickerStyle.rightCheekX}, ${liveStickerStyle.rightCheekY}) rotate(${-liveStickerStyle.angle})`}>
                          <circle cx="0" cy="0" r={liveStickerStyle.distance * 0.3} fill="url(#live-blush)" />
                          <text x="0" y="0" fontSize={Math.round(liveStickerStyle.distance * 0.32)} fill="#FDE047" textAnchor="middle" dominantBaseline="middle" className="animate-pulse">⭐</text>
                        </g>
                      </>
                    )}

                  </svg>
                )}

                {/* Shutter Flash Effect */}
                {flash && <div className="absolute inset-0 bg-white animate-flash z-40 pointer-events-none" />}

                {/* Countdown Overlay (5 seconds) */}
                {countdown !== null && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 z-30 pointer-events-none">
                    <span className="text-white text-9xl font-black font-outfit animate-countdown">
                      {countdown}
                    </span>
                  </div>
                )}

                {/* Top Overlay HUD */}
                <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-20 pointer-events-none">
                  <span className="py-1 px-3 bg-black/60 backdrop-blur-sm text-white text-xs font-semibold rounded-full flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" /> Live Preview
                  </span>
                  
                  {detectorLoading ? (
                    <span className="py-1 px-3 bg-black/60 backdrop-blur-sm text-yellow-400 text-[10px] font-semibold rounded-full flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-yellow-400 animate-ping" /> Loading Face AI...
                    </span>
                  ) : detector ? (
                    <span className="py-1 px-3 bg-black/60 backdrop-blur-sm text-emerald-400 text-[10px] font-semibold rounded-full flex items-center gap-1">
                      <Sparkles className="h-3 w-3" /> Face Filters Active
                    </span>
                  ) : null}
                </div>

                {/* Camera Permission Denied Message */}
                {camera.permissionState === 'denied' && (
                  <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center p-6 text-center text-white space-y-4">
                    <CameraIcon className="h-12 w-12 text-rose-500 animate-bounce" />
                    <h3 className="font-bold text-lg">Camera Access Needed</h3>
                    <p className="text-sm text-slate-400 max-w-xs leading-relaxed">
                      {camera.error || 'Please enable camera permissions in your browser settings to take photo booth strips.'}
                    </p>
                    <button
                      onClick={() => camera.startCamera()}
                      className="py-2.5 px-6 rounded-xl bg-primary hover:bg-primary-dark font-semibold text-sm transition-colors"
                    >
                      Try Again
                    </button>
                  </div>
                )}
              </div>

              {/* Control Panel / Pose list */}
              <div className="w-full md:w-[320px] space-y-5 flex flex-col justify-between">
                
                {/* Capture Status Hud */}
                {!isCapturingSession ? (
                  <div className="p-5 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-2xl text-center space-y-3">
                    <Smile className="h-8 w-8 text-primary mx-auto" />
                    <h3 className="font-bold text-sm">Pose Capture Session</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Prepare {numberOfPhotos} poses. You can choose a custom face filter for each picture and trigger them when ready.
                    </p>
                    <button
                      onClick={startCaptureSession}
                      disabled={camera.permissionState !== 'granted'}
                      className="w-full py-3 px-4 bg-primary hover:bg-primary-dark text-white rounded-xl text-sm font-bold shadow-md shadow-primary/10 transition-all cursor-pointer"
                    >
                      Start Session
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    
                    {/* Active Capture index status */}
                    <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-2xl">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold uppercase tracking-wider text-primary">Capturing Pose</span>
                        <span className="text-sm font-bold text-slate-600 dark:text-slate-350">
                          {currentCaptureIndex !== null ? currentCaptureIndex + 1 : 0} / {numberOfPhotos}
                        </span>
                      </div>
                      
                      {/* Interactive sticker filters */}
                      <div className="mt-4 pt-3 border-t border-slate-200/50 dark:border-slate-800/50 space-y-2.5">
                        <label className="block text-xs font-semibold text-slate-500">
                          Choose Face Filter for Pose {currentCaptureIndex !== null ? currentCaptureIndex + 1 : 0}
                        </label>
                        <div className="grid grid-cols-5 gap-1">
                          {stickerOptions.map((opt) => (
                            <button
                              key={opt.type}
                              onClick={() => setCurrentSticker(opt.type as StickerType)}
                              disabled={!waitingForReady}
                              className={`py-2 px-0.5 rounded-lg flex flex-col items-center gap-1 border transition-all text-[10px] font-bold ${
                                currentSticker === opt.type
                                  ? 'bg-primary/15 border-primary text-primary'
                                  : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-850 hover:border-slate-300 disabled:opacity-40 cursor-pointer'
                              }`}
                              title={opt.label}
                            >
                              <span className="text-base leading-none">{opt.emoji}</span>
                              <span className="text-[8px] leading-none truncate max-w-full">{opt.label}</span>
                            </button>
                          ))}
                        </div>

                        {/* Real-time Beauty & Makeup Toggles */}
                        <div className="mt-3 pt-3 border-t border-slate-200/50 dark:border-slate-800/50 flex gap-4 justify-around text-[10px]">
                          <label className="flex items-center gap-1.5 font-bold cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={smoothSkin}
                              onChange={(e) => setSmoothSkin(e.target.checked)}
                              className="rounded text-primary focus:ring-primary border-slate-200 dark:border-slate-850 cursor-pointer"
                            />
                            ✨ Smooth Skin
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Progress grid */}
                    <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-2xl">
                      <h4 className="text-xs font-semibold text-slate-500 mb-2.5">Strip Poses</h4>
                      <div className="grid grid-cols-2 gap-3">
                        {[...Array(numberOfPhotos)].map((_, i) => {
                          const photo = capturedPhotos[i];
                          const sticker = activeStickers[i];
                          const stickerOpt = stickerOptions.find(o => o.type === sticker);
                          return (
                            <div key={i} className="aspect-[3/2] bg-slate-250 dark:bg-slate-800 rounded-lg overflow-hidden border border-black/5 relative flex items-center justify-center">
                              {photo ? (
                                <>
                                  <img src={photo} alt={`Pose ${i+1}`} className="w-full h-full object-cover" />
                                  {sticker && sticker !== 'none' && (
                                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-10 text-xl drop-shadow-md">
                                      {stickerOpt?.emoji}
                                    </div>
                                  )}
                                </>
                              ) : (
                                <span className="text-xs text-slate-400 font-bold">{i + 1}</span>
                              )}
                              {currentCaptureIndex === i && waitingForReady && (
                                <div className="absolute inset-0 bg-primary/20 border-2 border-primary rounded-lg flex items-center justify-center animate-pulse">
                                  <span className="text-[10px] font-black text-primary bg-white px-1.5 py-0.5 rounded shadow">NEXT</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Primary Trigger Buttons */}
                {isCapturingSession && (
                  <div className="space-y-3 pt-2">
                    {waitingForReady ? (
                      <button
                        onClick={captureSinglePhoto}
                        className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold shadow-lg shadow-primary/20 hover:scale-[1.01] transition-all cursor-pointer"
                      >
                        <Play className="h-5 w-5 fill-current" />
                        Ready for Pose {currentCaptureIndex !== null ? currentCaptureIndex + 1 : 0}
                      </button>
                    ) : (
                      <div className="w-full py-4 text-center bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 text-sm font-bold flex items-center justify-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
                        Countdown Running...
                      </div>
                    )}

                    <button
                      onClick={() => {
                        setIsCapturingSession(false);
                        setCurrentCaptureIndex(null);
                        setCapturedPhotos([]);
                        setStep('frame');
                      }}
                      className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
                    >
                      Cancel Session
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* STEP 3: PREVIEW & CUSTOMIZE */}
          {step === 'preview' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="w-full max-w-4xl flex flex-col md:flex-row gap-8 items-center md:items-start"
            >
              {/* Photo Strip Render Frame */}
              <div className="flex-1 flex justify-center w-full animate-fade-in">
                {composedImageUrl ? (
                  <div className={`w-full bg-slate-105 dark:bg-slate-900 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col items-center ${
                    isHorizontalLayout ? 'max-w-[480px]' : 'max-w-[280px]'
                  }`}>
                    <img
                      src={composedImageUrl}
                      alt="Glannard Pixel Strip"
                      className="w-full h-auto rounded-lg shadow-sm"
                    />
                  </div>
                ) : (
                  <div className={`w-full bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse flex items-center justify-center ${
                    isHorizontalLayout ? 'max-w-[480px] aspect-[3/2]' : 'w-[260px] aspect-[1/2.5]'
                  }`}>
                    <span className="text-slate-400 text-xs font-semibold">Generating strip...</span>
                  </div>
                )}
              </div>

              {/* Customization Controls */}
              <div className="w-full md:w-[320px] space-y-6">
                {/* Filters */}
                <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-2xl space-y-3">
                  <h3 className="font-bold text-sm flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-primary" /> Apply Filter
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {(['normal', 'grayscale', 'sepia', 'vintage', 'bright', 'warm'] as PhotoFilter[]).map((f) => (
                      <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`py-2 px-1 rounded-lg text-xs font-bold border transition-all hover:scale-[1.02] capitalize cursor-pointer ${
                          filter === f
                            ? 'bg-primary/10 border-primary text-primary'
                            : 'bg-white dark:bg-slate-950 border-slate-100 dark:border-slate-800 hover:border-slate-200'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Beauty & Makeup Customization */}
                <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-2xl space-y-3">
                  <h3 className="font-bold text-sm flex items-center gap-1.5">
                    <Smile className="h-4 w-4 text-primary" /> Beauty Adjustments
                  </h3>
                  <div className="flex flex-col gap-2.5 text-xs">
                    <label className="flex items-center gap-2 font-bold cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={smoothSkin}
                        onChange={(e) => setSmoothSkin(e.target.checked)}
                        className="rounded text-primary focus:ring-primary border-slate-200 dark:border-slate-800 cursor-pointer"
                      />
                      ✨ Smooth Skin (Beauty Blur)
                    </label>

                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-3">
                  <button
                    onClick={downloadImage}
                    className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-slate-900 hover:bg-slate-850 dark:bg-slate-100 dark:hover:bg-slate-200 text-white dark:text-slate-900 font-bold shadow-md transition-all cursor-pointer"
                  >
                    <Download className="h-5 w-5" />
                    Download Strip PNG
                  </button>

                  <button
                    onClick={() => {
                      setCapturedPhotos([]);
                      setComposedImageUrl(null);
                      setFilter('normal');
                      setActiveStickers(['none', 'none', 'none', 'none']);
                      setFaceDetections([null, null, null, null]);
                      setStep('camera');
                    }}
                    className="w-full py-2.5 px-6 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                    Retake Photos
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <Footer />
    </>
  );
}
