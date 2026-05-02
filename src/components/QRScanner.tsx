import React, { useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { X, Camera } from 'lucide-react';
import { motion } from 'motion/react';

interface QRScannerProps {
  onResult: (result: string) => void;
  onClose: () => void;
}

export default function QRScanner({ onResult, onClose }: QRScannerProps) {
  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      /* verbose= */ false
    );

    scanner.render(
      (decodedText) => {
        // Successful scan
        scanner.clear();
        onResult(decodedText);
      },
      (error) => {
        // Scan error - usually ignore as it happens constantly during detection
      }
    );

    return () => {
      scanner.clear().catch(err => console.error("Scanner cleanup failed", err));
    };
  }, [onResult]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/90 z-[100] flex flex-col items-center justify-center p-6"
    >
      <div className="w-full max-w-md bg-white rounded-[40px] overflow-hidden relative">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-gray-900">Scan Patient QR</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-2 bg-gray-100 rounded-full text-gray-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div id="qr-reader" className="w-full"></div>
        
        <div className="p-6 text-center text-xs text-gray-400">
          Point your camera at the patient's MedVault QR code
        </div>
      </div>
    </motion.div>
  );
}
