'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  createdAt: string;
}

export default function EditEventPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id as string;
  
  const [event, setEvent] = useState<Event | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    category: '',
  });
  const [timeMode, setTimeMode] = useState<'custom' | 'picker'>('picker');
  const [startHour, setStartHour] = useState('6');
  const [startMinute, setStartMinute] = useState('00');
  const [startPeriod, setStartPeriod] = useState('PM');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateTimeFromPicker = () => {
    const timeString = `${startHour}:${startMinute} ${startPeriod}`;
    setFormData({ ...formData, time: timeString });
  };

  useEffect(() => {
    fetchEvent();
  }, [eventId]);

  const fetchEvent = async () => {
    try {
      const eventDoc = await getDoc(doc(db, 'events', eventId));
      if (eventDoc.exists()) {
        const eventData = { id: eventDoc.id, ...eventDoc.data() } as Event;
        setEvent(eventData);
        setFormData({
          title: eventData.title,
          description: eventData.description,
          date: eventData.date,
          time: eventData.time || '',
          location: eventData.location || '',
          category: eventData.category || '',
        });
      } else {
        alert('Event not found');
        router.push('/admin/events');
      }
    } catch (error) {
      console.error('Error fetching event:', error);
      alert('Failed to load event');
      router.push('/admin/events');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await updateDoc(doc(db, 'events', eventId), formData);
      router.push('/admin/events');
    } catch (error) {
      console.error('Error updating event:', error);
      alert('Failed to update event');
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">📅</div>
          <p className="text-gray-600">Loading event...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-t-xl mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
              <span className="text-2xl">📅</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold">Edit Event</h2>
              <p className="text-purple-100 text-xs mt-0.5">
                Update event details
              </p>
            </div>
          </div>
          <button
            onClick={() => router.push('/admin/events')}
            className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-smooth"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
        <div className="flex-1 space-y-6">
          {/* Title */}
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <label className="flex items-center text-sm font-bold text-gray-900 mb-2">
              <span className="mr-2 text-xl">📝</span>
              Event Title
              <span className="ml-1 text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Enter event title..."
              style={{ color: '#111827', backgroundColor: 'white' }}
              className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-base focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-smooth"
            />
          </div>

          {/* Date */}
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <label className="flex items-center text-sm font-bold text-gray-900 mb-2">
              <span className="mr-2 text-xl">📆</span>
              Event Date
              <span className="ml-1 text-red-500">*</span>
            </label>
            <input
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              style={{ color: '#111827', backgroundColor: 'white' }}
              className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-base focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-smooth"
            />
          </div>

          {/* Time */}
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <label className="flex items-center text-sm font-bold text-gray-900 mb-2">
              <span className="mr-2 text-xl">🕒</span>
              Event Time
            </label>
            
            {/* Toggle between picker and custom */}
            <div className="flex gap-2 mb-4">
              <button
                type="button"
                onClick={() => setTimeMode('picker')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  timeMode === 'picker'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Time Picker
              </button>
              <button
                type="button"
                onClick={() => setTimeMode('custom')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  timeMode === 'custom'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Custom Text
              </button>
            </div>

            {timeMode === 'picker' ? (
              <div className="space-y-4">
                {/* Start Time */}
                <div>
                  <label className="text-xs text-gray-600 mb-2 block font-semibold">Event Time</label>
                  <div className="flex gap-2">
                    <select
                      value={startHour}
                      onChange={(e) => { setStartHour(e.target.value); setTimeout(updateTimeFromPicker, 0); }}
                      style={{ color: '#111827', backgroundColor: 'white' }}
                      className="flex-1 border-2 border-gray-300 rounded-lg px-3 py-2 text-base focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    >
                      {Array.from({ length: 12 }, (_, i) => i + 1).map(h => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                    <select
                      value={startMinute}
                      onChange={(e) => { setStartMinute(e.target.value); setTimeout(updateTimeFromPicker, 0); }}
                      style={{ color: '#111827', backgroundColor: 'white' }}
                      className="flex-1 border-2 border-gray-300 rounded-lg px-3 py-2 text-base focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    >
                      {['00', '15', '30', '45'].map(m => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                    <select
                      value={startPeriod}
                      onChange={(e) => { setStartPeriod(e.target.value); setTimeout(updateTimeFromPicker, 0); }}
                      style={{ color: '#111827', backgroundColor: 'white' }}
                      className="flex-1 border-2 border-gray-300 rounded-lg px-3 py-2 text-base focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    >
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>
                </div>

                {/* Preview */}
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                  <p className="text-sm text-purple-900">
                    <span className="font-semibold">Preview:</span> {startHour}:{startMinute} {startPeriod}
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <input
                  type="text"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  placeholder="e.g., All Day, Friday 6:00 PM - Sunday 2:00 PM"
                  style={{ color: '#111827', backgroundColor: 'white' }}
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-base focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-smooth"
                />
                <p className="text-xs text-gray-500 mt-2">Enter time in any format you prefer</p>
              </div>
            )}
          </div>

          {/* Location */}
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <label className="flex items-center text-sm font-bold text-gray-900 mb-2">
              <span className="mr-2 text-xl">📍</span>
              Location
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="Enter event location..."
              style={{ color: '#111827', backgroundColor: 'white' }}
              className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-base focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-smooth"
            />
          </div>

          {/* Category */}
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <label className="flex items-center text-sm font-bold text-gray-900 mb-2">
              <span className="mr-2 text-xl">🏷️</span>
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              style={{ color: '#111827', backgroundColor: 'white' }}
              className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-base focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-smooth"
            >
              <option value="">Select a category</option>
              <option value="Youth">Youth</option>
              <option value="Worship">Worship</option>
              <option value="Prayer">Prayer</option>
              <option value="Community">Community</option>
              <option value="Outreach">Outreach</option>
              <option value="Bible Study">Bible Study</option>
              <option value="Fellowship">Fellowship</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Description */}
          <div className="bg-white rounded-lg p-6 shadow-sm flex-1">
            <label className="flex items-center text-sm font-bold text-gray-900 mb-2">
              <span className="mr-2 text-xl">📄</span>
              Description
              <span className="ml-1 text-red-500">*</span>
            </label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe the event..."
              rows={8}
              style={{ color: '#111827', backgroundColor: 'white' }}
              className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-base focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-smooth resize-none"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex gap-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg hover:from-purple-700 hover:to-pink-700 font-bold text-base shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
                  Update Event
                </>
              )}
            </span>
          </button>
          <button
            type="button"
            onClick={() => router.push('/admin/events')}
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
