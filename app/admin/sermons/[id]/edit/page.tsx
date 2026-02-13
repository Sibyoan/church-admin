'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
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
  youtubeUrl?: string; // For backward compatibility
}

export default function EditSermonPage() {
  const router = useRouter();
  const params = useParams();
  const sermonId = params.id as string;
  
  const [sermon, setSermon] = useState<Sermon | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    speaker: '',
    series: '',
    videoId: '',
    date: '',
    thumbnail: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchSermon();
  }, [sermonId]);

  const fetchSermon = async () => {
    try {
      const sermonDoc = await getDoc(doc(db, 'sermons', sermonId));
      if (sermonDoc.exists()) {
        const sermonData = { id: sermonDoc.id, ...sermonDoc.data() } as Sermon;
        setSermon(sermonData);
        
        // Handle both old and new format
        let videoId = sermonData.videoId || '';
        if (!videoId && sermonData.youtubeUrl) {
          // Extract video ID from old YouTube URL format
          const patterns = [
            /(?:youtube\.com\/watch\?v=)([^&\n?#]+)/,
            /(?:youtu\.be\/)([^&\n?#]+)/,
            /(?:youtube\.com\/embed\/)([^&\n?#]+)/,
            /(?:youtube\.com\/shorts\/)([^&\n?#]+)/
          ];
          
          for (const pattern of patterns) {
            const match = sermonData.youtubeUrl.match(pattern);
            if (match && match[1]) {
              videoId = match[1];
              break;
            }
          }
        }
        
        setFormData({
          title: sermonData.title || '',
          description: sermonData.description || '',
          speaker: sermonData.speaker || '',
          series: sermonData.series || '',
          videoId: videoId,
          date: sermonData.date || '',
          thumbnail: sermonData.thumbnail || '',
        });
      } else {
        alert('Sermon not found');
        router.push('/admin/sermons');
      }
    } catch (error) {
      console.error('Error fetching sermon:', error);
      alert('Failed to load sermon');
      router.push('/admin/sermons');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const updateData: any = {
        title: formData.title,
        description: formData.description,
        speaker: formData.speaker,
        series: formData.series,
        videoId: formData.videoId,
        date: formData.date,
      };
      
      if (formData.thumbnail) {
        updateData.thumbnail = formData.thumbnail;
      }
      
      await updateDoc(doc(db, 'sermons', sermonId), updateData);
      router.push('/admin/sermons');
    } catch (error) {
      console.error('Error updating sermon:', error);
      alert('Failed to update sermon');
      setIsSubmitting(false);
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

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-orange-600 text-white p-6 rounded-t-xl mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
              <span className="text-2xl">🎥</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold">Edit Sermon</h2>
              <p className="text-red-100 text-xs mt-0.5">
                Update sermon details
              </p>
            </div>
          </div>
          <button
            onClick={() => router.push('/admin/sermons')}
            className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-smooth"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="flex-1 flex flex-col space-y-6">
        {/* Title */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <label className="flex items-center text-sm font-bold text-gray-900 mb-2">
            <span className="mr-2 text-xl">📝</span>
            Sermon Title
            <span className="ml-1 text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Enter sermon title..."
            style={{ color: '#111827', backgroundColor: 'white' }}
            className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-base focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-smooth"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Speaker */}
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <label className="flex items-center text-sm font-bold text-gray-900 mb-2">
              <span className="mr-2 text-xl">👤</span>
              Speaker
              <span className="ml-1 text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.speaker}
              onChange={(e) => setFormData({ ...formData, speaker: e.target.value })}
              placeholder="e.g., Pastor John David"
              style={{ color: '#111827', backgroundColor: 'white' }}
              className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-base focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-smooth"
            />
          </div>

          {/* Series */}
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <label className="flex items-center text-sm font-bold text-gray-900 mb-2">
              <span className="mr-2 text-xl">📚</span>
              Series
              <span className="ml-1 text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.series}
              onChange={(e) => setFormData({ ...formData, series: e.target.value })}
              placeholder="e.g., Faith Foundations"
              style={{ color: '#111827', backgroundColor: 'white' }}
              className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-base focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-smooth"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* YouTube Video ID */}
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <label className="flex items-center text-sm font-bold text-gray-900 mb-2">
              <span className="mr-2 text-xl">🎬</span>
              YouTube Video ID
              <span className="ml-1 text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.videoId}
              onChange={(e) => setFormData({ ...formData, videoId: e.target.value })}
              placeholder="e.g., dQw4w9WgXcQ"
              style={{ color: '#111827', backgroundColor: 'white' }}
              className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-base focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-smooth font-mono text-sm"
            />
            <p className="text-xs text-gray-500 mt-2">From youtube.com/watch?v=<strong>VIDEO_ID</strong></p>
          </div>

          {/* Date */}
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <label className="flex items-center text-sm font-bold text-gray-900 mb-2">
              <span className="mr-2 text-xl">📆</span>
              Date
              <span className="ml-1 text-red-500">*</span>
            </label>
            <input
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              style={{ color: '#111827', backgroundColor: 'white' }}
              className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-base focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-smooth"
            />
          </div>
        </div>

        {/* Thumbnail (Optional) */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <label className="flex items-center text-sm font-bold text-gray-900 mb-2">
            <span className="mr-2 text-xl">🖼️</span>
            Custom Thumbnail URL (Optional)
          </label>
          <input
            type="url"
            value={formData.thumbnail}
            onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
            placeholder="https://example.com/thumbnail.jpg"
            style={{ color: '#111827', backgroundColor: 'white' }}
            className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-base focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-smooth font-mono text-sm"
          />
          <p className="text-xs text-gray-500 mt-2">Leave empty to use YouTube's default thumbnail</p>
        </div>

        {/* Description */}
        <div className="bg-white rounded-lg p-6 shadow-sm flex-1 flex flex-col">
          <label className="flex items-center text-sm font-bold text-gray-900 mb-2">
            <span className="mr-2 text-xl">📄</span>
            Description
            <span className="ml-1 text-red-500">*</span>
          </label>
          <textarea
            required
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe the sermon..."
            rows={8}
            style={{ color: '#111827', backgroundColor: 'white' }}
            className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-base focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-smooth resize-none"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-gradient-to-r from-red-600 to-orange-600 text-white px-6 py-3 rounded-lg hover:from-red-700 hover:to-orange-700 font-bold text-base shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="flex items-center justify-center">
              {isSubmitting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </>
              ) : (
                <>
                  <span className="mr-2 text-xl">💾</span>
                  Update Sermon
                </>
              )}
            </span>
          </button>
          <button
            type="button"
            onClick={() => router.push('/admin/sermons')}
            className="flex-1 bg-gray-200 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-300 font-bold text-base transition-smooth"
          >
            <span className="flex items-center justify-center">
              <span className="mr-2 text-xl">✕</span>
              Cancel
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
