'use client';
import { useState, useEffect } from 'react';
import { collection, getDocs, updateDoc, doc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface PrayerRequest {
  id: string;
  requesterName: string;
  message: string;
  isAnonymous: boolean;
  status: 'pending' | 'prayed';
  submittedAt: string;
}

export default function PrayersPage() {
  const [prayerRequests, setPrayerRequests] = useState<PrayerRequest[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'prayed'>('all');
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    fetchPrayers();
  }, []);

  const fetchPrayers = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'prayerRequests'));
      console.log('Total documents found:', querySnapshot.size);
      
      const prayersData = querySnapshot.docs.map(doc => {
        const data = doc.data();
        console.log('Document data:', doc.id, data);
        
        // Handle Firestore Timestamp conversion
        let dateString = new Date().toISOString();
        if (data.submittedAt) {
          if (data.submittedAt instanceof Timestamp) {
            dateString = data.submittedAt.toDate().toISOString();
          } else if (typeof data.submittedAt === 'string') {
            dateString = data.submittedAt;
          }
        } else if (data.createdAt) {
          if (data.createdAt instanceof Timestamp) {
            dateString = data.createdAt.toDate().toISOString();
          } else if (typeof data.createdAt === 'string') {
            dateString = data.createdAt;
          }
        } else if (data.date) {
          if (data.date instanceof Timestamp) {
            dateString = data.date.toDate().toISOString();
          } else if (typeof data.date === 'string') {
            dateString = data.date;
          }
        }
        
        return {
          id: doc.id,
          requesterName: data.requesterName || data.name || 'Unknown',
          message: data.message || data.request || data.prayer || '',
          isAnonymous: data.isAnonymous ?? data.anonymous ?? false,
          status: data.status || 'pending',
          submittedAt: dateString
        };
      }) as PrayerRequest[];
      
      // Sort by date in JavaScript
      prayersData.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
      
      setPrayerRequests(prayersData);
    } catch (error) {
      console.error('Error fetching prayers:', error);
      alert('Error loading prayers. Check console for details.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsPrayed = async (id: string) => {
    try {
      await updateDoc(doc(db, 'prayerRequests', id), {
        status: 'prayed'
      });
      setPrayerRequests(prayerRequests.map(prayer =>
        prayer.id === id ? { ...prayer, status: 'prayed' as const } : prayer
      ));
    } catch (error) {
      console.error('Error updating prayer:', error);
      alert('Failed to update prayer status');
    }
  };
  
  const filtered = filter === 'all' ? prayerRequests : prayerRequests.filter(p => p.status === filter);
  const pendingCount = prayerRequests.filter(p => p.status === 'pending').length;
  const prayedCount = prayerRequests.filter(p => p.status === 'prayed').length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🙏</div>
          <p className="text-gray-600">Loading prayers...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
          <p className="text-orange-100 text-sm font-medium">Pending Prayers</p>
          <p className="text-3xl font-bold mt-2">{pendingCount}</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <p className="text-green-100 text-sm font-medium">Prayed For</p>
          <p className="text-3xl font-bold mt-2">{prayedCount}</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium text-gray-700">Filter:</label>
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All ({prayerRequests.length})
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === 'pending'
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Pending ({pendingCount})
            </button>
            <button
              onClick={() => setFilter('prayed')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === 'prayed'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Prayed ({prayedCount})
            </button>
          </div>
        </div>
      </div>

      {/* Prayer Requests List */}
      <div className="space-y-4">
        {filtered.map(request => (
          <div key={request.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${
                    request.isAnonymous 
                      ? 'bg-gray-100' 
                      : 'bg-blue-100'
                  }`}>
                    {request.isAnonymous ? '🙏' : request.requesterName?.charAt(0) || '?'}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      {request.isAnonymous ? 'Anonymous Request' : request.requesterName}
                    </p>
                    <p className="text-sm text-gray-500">
                      Submitted: {new Date(request.submittedAt).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric', 
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
                
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  request.status === 'prayed' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-orange-100 text-orange-800'
                }`}>
                  {request.status === 'prayed' ? '✓ Prayed' : '⏳ Pending'}
                </span>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <p className="text-gray-700 leading-relaxed">{request.message}</p>
              </div>

              {request.status === 'pending' && (
                <div className="flex justify-end">
                  <button 
                    onClick={() => handleMarkAsPrayed(request.id)}
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 transition-colors"
                  >
                    <span className="mr-2">✓</span>
                    Mark as Prayed
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filtered.length === 0 && (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <div className="text-6xl mb-4">🙏</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No prayer requests</h3>
          <p className="text-gray-500">
            {filter === 'all' 
              ? 'No prayer requests have been submitted yet' 
              : `No ${filter} prayer requests`}
          </p>
        </div>
      )}
    </div>
  );
}
