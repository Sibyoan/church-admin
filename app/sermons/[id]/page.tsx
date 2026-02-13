'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { doc, getDoc, collection, getDocs, query, where } from 'firebase/firestore';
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

export default function SermonDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [sermon, setSermon] = useState<Sermon | null>(null);
  const [relatedSermons, setRelatedSermons] = useState<Sermon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    fetchSermon();
  }, [params.id]);
  
  const fetchSermon = async () => {
    try {
      const sermonDoc = await getDoc(doc(db, 'sermons', params.id as string));
      if (sermonDoc.exists()) {
        const sermonData = { id: sermonDoc.id, ...sermonDoc.data() } as Sermon;
        setSermon(sermonData);
        
        // Fetch related sermons from same series
        const relatedQuery = query(
          collection(db, 'sermons'),
          where('series', '==', sermonData.series)
        );
        const relatedSnapshot = await getDocs(relatedQuery);
        const related = relatedSnapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() } as Sermon))
          .filter(s => s.id !== sermonData.id)
          .slice(0, 3);
        setRelatedSermons(related);
      } else {
        router.push('/sermons');
      }
    } catch (error) {
      console.error('Error fetching sermon:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🎥</div>
          <p className="text-gray-600">Loading sermon...</p>
        </div>
      </div>
    );
  }
  
  if (!sermon) return null;
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Back Button */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <button
            onClick={() => router.push('/sermons')}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Sermons
          </button>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        {/* YouTube Embedded Player */}
        <div className="aspect-video mb-8 rounded-xl overflow-hidden shadow-2xl">
          <iframe
            width="100%"
            height="100%"
            src={`https://www.youtube.com/embed/${sermon.videoId}`}
            title={sermon.title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="w-full h-full"
          ></iframe>
        </div>
        
        {/* Sermon Details */}
        <div className="bg-white rounded-xl shadow-md p-8 mb-8">
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <span className="px-4 py-2 bg-red-100 text-red-800 rounded-full text-sm font-semibold">
              📅 {new Date(sermon.date).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </span>
            <span className="px-4 py-2 bg-purple-100 text-purple-800 rounded-full text-sm font-semibold">
              📚 {sermon.series}
            </span>
          </div>
          
          <h1 className="text-4xl font-bold text-gray-900 mb-4">{sermon.title}</h1>
          
          <p className="text-xl text-gray-700 mb-6">
            <span className="font-semibold">Speaker:</span> {sermon.speaker}
          </p>
          
          <div className="prose max-w-none">
            <p className="text-gray-700 text-lg leading-relaxed whitespace-pre-wrap">
              {sermon.description}
            </p>
          </div>
          
          {/* Share Buttons */}
          <div className="mt-8 pt-8 border-t">
            <p className="text-sm font-semibold text-gray-700 mb-3">Share this sermon:</p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  alert('Link copied to clipboard!');
                }}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors"
              >
                📋 Copy Link
              </button>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Share on Facebook
              </a>
              <a
                href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(sermon.title)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Share on Twitter
              </a>
            </div>
          </div>
        </div>
        
        {/* Related Sermons */}
        {relatedSermons.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              More from {sermon.series}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedSermons.map(related => (
                <Link 
                  key={related.id} 
                  href={`/sermons/${related.id}`}
                  className="group"
                >
                  <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all">
                    <div className="relative h-32 bg-gradient-to-br from-red-100 via-orange-100 to-yellow-100">
                      <img 
                        src={related.thumbnail || `https://img.youtube.com/vi/${related.videoId}/hqdefault.jpg`}
                        alt={related.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
                        <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center opacity-80 group-hover:opacity-100">
                          <span className="text-white text-lg ml-0.5">▶</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="text-xs text-gray-500 mb-1">
                        {new Date(related.date).toLocaleDateString()}
                      </p>
                      <h3 className="font-bold text-gray-900 group-hover:text-red-600 transition-colors line-clamp-2">
                        {related.title}
                      </h3>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
