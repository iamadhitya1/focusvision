import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff } from 'lucide-react';

const FOOD_CLASSES = new Set(['banana','apple','sandwich','orange','hot dog','pizza','donut','cake','broccoli','carrot']);
const TV_CLASSES = new Set(['tv','remote']);
const RELEVANT_CLASSES = new Set(['cell phone','mobile phone','person',...FOOD_CLASSES,...TV_CLASSES]);

const BOX_COLORS = {
  'cell phone': '#ff0000',
  'mobile phone': '#ff0000',
  'person': '#00ff41',
  'tv': '#ff00ff',
  'remote': '#ff00ff',
};

function boxColor(label) {
  if (BOX_COLORS[label]) return BOX_COLORS[label];
  if (FOOD_CLASSES.has(label)) return '#ff8800';
  return '#00ffff';
}

export default function VideoScanner({ isActive, ghostMode, onDetectionChange }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [model, setModel] = useState(null);
  const [stream, setStream] = useState(null);
  const [error, setError] = useState(null);
  const animationFrameRef = useRef(null);

  useEffect(() => {
    if (!isActive || model) return;
    let mounted = true;
    (async () => {
      try {
        await import('@tensorflow/tfjs');
        const { load } = await import('@tensorflow-models/coco-ssd');
        const m = await load();
        if (mounted) setModel(m);
      } catch {
        if (mounted) setError('Failed to load AI model');
      }
    })();
    return () => { mounted = false; };
  }, [isActive]);

  useEffect(() => {
    if (!isActive) {
      stream?.getTracks().forEach(t => t.stop());
      setStream(null);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      return;
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 1280, height: 720 } })
      .then(mediaStream => {
        setStream(mediaStream);
        if (videoRef.current) videoRef.current.srcObject = mediaStream;
        setError(null);
      })
      .catch(() => setError('Camera access denied. Please grant permission.'));
    return () => {
      stream?.getTracks().forEach(t => t.stop());
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isActive]);

  useEffect(() => {
    if (!model || !videoRef.current || !isActive || !stream) return;

    const detect = async () => {
      const video = videoRef.current;
      if (video?.readyState === 4) {
        const predictions = await model.detect(video);
        onDetectionChange(predictions);

        const canvas = canvasRef.current;
        if (canvas && video) {
          const ctx = canvas.getContext('2d');
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          predictions
            .filter(p => RELEVANT_CLASSES.has(p.class) && p.score > 0.5)
            .forEach(({ bbox, class: label, score }) => {
              const [x, y, w, h] = bbox;
              const color = boxColor(label);
              ctx.strokeStyle = color;
              ctx.lineWidth = label === 'cell phone' ? 4 : 2;
              ctx.strokeRect(x, y, w, h);
              ctx.fillStyle = color;
              ctx.font = 'bold 13px monospace';
              ctx.fillText(`${label.toUpperCase()} ${Math.round(score * 100)}%`, x, y > 18 ? y - 5 : y + 16);
            });
        }
      }
      animationFrameRef.current = requestAnimationFrame(detect);
    };

    detect();
    return () => { if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current); };
  }, [model, isActive, stream, onDetectionChange]);

  if (error) return (
    <div className="flex flex-col items-center justify-center h-full bg-[#171717] border-2 border-[#ff0000] p-8">
      <CameraOff className="w-16 h-16 text-[#ff0000] mb-4" />
      <p className="text-[#ff0000] text-center text-sm">{error}</p>
    </div>
  );

  return (
    <div className="relative w-full h-full">
      <video ref={videoRef} autoPlay playsInline muted
        className={`w-full h-full object-cover transition-opacity duration-300 ${ghostMode ? 'opacity-0' : 'opacity-100'}`}
      />
      <canvas ref={canvasRef}
        className={`absolute top-0 left-0 w-full h-full transition-opacity duration-300 ${ghostMode ? 'opacity-0' : 'opacity-100'}`}
      />
      {!isActive && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0a0a0a]">
          <Camera className="w-16 h-16 text-zinc-700" />
        </div>
      )}
    </div>
  );
}
