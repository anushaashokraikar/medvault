import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, storage } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { FileUp, X, CheckCircle2, ChevronLeft, FileText, Image as ImageIcon } from 'lucide-react';

export default function PatientUpload() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState<'prescription' | 'report'>('prescription');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !profile) return;
    setLoading(true);

    try {
      // 1. Upload to Storage
      const storageRef = ref(storage, `records/${profile.id}/${Date.now()}_${file.name}`);
      const uploadResult = await uploadBytes(storageRef, file);
      const fileURL = await getDownloadURL(uploadResult.ref);

      // 2. Save metadata to Firestore
      await addDoc(collection(db, 'records'), {
        patientId: profile.id,
        fileURL,
        fileName: file.name,
        type,
        createdAt: serverTimestamp(),
      });

      setSuccess(true);
      setTimeout(() => navigate('/patient/timeline'), 2000);
    } catch (err) {
      console.error(err);
      alert('Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6"
        >
          <CheckCircle2 className="w-10 h-10 text-green-600" />
        </motion.div>
        <h2 className="text-2xl font-bold text-gray-900">Upload Successful</h2>
        <p className="text-gray-500 mt-2">Your medical record has been securely saved.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-900 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" /> Back to Dashboard
      </button>

      <div>
        <h1 className="text-2xl font-bold text-gray-900">Upload Record</h1>
        <p className="text-gray-500 text-sm mt-1">Upload your prescriptions or reports.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => setType('prescription')}
          className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${
            type === 'prescription' 
              ? 'border-blue-600 bg-blue-50 text-blue-700' 
              : 'border-gray-100 bg-white text-gray-400'
          }`}
        >
          <FileText className="w-6 h-6" />
          <span className="text-sm font-bold">Prescription</span>
        </button>
        <button
          type="button"
          onClick={() => setType('report')}
          className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${
            type === 'report' 
              ? 'border-blue-600 bg-blue-50 text-blue-700' 
              : 'border-gray-100 bg-white text-gray-400'
          }`}
        >
          <ImageIcon className="w-6 h-6" />
          <span className="text-sm font-bold">Lab Report</span>
        </button>
      </div>

      <form onSubmit={handleUpload} className="space-y-6">
        <div 
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center gap-4 transition-all cursor-pointer ${
            file ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white hover:border-blue-400'
          }`}
        >
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept="image/*,.pdf"
          />
          
          {file ? (
            <div className="flex flex-col items-center text-center">
              <FileUp className="w-10 h-10 text-blue-600 mb-2" />
              <p className="text-sm font-bold text-gray-900 truncate max-w-[200px]">{file.name}</p>
              <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              <button 
                type="button"
                onClick={(e) => { e.stopPropagation(); setFile(null); }}
                className="mt-4 p-1 rounded-full bg-white shadow-sm border border-gray-100 text-red-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              <div className="w-14 h-14 bg-gray-50 rounded-full flex items-center justify-center">
                <FileUp className="w-6 h-6 text-gray-400" />
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-gray-900">Select Document</p>
                <p className="text-xs text-gray-500 mt-1">Tap to browse (JPG, PNG, PDF)</p>
              </div>
            </>
          )}
        </div>

        <button
          type="submit"
          disabled={!file || loading}
          className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-600/30 active:scale-[0.98] transition-all disabled:opacity-50 disabled:shadow-none"
        >
          {loading ? 'Uploading...' : 'Confirm Upload'}
        </button>
      </form>
    </div>
  );
}
