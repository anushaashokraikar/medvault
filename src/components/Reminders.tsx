import React, { useState, useEffect } from 'react';
import { collection, query, where, addDoc, getDocs, deleteDoc, doc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Bell, Plus, X, Clock, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Reminder {
  id: string;
  text: string;
  time: string;
}

export default function Reminders() {
  const { profile } = useAuth();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [newText, setNewText] = useState('');
  const [newTime, setNewTime] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!profile) return;

    const q = query(
      collection(db, 'reminders'),
      where('userId', '==', profile.id)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setReminders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Reminder)));
    });

    return () => unsubscribe();
  }, [profile]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText || !newTime || !profile) return;

    try {
      await addDoc(collection(db, 'reminders'), {
        userId: profile.id,
        text: newText,
        time: newTime,
        createdAt: serverTimestamp()
      });
      setNewText('');
      setNewTime('');
      setShowForm(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteDoc(doc(db, 'reminders', id));
  };

  return (
    <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600">
            <Bell className="w-4 h-4" />
          </div>
          <h2 className="font-bold text-gray-900">Medication Reminders</h2>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="p-2 bg-blue-50 text-blue-600 rounded-full active:scale-95 transition-all"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.form 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            onSubmit={handleAdd}
            className="space-y-3 overflow-hidden"
          >
            <input 
              type="text" 
              placeholder="e.g. Vitamin D"
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex gap-2">
              <input 
                type="time" 
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="flex-1 px-4 py-3 bg-gray-50 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button 
                type="submit"
                className="px-6 bg-blue-600 text-white rounded-2xl font-bold text-sm active:scale-95 transition-all"
              >
                Add
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="space-y-2">
        {reminders.length === 0 ? (
          <p className="text-xs text-gray-400 italic text-center py-4">No active reminders</p>
        ) : (
          reminders.map(rem => (
            <motion.div 
              key={rem.id} 
              layout
              className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl border border-gray-100"
            >
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <div>
                  <p className="text-sm font-bold text-gray-800">{rem.text}</p>
                  <p className="text-[10px] text-gray-500 flex items-center gap-1 font-semibold">
                    <Clock className="w-3 h-3" /> {rem.time}
                  </p>
                </div>
              </div>
              <button onClick={() => handleDelete(rem.id)} className="p-1.5 text-gray-300 hover:text-red-500">
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
