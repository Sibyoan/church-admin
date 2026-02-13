'use client';
import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Link from 'next/link';

interface Sermon {
  id: string;
  title: string;
  speaker: string;
  series: string;
  videoId: string;
  date: string;
  description: string;
  thumbnail?: string;
}

export default function SermonsPage() {
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSeries, setSelectedSeries] = useState<string>('all');
  
  useEffect(() => {
    fetchSermons();
  }, []);
  
  const fetchSermons = async () => {
    try {
      const sermonsQuery = query(
        collection(db, 'sermons'), 
        orderBy('date', 'desc')
      );
      const snapshot = await getDocs(sermonsQuery);
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Sermon[];
      setSermons(data);
    } catch (error) {
      console.error('Error fetching sermons:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Get unique series for filter
  const allSeries = Array.from(new Set(sermons.map(s => s.series)));
  
  // Filter sermons by series
  const filteredSermons = selectedSeries === 'all' 
    ? sermons 
    : sermons.filter(s => s.series === selectedSeries);
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🎥</div>
          <p className="text-gray-600">Loading sermons...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-orange-600 text-white py-16">
        <div className="container mx-auto px-4">
          <h1 className="text-5xl font-bold mb-4">Sermons</h1>
          <p className="text-xl text-red-100">Watch our latest messages and teachings</p>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-12">
        {/* Filter by Series */}
        {allSeries.length > 1 && (
          <div className="mb-8">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Filter by Series
            </label>
            <select
              value={selectedSeries}
              onChange={(e) => setSelectedSeries(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            >
              <option value="all">All Series</option>
              {allSeries.map(series => (
                <option key={series} value={series}>{series}</option>
              ))}
            </select>
          </div>
        )}
        
        {/* Sermons Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSermons.map(sermon => (
            <Link 
              key={sermon.id} 
              href={`/sermons/${sermon.id}`}
              className="group"
            >
              <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all">
                {/* Thumbnail */}
                <div className="relative h-48 bg-gradient-to-br from-red-100 via-orange-100 to-yellow-100 overflow-hidden">
                  <img 
                    src={sermon.thumbnail || `https://img.youtube.com/vi/${sermon.videoId}/hqdefault.jpg`}
                    alt={sermon.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      if (target.src.includes('hqdefault')) {
                        target.src = `https://img.youtube.com/vi/${sermon.videoId}/default.jpg`;
                      } else {
                        target.style.opacity = '0';
                      }
                    }}
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
                    <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center shadow-lg opacity-80 group-hover:opacity-100 transition-opacity">
                      <span className="text-white text-2xl ml-1">▶</span>
                    </div>
                  </div>
                </div>
                
                {/* Details */}
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">
                      {new Date(sermon.date).toLocaleDateString()}
                    </span>
                    <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-semibold">
                      {sermon.series}
                    </span>
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-red-600 transition-colors">
                    {sermon.title}
                  </h3>
                  
                  <p className="text-sm text-gray-600 mb-2">
                    <span className="font-semibold">Speaker:</span> {sermon.speaker}
                  </p>
                  
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {sermon.description}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
        
        {/* Empty State */}
        {filteredSermons.length === 0 && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🎥</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No sermons found</h3>
            <p className="text-gray-500">Check back soon for new messages</p>
          </div>
        )}
      </div>
    </div>
  );
}
