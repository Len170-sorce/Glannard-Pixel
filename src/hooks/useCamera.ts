import { useState, useEffect, useRef, useCallback } from 'react';

export interface CameraDevice {
  deviceId: string;
  label: string;
}

export function useCamera() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [devices, setDevices] = useState<CameraDevice[]>([]);
  const [activeDeviceId, setActiveDeviceId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [permissionState, setPermissionState] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Stop the current camera stream
  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, [stream]);

  // Load available camera devices
  const loadDevices = useCallback(async () => {
    try {
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = allDevices
        .filter(device => device.kind === 'videoinput')
        .map(device => ({
          deviceId: device.deviceId,
          label: device.label || `Camera ${device.deviceId.slice(0, 4)}...`
        }));
      
      setDevices(videoInputs);
      return videoInputs;
    } catch (err) {
      console.error('Error enumerating camera devices:', err);
      return [];
    }
  }, []);

  // Start the camera with a specific device ID
  const startCamera = useCallback(async (deviceId?: string) => {
    stopCamera();
    setError(null);

    const constraints: MediaStreamConstraints = {
      video: {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        facingMode: deviceId ? undefined : 'user', // Default to front camera
        deviceId: deviceId ? { exact: deviceId } : undefined
      },
      audio: false
    };

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      setPermissionState('granted');
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }

      // Re-load devices so labels are populated after permission is granted
      const activeDevices = await loadDevices();
      
      // Determine active device ID
      const videoTrack = mediaStream.getVideoTracks()[0];
      if (videoTrack) {
        const settings = videoTrack.getSettings();
        const currentId = settings.deviceId || deviceId || '';
        setActiveDeviceId(currentId);
        
        // If labels were blank, try to find label matching current track settings
        if (activeDevices.length > 0 && currentId) {
          const matchedDevice = activeDevices.find(d => d.deviceId === currentId);
          if (matchedDevice && !matchedDevice.label.startsWith('Camera')) {
            // Updated
          }
        }
      }
    } catch (err: any) {
      console.error('Error accessing camera:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setPermissionState('denied');
        setError('Camera permission denied. Please allow camera access in your browser settings.');
      } else {
        setError('Failed to start camera. Please verify that your camera is connected and not in use by another app.');
      }
    }
  }, [stopCamera, loadDevices]);

  // Handle switching cameras
  const switchCamera = useCallback((deviceId: string) => {
    if (deviceId && deviceId !== activeDeviceId) {
      startCamera(deviceId);
    }
  }, [activeDeviceId, startCamera]);

  // Capture photo from video stream
  const capturePhoto = useCallback((mirror: boolean = true): string => {
    const video = videoRef.current;
    if (!video || !stream || !stream.active) {
      throw new Error('Camera is not active');
    }

    const canvas = document.createElement('canvas');
    // Use the native resolution of the video track for max quality
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not get 2D context for capture');
    }

    // Mirror image horizontally if requested (standard for front camera selfies)
    if (mirror) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Export as high quality JPEG
    return canvas.toDataURL('image/jpeg', 0.95);
  }, [stream]);

  // Clean up stream on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  return {
    videoRef,
    stream,
    devices,
    activeDeviceId,
    error,
    permissionState,
    startCamera,
    stopCamera,
    switchCamera,
    capturePhoto
  };
}
