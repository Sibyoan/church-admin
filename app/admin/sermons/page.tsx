'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { collection, deleteDoc, doc, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface Sermon {
  id: string;
  title: string;
  description: string;
  date: string;
  speaker: string;
  series: string;
  videoId: string;
  thumbnail?: string;
}

export default function SermonsPage() {
  const router = useRouter();
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchSermons();
  }, []);

  const fetchSermons = async () => {
    try {
      const sermonsQuery = query(collection(db, 'sermons'), orderBy('date', 'desc'));
      const querySnapshot = await getDocs(sermonsQuery);
      const sermonsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Sermon[];
      setSermons(sermonsData);
    } catch (error) {
      console.error('Error fetching sermons:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this sermon?')) {
      try {
        await deleteDoc(doc(db, 'sermons', id));
        setSermons(sermons.filter(sermon => sermon.id !== id));
      } catch (error) {
        console.error('Error deleting sermon:', error);
        alert('Failed to delete sermon');
      }
    }
  };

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
    <div>
      {/* Header Stats */}
      <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg p-6 text-white mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-red-100 text-sm font-medium">Total Sermons</p>
            <p className="text-3xl font-bold mt-2">{sermons.length}</p>
          </div>
          <div className="text-6xl opacity-80">🎥</div>
        </div>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <div className="relative flex-1 max-w-md">
          <input
            type="search"
            placeholder="Search sermons..."
            className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
          <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
        </div>
        <button 
          onClick={() => router.push('/admin/sermons/new')}
          className="inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700"
        >
          <span className="mr-2">➕</span>
          Add Sermon
        </button>
      </div>

      {/* Sermons Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {sermons.map(sermon => {
          // Handle both old (youtubeUrl) and new (videoId) format
          let videoId = sermon.videoId;
          
          // If no videoId but has youtubeUrl (old format), extract it
          if (!videoId && (sermon as any).youtubeUrl) {
            const url = (sermon as any).youtubeUrl;
            const patterns = [
              /(?:youtube\.com\/watch\?v=)([^&\n?#]+)/,
              /(?:youtube\.com\/live\/)([^&\n?#]+)/, // YouTube Live
              /(?:youtu\.be\/)([^&\n?#]+)/,
              /(?:youtube\.com\/embed\/)([^&\n?#]+)/,
              /(?:youtube\.com\/shorts\/)([^&\n?#]+)/
            ];
            
            for (const pattern of patterns) {
              const match = url.match(pattern);
              if (match && match[1]) {
                videoId = match[1];
                break;
              }
            }
          }
          
          // Generate thumbnail URL - use custom thumbnail if it's a valid image URL, otherwise use YouTube thumbnail
          let thumbnailUrl = '';
          if (sermon.thumbnail && (sermon.thumbnail.startsWith('http://') || sermon.thumbnail.startsWith('https://')) && !sermon.thumbnail.includes('youtube.com')) {
            thumbnailUrl = sermon.thumbnail;
          } else if (videoId) {
            thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
          }
          
          const youtubeUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : (sermon as any).youtubeUrl || '#';
          
          return (
            <div key={sermon.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow">
              {/* Video Thumbnail */}
              <div className="relative h-48 overflow-hidden group">
                {videoId ? (
                  <>
                    {/* Background gradient as fallback */}
                    <div className="absolute inset-0 bg-gradient-to-br from-red-100 via-orange-100 to-yellow-100"></div>
                    
                    {/* Thumbnail image */}
                    <img 
                      src={`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`}
                      alt={sermon.title}
                      className="w-full h-full object-cover absolute inset-0"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        // Try standard quality if hq fails
                        if (target.src.includes('hqdefault')) {
                          target.src = `https://img.youtube.com/vi/${videoId}/default.jpg`;
                        } else {
                          // Hide image, show gradient background
                          target.style.opacity = '0';
                        }
                      }}
                    />
                    
                    {/* Play button overlay */}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center z-10">
                      <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center shadow-lg opacity-80 group-hover:opacity-100 transition-opacity">
                        <span className="text-white text-2xl ml-1">▶</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-red-100 via-orange-100 to-yellow-100 flex items-center justify-center">
                    <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center shadow-lg z-10">
                      <span className="text-white text-2xl ml-1">▶</span>
                    </div>
                    <span className="text-6xl opacity-30">🎥</span>
                  </div>
                )}
              </div>

              {/* Sermon Details */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
                    📅 {sermon.date}
                  </span>
                  {sermon.series && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">
                      {sermon.series}
                    </span>
                  )}
                </div>
                
                <h3 className="text-xl font-bold text-gray-900 mb-2">{sermon.title}</h3>
                {sermon.speaker && (
                  <p className="text-sm text-gray-600 mb-1">
                    <span className="font-semibold">Speaker:</span> {sermon.speaker}
                  </p>
                )}
                <p className="text-sm text-gray-600 mb-4">{sermon.description}</p>
                
                <div className="flex gap-2">
                  <button 
                    onClick={() => router.push(`/admin/sermons/${sermon.id}/edit`)}
                    className="flex-1 flex items-center justify-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <span className="mr-1">✏️</span>
                    Edit
                  </button>
                  <button 
                    onClick={() => window.open(youtubeUrl, '_blank')}
                    className="flex-1 flex items-center justify-center px-4 py-2 text-sm font-medium text-green-600 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                  >
                    <span className="mr-1">👁️</span>
                    Watch
                  </button>
                  <button 
                    onClick={() => handleDelete(sermon.id)}
                    className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {sermons.length === 0 && (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <div className="text-6xl mb-4">🎥</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No sermons yet</h3>
          <p className="text-gray-500 mb-6">Add your first sermon to get started</p>
          <button 
            onClick={() => router.push('/admin/sermons/new')}
            className="inline-flex items-center px-6 py-3 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700"
          >
            <span className="mr-2">➕</span>
            Add First Sermon
          </button>
        </div>
      )}
    </div>
  );
}
