import React, { useRef, useState, useEffect } from "react";
import { Camera, X, RefreshCw, Check, Image as ImageIcon } from "lucide-react";
import { FileAttachment } from "../types";

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapturePhoto: (file: FileAttachment) => void;
}

export const CameraModal: React.FC<CameraModalProps> = ({
  isOpen,
  onClose,
  onCapturePhoto,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, facingMode]);

  const startCamera = async () => {
    setErrorMsg(null);
    setCapturedImage(null);
    try {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      setStream(newStream);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
    } catch (err: any) {
      console.error("Camera access error:", err);
      setErrorMsg("Unable to access camera. Please check camera permissions in your browser.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const takeSnap = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      setCapturedImage(dataUrl);
    }
  };

  const handleConfirmPhoto = () => {
    if (!capturedImage) return;
    const base64Data = capturedImage.replace(/^data:image\/\w+;base64,/, "");
    const photoFile: FileAttachment = {
      id: Math.random().toString(36).substring(2),
      fileName: `Photo_${new Date().toISOString().slice(0, 10)}_${Date.now().toString().slice(-4)}.jpg`,
      fileSize: Math.round((base64Data.length * 3) / 4),
      mimeType: "image/jpeg",
      inlineData: base64Data,
      previewUrl: capturedImage,
    };
    onCapturePhoto(photoFile);
    stopCamera();
    onClose();
  };

  const toggleCameraFacing = () => {
    setFacingMode((prev) => (prev === "user" ? "environment" : "user"));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-indigo-600/20 text-indigo-400 rounded-xl">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Camera Photo Capture (ছবি তুলুন)</h3>
              <p className="text-xs text-slate-400">Take a photo directly with camera to analyze</p>
            </div>
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera View / Preview */}
        <div className="relative aspect-[4/3] bg-black flex items-center justify-center overflow-hidden">
          {capturedImage ? (
            <img src={capturedImage} alt="Captured" className="w-full h-full object-contain" />
          ) : (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
          )}

          <canvas ref={canvasRef} className="hidden" />

          {errorMsg && (
            <div className="absolute inset-0 bg-slate-950/90 p-6 flex flex-col items-center justify-center text-center space-y-3">
              <Camera className="w-10 h-10 text-rose-500" />
              <p className="text-xs text-rose-300 max-w-xs">{errorMsg}</p>
              <label className="cursor-pointer px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center space-x-2">
                <ImageIcon className="w-4 h-4" />
                <span>Upload From Gallery Instead</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (evt) => {
                        const result = evt.target?.result as string;
                        if (result) {
                          const base64Data = result.replace(/^data:image\/\w+;base64,/, "");
                          onCapturePhoto({
                            id: Math.random().toString(36).substring(2),
                            fileName: file.name,
                            fileSize: file.size,
                            mimeType: file.type || "image/jpeg",
                            inlineData: base64Data,
                            previewUrl: result,
                          });
                          onClose();
                        }
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              </label>
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          {capturedImage ? (
            <>
              <button
                onClick={() => setCapturedImage(null)}
                className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white bg-slate-800 rounded-xl flex items-center space-x-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retake Photo</span>
              </button>

              <button
                onClick={handleConfirmPhoto}
                className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg shadow-indigo-600/30 flex items-center space-x-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Use Photo in Chat</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={toggleCameraFacing}
                className="p-3 text-slate-400 hover:text-white bg-slate-800/80 rounded-2xl border border-slate-700"
                title="Switch Camera"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              <button
                onClick={takeSnap}
                className="w-14 h-14 rounded-full bg-indigo-600 hover:bg-indigo-500 border-4 border-slate-800 shadow-xl flex items-center justify-center text-white active:scale-95 transition-transform"
                title="Capture Photo"
              >
                <div className="w-10 h-10 rounded-full border-2 border-white/60" />
              </button>

              <div className="w-10" />
            </>
          )}
        </div>
      </div>
    </div>
  );
};
