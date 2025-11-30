
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { AlertCircle, VideoOff, Upload } from "lucide-react";
import jsQR from "jsqr";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { UserProfileDialog } from "./user-profile-dialog";
import { useToast } from "@/hooks/use-toast";


export default function ScannerView() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [streamActive, setStreamActive] = useState(false);
  const [scannedUserId, setScannedUserId] = useState<string | null>(null);
  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);
  const { toast } = useToast();

  const handleQrCode = useCallback((data: string) => {
    try {
        const url = new URL(data);
        const pathParts = url.pathname.split('/');
        // Expected URL: .../user/profile/{userId}
        const profileIndex = pathParts.indexOf('profile');
        if (profileIndex !== -1 && profileIndex + 1 < pathParts.length) {
            const userId = pathParts[profileIndex + 1];
            if (userId) {
                // Stop the stream and show the dialog
                if (videoRef.current && videoRef.current.srcObject) {
                    (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
                }
                setStreamActive(false);
                setScannedUserId(userId);
                setIsProfileDialogOpen(true);
                return; // Exit after successful scan
            }
        }
        
        toast({
            variant: "destructive",
            title: "Invalid QR Code",
            description: "The QR code does not contain a valid user profile link.",
        });

    } catch (e) {
        toast({
            variant: "destructive",
            title: "Invalid QR Code",
            description: "The scanned QR code is not a valid URL.",
        });
    }
  }, [toast]);

  const startStream = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          setStreamActive(true);
        };
      }
    } catch (err) {
        if (err instanceof DOMException) {
          if (err.name === "NotAllowedError") {
            setError("Camera access was denied. Please allow camera access in your browser settings to use the scanner.");
          } else if (err.name === "NotFoundError") {
             setError("No camera was found. Please ensure a camera is connected and available.");
          } else {
            setError("An unexpected error occurred while accessing the camera. Please try again.");
          }
        } else {
            setError("An unknown error occurred.");
        }
    }
  }, []);

  // Effect for initializing the camera stream
  useEffect(() => {
    if (!isProfileDialogOpen) { // Only start stream if dialog is not open
        startStream();
    }

    return () => {
      // Cleanup stream on component unmount
      if (videoRef.current && videoRef.current.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach((track) => track.stop());
      }
    };
  }, [isProfileDialogOpen, startStream]);

  // Effect for running the QR scan loop
   useEffect(() => {
    let animationFrameId: number | null = null;
    
    const tick = () => {
        if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
            const canvasElement = document.createElement("canvas");
            const canvas = canvasElement.getContext("2d", { willReadFrequently: true });
            if(canvas) {
                canvasElement.height = videoRef.current.videoHeight;
                canvasElement.width = videoRef.current.videoWidth;
                canvas.drawImage(videoRef.current, 0, 0, canvasElement.width, canvasElement.height);
                const imageData = canvas.getImageData(0, 0, canvasElement.width, canvasElement.height);
                const code = jsQR(imageData.data, imageData.width, imageData.height, {
                    inversionAttempts: "dontInvert",
                });

                if (code) {
                    handleQrCode(code.data);
                }
            }
        }
        if(streamActive) { // Only continue scanning if the stream is active
          animationFrameId = requestAnimationFrame(tick);
        }
    };

    if (streamActive) {
      animationFrameId = requestAnimationFrame(tick);
    }

    return () => {
       if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [streamActive, handleQrCode]);


  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        const image = new Image();
        image.onload = () => {
            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d");
            if (context) {
                canvas.width = image.width;
                canvas.height = image.height;
                context.drawImage(image, 0, 0, canvas.width, canvas.height);
                const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
                const code = jsQR(imageData.data, imageData.width, imageData.height);
                
                if (code) {
                    handleQrCode(code.data);
                } else {
                    toast({
                        variant: "destructive",
                        title: "Scan Failed",
                        description: "No QR code could be detected in the uploaded image.",
                    });
                }
            }
        };
        if(e.target?.result) {
            image.src = e.target.result as string;
        }
    };
    reader.readAsDataURL(file);
    // Reset file input to allow uploading the same file again
    event.target.value = '';
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };
  
  const handleOpenChange = (open: boolean) => {
    setIsProfileDialogOpen(open);
    if (!open) {
      // Resume scanning when the dialog is closed
      setScannedUserId(null);
      startStream();
    }
  }


  return (
    <>
      <div className="relative h-screen w-screen overflow-hidden bg-black flex items-center justify-center">
        {error && (
          <div className="absolute z-30 p-4 max-w-sm">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Camera Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </div>
        )}

        <video
          ref={videoRef}
          playsInline
          autoPlay
          muted
          className={`h-full w-full object-cover transition-opacity duration-500 ${streamActive ? 'opacity-100' : 'opacity-0'}`}
        />
        
        {!streamActive && !error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-foreground">
            <VideoOff className="h-16 w-16 mb-4" />
            <p>Starting camera...</p>
          </div>
        )}

        {streamActive && (
          <div className="absolute inset-0 z-10 pointer-events-none">
            <div className="relative h-full w-full">
              <div className="scan-line"></div>
            </div>
            <div className="absolute inset-0 border-[30px] border-black/30 rounded-3xl" />
          </div>
        )}

        <div className="absolute bottom-8 z-20">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
            accept="image/*"
          />
          <Button 
            onClick={triggerFileUpload} 
            variant="secondary" 
            size="lg"
            className="bg-white/30 text-white hover:bg-white/40"
          >
            <Upload className="mr-2 h-5 w-5" />
            Upload from Gallery
          </Button>
        </div>
      </div>
      {scannedUserId && (
        <UserProfileDialog
          userId={scannedUserId}
          isOpen={isProfileDialogOpen}
          onOpenChange={handleOpenChange}
        />
      )}
    </>
  );
}
