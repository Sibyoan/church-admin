'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function AdminDashboard() {
  const [donations, setDonations] = useState<any[]>([]);
  const [blogs, setBlogs] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [prayerRequests, setPrayerRequests] = useState<any[]>([]);
  const [sermons, setSermons] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  
  useEffect(() => {
    // Check authentication
    const isAuthenticated = localStorage.getItem('isAdminAuthenticated') === 'true';
    if (!isAuthenticated) {
      router.push('/admin/login');
      return;
    }
    
    fetchAllData();
  }, [router]);

  const fetchAllData = async () => {
    try {
      const results = await Promise.allSettled([
        getDocs(collection(db, 'donations')),
        getDocs(collection(db, 'blogs')),
        getDocs(collection(db, 'gallery')),
        getDocs(collection(db, 'events')),
        getDocs(collection(db, 'prayerRequests')),
        getDocs(collection(db, 'sermons'))
      ]);

      // Handle donations
      if (results[0].status === 'fulfilled') {
        setDonations(results[0].value.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } else {
        console.error('Error fetching donations:', results[0].reason);
      }

      // Handle blogs
      if (results[1].status === 'fulfilled') {
        setBlogs(results[1].value.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } else {
        console.error('Error fetching blogs:', results[1].reason);
        // Try alternative collection name
        try {
          const blogsSnap = await getDocs(collection(db, 'blogs'));
          setBlogs(blogsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } catch (e) {
          console.error('Error fetching blogs (alternative):', e);
        }
      }

      // Handle gallery
      if (results[2].status === 'fulfilled') {
        setGallery(results[2].value.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } else {
        console.error('Error fetching gallery:', results[2].reason);
      }

      // Handle events
      if (results[3].status === 'fulfilled') {
        setEvents(results[3].value.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } else {
        console.error('Error fetching events:', results[3].reason);
      }

      // Handle prayer requests
      if (results[4].status === 'fulfilled') {
        setPrayerRequests(results[4].value.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } else {
        console.error('Error fetching prayer requests:', results[4].reason);
      }

      // Handle sermons
      if (results[5].status === 'fulfilled') {
        setSermons(results[5].value.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } else {
        console.error('Error fetching sermons:', results[5].reason);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const today = new Date().toISOString().split('T')[0];
  const todayDonations = donations.filter(d => d.date === today);
  const totalToday = todayDonations.reduce((sum, d) => sum + d.amount, 0);
  const totalAll = donations.reduce((sum, d) => sum + d.amount, 0);
  
  const pendingPrayers = prayerRequests.filter(p => p.status === 'pending').length;
  const prayedCount = prayerRequests.filter(p => p.status === 'prayed').length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">⛪</div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white card-hover animate-fade-in stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Today's Donations</p>
              <p className="text-3xl font-bold mt-2 animate-scale-in">${totalToday}</p>
            </div>
            <div className="text-5xl opacity-80 icon-bounce">💰</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white card-hover animate-fade-in animate-delay-100 stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Donations</p>
              <p className="text-3xl font-bold mt-2 animate-scale-in">${totalAll}</p>
            </div>
            <div className="text-5xl opacity-80 icon-bounce">📊</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white card-hover animate-fade-in animate-delay-200 stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Blog Posts</p>
              <p className="text-3xl font-bold mt-2 animate-scale-in">{blogs.length}</p>
            </div>
            <div className="text-5xl opacity-80 icon-bounce">📝</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white card-hover animate-fade-in animate-delay-300 stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">Prayer Requests</p>
              <p className="text-2xl font-bold mt-2 animate-scale-in">{pendingPrayers} / {prayedCount}</p>
              <p className="text-xs text-orange-100 mt-1">Pending / Prayed</p>
            </div>
            <div className="text-5xl opacity-80 icon-bounce">🙏</div>
          </div>
        </div>
      </div>

      {/* Second Row Stats */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-8">
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl shadow-lg p-6 text-white card-hover animate-fade-in animate-delay-400 stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-indigo-100 text-sm font-medium">Sermons</p>
              <p className="text-3xl font-bold mt-2 animate-scale-in">{sermons.length}</p>
            </div>
            <div className="text-5xl opacity-80 icon-bounce">🎥</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-pink-500 to-pink-600 rounded-xl shadow-lg p-6 text-white card-hover animate-fade-in animate-delay-500 stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-pink-100 text-sm font-medium">Gallery Items</p>
              <p className="text-3xl font-bold mt-2 animate-scale-in">{gallery.length}</p>
            </div>
            <div className="text-5xl opacity-80 icon-bounce">🖼️</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-xl shadow-lg p-6 text-white card-hover animate-fade-in animate-delay-600 stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-teal-100 text-sm font-medium">Events</p>
              <p className="text-3xl font-bold mt-2 animate-scale-in">{events.length}</p>
            </div>
            <div className="text-5xl opacity-80 icon-bounce">📅</div>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Donations */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-md overflow-hidden card-hover animate-fade-in-up">
          <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <h3 className="text-lg font-semibold text-gray-900">Recent Donations</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {donations.slice(0, 5).map((donation, index) => (
                <div key={donation.id} className={`flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-smooth card-hover animate-slide-in-right animate-delay-${index * 100}`}>
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center animate-bounce-in">
                      <span className="text-green-600 font-semibold">$</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{donation.isAnonymous ? 'Anonymous' : donation.donorName}</p>
                      <p className="text-sm text-gray-500">{donation.purpose} • {donation.date}</p>
                    </div>
                  </div>
                  <span className="text-lg font-bold text-green-600 animate-scale-in">${donation.amount}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-md overflow-hidden card-hover animate-fade-in-up animate-delay-100">
            <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
              <h3 className="text-lg font-semibold text-gray-900">Quick Stats</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg card-hover animate-slide-in-left">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl icon-bounce">🎥</span>
                  <span className="text-gray-700 font-medium">Sermons</span>
                </div>
                <span className="text-xl font-bold text-indigo-600 animate-scale-in">{sermons.length}</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg card-hover animate-slide-in-left animate-delay-100">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl icon-bounce">🖼️</span>
                  <span className="text-gray-700 font-medium">Gallery Items</span>
                </div>
                <span className="text-xl font-bold text-blue-600 animate-scale-in">{gallery.length}</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg card-hover animate-slide-in-left animate-delay-200">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl icon-bounce">📅</span>
                  <span className="text-gray-700 font-medium">Events</span>
                </div>
                <span className="text-xl font-bold text-purple-600 animate-scale-in">{events.length}</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg card-hover animate-slide-in-left animate-delay-300">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl icon-bounce">📝</span>
                  <span className="text-gray-700 font-medium">Blog Posts</span>
                </div>
                <span className="text-xl font-bold text-green-600 animate-scale-in">{blogs.length}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden card-hover animate-fade-in-up animate-delay-200">
            <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
              <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
            </div>
            <div className="p-6 space-y-3">
              <button className="w-full flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-smooth font-medium button-hover ripple animate-fade-in">
                <span className="mr-2">➕</span>
                Add New Post
              </button>
              <button className="w-full flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-smooth font-medium button-hover ripple animate-fade-in animate-delay-100">
                <span className="mr-2">📅</span>
                Create Event
              </button>
              <button className="w-full flex items-center justify-center px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-smooth font-medium button-hover ripple animate-fade-in animate-delay-200">
                <span className="mr-2">📤</span>
                Export Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
