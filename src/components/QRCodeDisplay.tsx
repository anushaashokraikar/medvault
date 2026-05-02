import { QRCodeSVG } from 'qrcode.react';
import { Share2, Download } from 'lucide-react';

interface QRCodeDisplayProps {
  patientId: string;
}

export default function QRCodeDisplay({ patientId }: QRCodeDisplayProps) {
  const downloadQRCode = () => {
    const svg = document.getElementById('qr-code-svg');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `medvault-qr-${patientId}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  return (
    <div className="flex flex-col items-center gap-6 p-6 bg-white rounded-3xl border border-gray-100 shadow-sm">
      <div className="p-4 bg-white rounded-2xl shadow-inner border border-gray-50">
        <QRCodeSVG 
          id="qr-code-svg"
          value={`${window.location.origin}/doctor/patient/${patientId}`}
          size={200}
          level="H"
          includeMargin={true}
        />
      </div>
      
      <div className="text-center">
        <p className="text-sm font-semibold text-gray-900">Your Shareable ID</p>
        <p className="text-xs text-gray-500 font-mono mt-1">{patientId}</p>
      </div>

      <button 
        onClick={downloadQRCode}
        className="flex items-center gap-2 px-6 py-2.5 bg-gray-900 text-white rounded-full text-sm font-semibold active:scale-95 transition-all"
      >
        <Download className="w-4 h-4" />
        Download QR
      </button>
    </div>
  );
}
