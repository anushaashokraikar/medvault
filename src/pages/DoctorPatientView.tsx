import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile, MedicalRecord } from '../types';
import { motion } from 'motion/react';
import { ChevronLeft, ShieldOff, User, Calendar, FileText, ExternalLink, AlertCircle } from 'lucide-react';

export default function DoctorPatientView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<UserProfile | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchPatientData = async () => {
      try {
        const patientDoc = await getDoc(doc(db, 'users', id));
        if (!patientDoc.exists()) {
          setError('Patient not found');
          setLoading(false);
          return;
        }

        const patientData = patientDoc.data() as UserProfile;
        setPatient(patientData);

        if (!patientData.sharingEnabled) {
          setLoading(false);
          return;
        }

        // Fetch records
        const q = query(
          collection(db, 'records'),
          where('patientId', '==', id),
          orderBy('createdAt', 'desc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
          const recordsData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as MedicalRecord[];
          setRecords(recordsData);
          setLoading(false);
        }, (err) => {
          console.error(err);
          setError('Permission denied or fetch failed');
          setLoading(false);
        });

        return unsubscribe;
      } catch (err) {
        console.error(err);
        setError('Error fetching patient data');
        setLoading(false);
      }
    };

    fetchPatientData();
  }, [id]);

  if (loading) return <div className="py-20 text-center text-gray-500">Loading patient profile...</div>;

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-red-500" />
        <h2 className="text-xl font-bold text-gray-900">{error}</h2>
        <button onClick={() => navigate(-1)} className="text-blue-600 font-bold underline">Go Back</button>
      </div>
    );
  }

  if (patient && !patient.sharingEnabled) {
    return (
      <div className="space-y-6">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm font-semibold text-gray-500">
          <ChevronLeft className="w-4 h-4" /> Back to Search
        </button>
        <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-[40px] border border-gray-100 shadow-sm p-8">
          <motion.div 
            initial={{ rotate: -10 }}
            animate={{ rotate: 10 }}
            transition={{ repeat: Infinity, duration: 2, repeatType: 'reverse' }}
            className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-6"
          >
            <ShieldOff className="w-10 h-10 text-red-500" />
          </motion.div>
          <h2 className="text-2xl font-bold text-gray-900 leading-tight">Access Denied</h2>
          <p className="text-gray-500 mt-2 max-w-xs">
            Patient <strong>{patient.name}</strong> has disabled profile sharing.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm font-semibold text-gray-500">
        <ChevronLeft className="w-4 h-4" /> Back to Dashboard
      </button>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm"
      >
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
            <User className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{patient?.name}</h1>
            <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold">
              {patient?.gender}, {patient?.age} years • {patient?.bloodGroup}
            </p>
          </div>
        </div>
        <div className="pt-4 border-t border-gray-50 space-y-1">
          <p className="text-xs text-gray-400 font-bold uppercase">Address</p>
          <p className="text-sm text-gray-700">{patient?.address}</p>
        </div>
      </motion.div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-2 px-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <h2 className="text-sm font-bold text-gray-900 uppercase tracking-tighter">Medical History</h2>
        </div>

        {records.length === 0 ? (
          <div className="py-10 text-center bg-gray-50 rounded-3xl border border-dashed border-gray-200">
            <p className="text-sm text-gray-500">No medical records available.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {records.map((record) => (
              <div
                key={record.id}
                className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    record.type === 'prescription' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'
                  }`}>
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 capitalize text-sm">{record.type}</h3>
                    <p className="text-[10px] text-gray-400 font-semibold uppercase mt-0.5">
                      {record.createdAt?.toDate().toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <a 
                  href={record.fileURL} 
                  target="_blank" 
                  rel="no-referrer"
                  className="p-2 text-blue-600"
                >
                  <ExternalLink className="w-5 h-5" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
