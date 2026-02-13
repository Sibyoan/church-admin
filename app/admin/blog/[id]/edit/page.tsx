'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { uploadToCloudinary, validateImageFile } from '@/lib/cloudinary';

interface Blog {
  id: string;
  title: string;
  slug: string;
  content: string;
  status: 'draft' | 'published';
  image?: string;
  createdAt: string;
  updatedAt: string;
}

export default function EditBlogPage() {
  const router = useRouter();
  const params = useParams();
  const blogId = params.id as string;
  
  const [blog, setBlog] = useState<Blog | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    content: '',
    status: 'draft' as 'draft' | 'published',
    image: '',
  });
  const [charCount, setCharCount] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string>('');

  useEffect(() => {
    fetchBlog();
  }, [blogId]);

  const fetchBlog = async () => {
    try {
      const blogDoc = await getDoc(doc(db, 'blogs', blogId));
      if (blogDoc.exists()) {
        const blogData = { id: blogDoc.id, ...blogDoc.data() } as Blog;
        setFormData({
          title: blogData.title,
          slug: blogData.slug,
          content: blogData.content,
          status: blogData.status,
          image: blogData.image || '',
        });
        setCharCount(blogData.content.length);
        setPreviewUrl(blogData.image || '');
      } else {
        alert('Blog post not found');
        router.push('/admin/blog');
      }
    } catch (error) {
      console.error('Error fetching blog:', error);
      alert('Failed to load blog post');
      router.push('/admin/blog');
    } finally {
      setIsLoading(false);
    }
  };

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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      let imageUrl = formData.image;
      let publicId = '';

      // Upload new image to Cloudinary if selected
      if (selectedFile) {
        setUploadProgress('Uploading new image to Cloudinary...');
        const uploadResult = await uploadToCloudinary(selectedFile, 'blog');
        imageUrl = uploadResult.secure_url;
        publicId = uploadResult.public_id;
      }

      setUploadProgress('Updating blog post...');
      
      await updateDoc(doc(db, 'blogs', blogId), {
        title: formData.title,
        slug: formData.slug,
        content: formData.content,
        status: formData.status,
        image: imageUrl,
        ...(publicId && { publicId }),
        updatedAt: new Date().toISOString(),
      });
      
      setUploadProgress('Success!');
      router.push('/admin/blog');
    } catch (error) {
      console.error('Error updating blog:', error);
      alert(error instanceof Error ? error.message : 'Failed to update blog post');
      setIsSubmitting(false);
      setUploadProgress('');
    }
  };

  const generateSlug = (title: string) => {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  };

  const handleTitleChange = (title: string) => {
    setFormData({ 
      ...formData, 
      title: title,
      slug: generateSlug(title)
    });
  };

  const handleContentChange = (content: string) => {
    setFormData({ ...formData, content });
    setCharCount(content.length);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">📝</div>
          <p className="text-gray-600">Loading blog post...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-xl mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
              <span className="text-2xl">📝</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold">Edit Blog Post</h2>
              <p className="text-blue-100 text-xs mt-0.5">
                Update your blog post details
              </p>
            </div>
          </div>
          <button
            onClick={() => router.push('/admin/blog')}
            className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-smooth"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="flex-1 flex flex-col space-y-6">
        {/* Post Title */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <label className="flex items-center text-sm font-bold text-gray-900 mb-2">
            <span className="mr-2 text-xl">✍️</span>
            Post Title
            <span className="ml-1 text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Enter an engaging title..."
            style={{ color: '#111827', backgroundColor: 'white' }}
            className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-smooth"
          />
        </div>

        {/* URL Slug */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <label className="flex items-center text-sm font-bold text-gray-900 mb-2">
            <span className="mr-2 text-xl">🔗</span>
            URL Slug
            <span className="ml-1 text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-4 top-3.5 text-gray-400 font-mono text-sm">/blog/</span>
            <input
              type="text"
              required
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              placeholder="url-friendly-slug"
              style={{ color: '#111827', backgroundColor: 'white' }}
              className="w-full border-2 border-gray-300 rounded-lg pl-20 pr-4 py-3 font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-smooth"
            />
          </div>
        </div>

        {/* Featured Image */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <label className="flex items-center text-sm font-bold text-gray-900 mb-2">
            <span className="mr-2 text-xl">📸</span>
            Featured Image
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors bg-gray-50">
            <input
              type="file"
              id="blog-image-upload"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            
            {previewUrl ? (
              <div className="relative inline-block">
                <img 
                  src={previewUrl} 
                  alt="Preview" 
                  className="h-40 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setPreviewUrl('');
                  }}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600 transition-all shadow-lg"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ) : (
              <label htmlFor="blog-image-upload" className="cursor-pointer block">
                <div className="text-5xl mb-2">📤</div>
                <p className="text-sm text-gray-600">Click to upload image</p>
              </label>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-lg p-6 shadow-sm flex-1 flex flex-col">
          <label className="flex items-center justify-between text-sm font-bold text-gray-900 mb-2">
            <span className="flex items-center">
              <span className="mr-2 text-xl">📄</span>
              Content
              <span className="ml-1 text-red-500">*</span>
            </span>
            <span className="text-xs font-normal text-gray-600">
              {charCount} characters
            </span>
          </label>
          <textarea
            required
            value={formData.content}
            onChange={(e) => handleContentChange(e.target.value)}
            placeholder="Write your blog post content here..."
            rows={12}
            style={{ color: '#111827', backgroundColor: 'white' }}
            className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-smooth resize-none"
          />
        </div>

        {/* Upload Progress */}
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

        {/* Publication Status */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <label className="flex items-center text-sm font-bold text-gray-900 mb-3">
            <span className="mr-2 text-xl">🎯</span>
            Publication Status
          </label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, status: 'draft' })}
              className={`p-4 rounded-lg border-2 transition-all ${
                formData.status === 'draft'
                  ? 'border-yellow-500 bg-yellow-50 shadow-md'
                  : 'border-gray-300 hover:border-yellow-300'
              }`}
            >
              <div className="flex items-center justify-center mb-2">
                <span className="text-3xl">📄</span>
              </div>
              <div className="text-center">
                <p className="font-bold text-gray-900 text-sm">Draft</p>
                <p className="text-xs text-gray-600 mt-1">Save without publishing</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setFormData({ ...formData, status: 'published' })}
              className={`p-4 rounded-lg border-2 transition-all ${
                formData.status === 'published'
                  ? 'border-green-500 bg-green-50 shadow-md'
                  : 'border-gray-300 hover:border-green-300'
              }`}
            >
              <div className="flex items-center justify-center mb-2">
                <span className="text-3xl">✅</span>
              </div>
              <div className="text-center">
                <p className="font-bold text-gray-900 text-sm">Published</p>
                <p className="text-xs text-gray-600 mt-1">Make it live immediately</p>
              </div>
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 font-bold text-base shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
                  Update Post
                </>
              )}
            </span>
          </button>
          <button
            type="button"
            onClick={() => router.push('/admin/blog')}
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
