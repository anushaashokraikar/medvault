import React from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { Upload, History, User, Settings, Shield, Activity, Share2 } from 'lucide-react';
import QRCodeDisplay from '../components/QRCodeDisplay';
import ToggleSwitch from '../components/ToggleSwitch';
import Reminders from '../components/Reminders';

export default function PatientDashboard() {
  const { profile, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const handleToggleSharing = async (enabled: boolean) => {
    if (!profile) return;
    try {
      const userRef = doc(db, 'users', profile.id);
      await updateDoc(userRef, { sharingEnabled: enabled });
      await refreshProfile();
    } catch (err) {
      console.error(err);
    }
  };

  if (!profile) return null;

  return (
    <div className="space-y-6 pb-20">
      {/* Dynamic Greeting */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-2"
      >
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
          Hello, <span className="text-blue-600">{profile.name.split(' ')[0]}</span>
        </h1>
        <p className="text-gray-500 font-medium">Your health vault is secure.</p>
      </motion.div>

      {/* Stats/Quick View Bento */}
      <div className="grid grid-cols-2 gap-4">
        <motion.div 
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/patient/upload')}
          className="col-span-1 p-6 bg-blue-600 text-white rounded-[40px] flex flex-col justify-between h-44 shadow-2xl shadow-blue-600/20"
        >
          <Upload className="w-8 h-8 opacity-80" />
          <div>
            <p className="text-sm font-bold opacity-80">Upload</p>
            <h3 className="text-xl font-black">New Record</h3>
          </div>
        </motion.div>
        
        <motion.div 
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/patient/timeline')}
          className="col-span-1 p-6 bg-white border border-gray-100 rounded-[40px] flex flex-col justify-between h-44 shadow-sm"
        >
          <History className="w-8 h-8 text-blue-600 opacity-80" />
          <div>
            <p className="text-sm font-bold text-gray-400">History</p>
            <h3 className="text-xl font-black text-gray-900">View All</h3>
          </div>
        </motion.div>
      </div>

      {/* Reminders Section */}
      <Reminders />

      {/* Sharing Control */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 px-2">
          <Activity className="w-4 h-4 text-blue-600" />
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Privacy & Control</h2>
        </div>
        <ToggleSwitch 
          enabled={!!profile.sharingEnabled}
          onChange={handleToggleSharing}
          label="Live Doctor Sharing"
          description="Instant access for doctors via QR scan"
        />
      </div>

      {/* QR Section */}
      <div className="pt-4">
        <div className="flex items-center gap-2 mb-6 px-2">
          <Share2 className="w-4 h-4 text-gray-900" />
          <h2 className="text-sm font-bold text-gray-900 uppercase tracking-tight">Your Medical Pass</h2>
        </div>
        <QRCodeDisplay patientId={profile.id} />
      </div>

      {/* Profile Detail Card */}
      <div className="bg-gray-100 p-6 rounded-[32px] flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-gray-400">
            <User className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Identity</p>
            <p className="text-sm font-bold text-gray-900 truncate max-w-[120px]">{profile.bloodGroup} • {profile.age} yrs</p>
          </div>
        </div>
        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-gray-400 border border-gray-200">
          <Settings className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}
