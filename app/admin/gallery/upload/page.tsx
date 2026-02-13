'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { uploadToCloudinary, validateImageFile } from '@/lib/cloudinary';

export default function UploadImagePage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    category: 'Services',
    url: '/placeholder.jpg',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [showCustomCategory, setShowCustomCategory] = useState(false);
  const [customCategory, setCustomCategory] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string>('');

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file
      const validation = validateImageFile(file);
      if (!validation.valid) {
        alert(validation.error);
        return;
      }

      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCategoryChange = (value: string) => {
    if (value === 'custom') {
      setShowCustomCategory(true);
      setFormData({ ...formData, category: '' });
    } else {
      setShowCustomCategory(false);
      setCustomCategory('');
      setFormData({ ...formData, category: value });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!selectedFile) {
      alert('Please select an image to upload');
      return;
    }

    setIsSubmitting(true);
    setUploadProgress('Uploading image to Cloudinary...');
    
    try {
      // Upload to Cloudinary
      const uploadResult = await uploadToCloudinary(selectedFile, 'gallery');
      setUploadProgress('Saving to database...');
      
      const finalCategory = showCustomCategory ? customCategory : formData.category;
      
      // Save to Firebase with Cloudinary URL
      await addDoc(collection(db, 'gallery'), {
        title: formData.title,
        category: finalCategory,
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
        uploadedAt: new Date().toISOString(),
      });
      
      setUploadProgress('Success!');
      router.push('/admin/gallery');
    } catch (error) {
      console.error('Error uploading image:', error);
      alert(error instanceof Error ? error.message : 'Failed to upload image');
      setIsSubmitting(false);
      setUploadProgress('');
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-t-xl mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
              <span className="text-2xl">📤</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold">Upload Image</h2>
              <p className="text-purple-100 text-xs mt-0.5">
                Add a new image to your gallery
              </p>
            </div>
          </div>
          <button
            onClick={() => router.push('/admin/gallery')}
            className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-smooth"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="flex-1 flex flex-col space-y-6">
        {/* Image Upload Area */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <label className="flex items-center text-sm font-bold text-gray-900 mb-4">
            <span className="mr-2 text-xl">📸</span>
            Upload Image
            <span className="ml-1 text-red-500">*</span>
          </label>
          
          <div className="border-2 border-dashed border-purple-300 rounded-xl p-8 text-center hover:border-purple-500 transition-colors bg-gradient-to-br from-purple-50 to-pink-50">
            <input
              type="file"
              id="file-upload"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            
            {previewUrl ? (
              <div className="space-y-4">
                <div className="relative inline-block">
                  <img 
                    src={previewUrl} 
                    alt="Preview" 
                    className="max-h-64 rounded-xl shadow-lg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      setPreviewUrl('');
                    }}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600 shadow-lg transition-all hover:scale-110"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <p className="text-sm text-gray-700 font-medium">
                  {selectedFile?.name}
                </p>
                <label
                  htmlFor="file-upload"
                  className="inline-block px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 cursor-pointer transition-all shadow-md hover:shadow-lg text-sm font-semibold"
                >
                  Change Image
                </label>
              </div>
            ) : (
              <label htmlFor="file-upload" className="cursor-pointer block">
                <div className="space-y-3">
                  <div className="text-6xl">📤</div>
                  <div>
                    <p className="text-lg font-bold text-gray-900 mb-1">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-sm text-gray-600">
                      PNG, JPG, GIF up to 10MB
                    </p>
                  </div>
                  <div className="pt-2">
                    <span className="inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all shadow-md hover:shadow-lg text-base font-semibold">
                      Select Image
                    </span>
                  </div>
                </div>
              </label>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <label className="flex items-center text-sm font-bold text-gray-900 mb-2">
              <span className="mr-2 text-xl">🏷️</span>
              Title
              <span className="ml-1 text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Enter image title..."
              style={{ color: '#111827', backgroundColor: 'white' }}
              className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-base focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-smooth"
            />
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm">
            <label className="flex items-center text-sm font-bold text-gray-900 mb-2">
              <span className="mr-2 text-xl">📁</span>
              Category
              <span className="ml-1 text-red-500">*</span>
            </label>
            <select
              value={showCustomCategory ? 'custom' : formData.category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              style={{ color: '#111827', backgroundColor: 'white' }}
              className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-base focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-smooth"
            >
              <option value="Services">Services</option>
              <option value="Youth">Youth</option>
              <option value="Outreach">Outreach</option>
              <option value="Events">Events</option>
              <option value="Prayer">Prayer</option>
              <option value="custom">✏️ Custom Category...</option>
            </select>
            
            {showCustomCategory && (
              <div className="mt-3">
                <input
                  type="text"
                  required
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Enter custom category..."
                  style={{ color: '#111827', backgroundColor: 'white' }}
                  className="w-full border-2 border-purple-300 rounded-lg px-4 py-3 text-base focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-smooth"
                />
                <p className="text-xs text-gray-600 mt-2 flex items-center">
                  <span className="mr-1">💡</span>
                  Type your own category name
                </p>
              </div>
            )}
          </div>
        </div>

        {uploadProgress && (
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <svg className="animate-spin h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-sm font-medium text-gray-900">{uploadProgress}</p>
            </div>
          </div>
        )}

        <div className="flex gap-4">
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
                  <span className="mr-2 text-xl">✨</span>
                  Add Image
                </>
              )}
            </span>
          </button>
          <button
            type="button"
            onClick={() => router.push('/admin/gallery')}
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
