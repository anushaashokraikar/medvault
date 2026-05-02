import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, UserSearch, ClipboardList, Shield, Camera, QrCode } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import QRScanner from '../components/QRScanner';

export default function DoctorDashboard() {
  const [patientId, setPatientId] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const { profile } = useAuth();
  const navigate = useNavigate();

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (patientId.trim()) {
      navigate(`/doctor/patient/${patientId.trim().split('/').pop()}`); // Handle both ID and URL
    }
  };

  const handleScannerResult = (result: string) => {
    // result might be a URL: http://.../doctor/patient/ID
    const parts = result.split('/');
    const id = parts[parts.length - 1];
    navigate(`/doctor/patient/${id}`);
    setShowScanner(false);
  };

  return (
    <div className="space-y-8 pb-10">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-blue-600 p-8 rounded-[48px] text-white shadow-2xl shadow-blue-600/30 overflow-hidden relative"
      >
        <div className="relative z-10">
          <p className="text-blue-100 text-[10px] font-bold mb-1 uppercase tracking-[0.2em]">Verified Specialist</p>
          <h1 className="text-3xl font-black mb-1">Dr. {profile?.name}</h1>
          <p className="text-blue-200 text-xs font-semibold">{profile?.degree}</p>
        </div>
        <div className="absolute -top-10 -right-10 opacity-10">
          <ClipboardList className="w-64 h-64" />
        </div>
      </motion.div>

      <section className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <UserSearch className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-black text-gray-900 uppercase tracking-tighter">Access Terminal</h2>
          </div>
        </div>
        
        {/* Mobile Scanner Button */}
        <motion.button 
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowScanner(true)}
          className="w-full py-6 bg-white border border-gray-100 rounded-[40px] shadow-sm flex flex-col items-center justify-center gap-3 active:bg-gray-50 transition-colors"
        >
          <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
            <Camera className="w-7 h-7" />
          </div>
          <div className="text-center">
            <p className="font-black text-gray-900">Scan Patient QR</p>
            <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Instant Record Access</p>
          </div>
        </motion.button>

        <div className="relative flex items-center gap-4">
          <div className="flex-1 h-px bg-gray-100"></div>
          <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">or manually</span>
          <div className="flex-1 h-px bg-gray-100"></div>
        </div>

        <form onSubmit={handleSearch} className="space-y-4">
          <div className="relative">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
            <input 
              type="text" 
              placeholder="Search by Patient ID"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="w-full pl-14 pr-6 py-5 bg-white border border-gray-100 rounded-[32px] shadow-sm outline-none focus:ring-4 focus:ring-blue-100 transition-all font-bold placeholder:text-gray-300"
            />
          </div>
          <button 
            type="submit"
            disabled={!patientId.trim()}
            className="w-full py-5 bg-gray-900 text-white rounded-[32px] font-black shadow-xl shadow-gray-900/20 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            Retrieve Profile
          </button>
        </form>
      </section>

      <div className="bg-orange-50/50 p-6 rounded-[32px] border border-orange-100 flex gap-5">
        <div className="p-4 bg-white rounded-2xl h-fit border border-orange-100 shadow-sm">
          <Shield className="w-6 h-6 text-orange-500" />
        </div>
        <div>
          <h3 className="font-black text-orange-900 text-sm">Access Protocol</h3>
          <p className="text-xs text-orange-800/70 mt-1 leading-relaxed font-medium">
            Medical records are encrypted. You can only view data if the patient has "Live Sharing" active. 
            Confirm with the patient before attempting a scan.
          </p>
        </div>
      </div>

      <AnimatePresence>
        {showScanner && (
          <QRScanner 
            onResult={handleScannerResult}
            onClose={() => setShowScanner(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
