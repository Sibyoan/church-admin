'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { collection, updateDoc, deleteDoc, doc, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';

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

export default function BlogPage() {
  const router = useRouter();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Fetch blogs from Firestore
  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      // Try without ordering first to see if we can fetch data
      const querySnapshot = await getDocs(collection(db, 'blogs'));
      console.log('Total blog documents found:', querySnapshot.size);
      
      const blogsData = querySnapshot.docs.map(doc => {
        const data = doc.data();
        console.log('Blog document:', doc.id, data);
        return {
          id: doc.id,
          title: data.title || 'Untitled',
          slug: data.slug || '',
          content: data.content || '',
          status: data.status || 'draft',
          image: data.image || '',
          createdAt: data.createdAt || new Date().toISOString(),
          updatedAt: data.updatedAt || new Date().toISOString()
        };
      }) as Blog[];
      
      // Sort by date in JavaScript
      blogsData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      setBlogs(blogsData);
    } catch (error) {
      console.error('Error fetching blogs:', error);
      alert('Error loading blogs. Check console for details.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this blog post?')) {
      try {
        await deleteDoc(doc(db, 'blogs', id));
        setBlogs(blogs.filter(blog => blog.id !== id));
      } catch (error) {
        console.error('Error deleting blog:', error);
        alert('Failed to delete blog post');
      }
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: 'draft' | 'published') => {
    try {
      const newStatus = currentStatus === 'draft' ? 'published' : 'draft';
      await updateDoc(doc(db, 'blogs', id), {
        status: newStatus,
        updatedAt: new Date().toISOString()
      });
      setBlogs(blogs.map(blog => 
        blog.id === id ? { ...blog, status: newStatus } : blog
      ));
    } catch (error) {
      console.error('Error updating blog status:', error);
      alert('Failed to update blog status');
    }
  };
  
  const publishedCount = blogs.filter(p => p.status === 'published').length;
  const draftCount = blogs.filter(p => p.status === 'draft').length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">📝</div>
          <p className="text-gray-600">Loading blogs...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Blog Management</h1>
        <p className="text-gray-600">Create and manage your blog posts.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {/* Total Posts */}
        <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Posts</p>
              <p className="text-4xl font-bold text-gray-900">{blogs.length}</p>
            </div>
            <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">📝</span>
            </div>
          </div>
        </div>

        {/* Published */}
        <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Published</p>
              <p className="text-4xl font-bold text-gray-900">{publishedCount}</p>
            </div>
            <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">✅</span>
            </div>
          </div>
        </div>

        {/* Drafts */}
        <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Drafts</p>
              <p className="text-4xl font-bold text-gray-900">{draftCount}</p>
            </div>
            <div className="w-14 h-14 bg-yellow-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">📄</span>
            </div>
          </div>
        </div>
      </div>

      {/* Create Post Section */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
              <span className="text-3xl">✍️</span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Create Blog Post</h3>
              <p className="text-sm text-gray-600">Write and publish your blog content</p>
            </div>
          </div>
          <button 
            onClick={() => router.push('/admin/blog/new')}
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            <span className="mr-2 text-xl">+</span>
            Create New Post
          </button>
        </div>
      </div>

      {/* Blog Posts Section */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Blog Posts</h2>
          <span className="text-sm text-gray-600">{blogs.length} posts</span>
        </div>
        {/* Blog Posts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {blogs.map(post => (
            <div key={post.id} className="bg-gray-50 rounded-xl overflow-hidden hover:shadow-xl transition-shadow group">
              {/* Featured Image */}
              <div className="h-48 bg-gradient-to-br from-purple-100 via-blue-100 to-pink-100 flex items-center justify-center relative overflow-hidden">
                {post.image ? (
                  <img 
                    src={post.image} 
                    alt={post.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-6xl">📝</span>
                )}
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100 gap-2">
                  <button 
                    onClick={() => router.push(`/admin/blog/${post.id}/edit`)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
                  >
                    ✏️ Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(post.id)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium transition-colors"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    post.status === 'published' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {post.status === 'published' ? '✓ Published' : '📄 Draft'}
                  </span>
                  <span className="text-xs text-gray-500">{new Date(post.createdAt).toLocaleDateString()}</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-1 truncate">{post.title}</h3>
                <p className="text-sm text-gray-500 mb-3 font-mono bg-gray-100 px-2 py-1 rounded truncate">
                  /{post.slug}
                </p>
                <button 
                  onClick={() => handleToggleStatus(post.id, post.status)}
                  className="w-full px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  {post.status === 'draft' ? '📤 Publish' : '📥 Unpublish'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {blogs.length === 0 && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No blog posts yet</h3>
            <p className="text-gray-500 mb-6">Create your first blog post to get started</p>
            <button 
              onClick={() => router.push('/admin/blog/new')}
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold shadow-lg"
            >
              <span className="mr-2 text-xl">+</span>
              Create First Post
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
