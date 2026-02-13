'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { AdminProvider } from '@/lib/context/AdminContext';
import './animations.css';

const navigation = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: '📊' },
  { name: 'Donations', href: '/admin/donations', icon: '💰' },
  { name: 'Blog', href: '/admin/blog', icon: '📝' },
  { name: 'Gallery', href: '/admin/gallery', icon: '🖼️' },
  { name: 'Events', href: '/admin/events', icon: '📅' },
  { name: 'Sermons', href: '/admin/sermons', icon: '🎥' },
  { name: 'Prayers', href: '/admin/prayers', icon: '🙏' },
  { name: 'Settings', href: '/admin/settings', icon: '⚙️' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Don't show layout for login page
  if (pathname === '/admin/login') {
    return <AdminProvider>{children}</AdminProvider>;
  }

  const handleLogout = () => {
    localStorage.removeItem('isAdminAuthenticated');
    router.push('/admin/login');
  };

  return (
    <AdminProvider>
      <div className="min-h-screen bg-gray-100">
        {/* Mobile sidebar backdrop */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-gray-600 bg-opacity-75 z-20 lg:hidden modal-backdrop"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-gradient-to-b from-blue-900 to-blue-800 transform transition-all duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0 sidebar-slide-in' : '-translate-x-full'
        }`}>
          <div className="flex flex-col h-full">
            {/* Logo */}
            <div className="flex items-center justify-between h-16 px-6 bg-blue-950 animate-fade-in">
              <div className="flex items-center">
                <span className="text-2xl icon-bounce">⛪</span>
                <h1 className="ml-3 text-xl font-bold text-white">Church Admin</h1>
              </div>
              <button 
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden text-white hover:text-gray-300 transition-smooth"
              >
                ✕
              </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
              {navigation.map((item, index) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 animate-fade-in animate-delay-${index * 100} ${
                      isActive
                        ? 'bg-blue-700 text-white shadow-lg scale-105'
                        : 'text-blue-100 hover:bg-blue-700 hover:text-white hover:scale-105'
                    }`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <span className="text-xl mr-3 icon-bounce">{item.icon}</span>
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            {/* User Section */}
            <div className="p-4 border-t border-blue-700 animate-fade-in-up">
              <div className="flex items-center px-4 py-3 bg-blue-700 rounded-lg card-hover">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold animate-bounce-in">
                    A
                  </div>
                </div>
                <div className="ml-3 flex-1">
                  <p className="text-sm font-medium text-white">Admin User</p>
                  <p className="text-xs text-blue-200">admin@church.com</p>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="mt-3 w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-smooth button-hover ripple"
              >
                <span className="mr-2">🚪</span>
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="lg:pl-64">
          {/* Top bar */}
          <div className="sticky top-0 z-10 flex items-center justify-between h-16 px-4 bg-white border-b border-gray-200 lg:px-8 animate-slide-down shadow-sm">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-gray-500 hover:text-gray-700 transition-smooth"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            
            <div className="flex-1 lg:flex lg:items-center lg:justify-between">
              <h2 className="text-2xl font-semibold text-gray-800 ml-4 lg:ml-0 animate-fade-in">
                {navigation.find(item => item.href === pathname)?.name || 'Dashboard'}
              </h2>
              
              <div className="hidden lg:flex items-center space-x-4 animate-fade-in">
                <div className="relative">
                  <input
                    type="search"
                    placeholder="Search..."
                    className="w-64 px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-smooth"
                  />
                </div>
                <button className="relative p-2 text-gray-400 hover:text-gray-600 transition-smooth icon-bounce">
                  <span className="text-xl">🔔</span>
                  <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                </button>
              </div>
            </div>
          </div>

          {/* Page content */}
          <main className="p-4 lg:p-8">
            <div className="animate-fade-in-up">
              {children}
            </div>
          </main>
        </div>
      </div>
    </AdminProvider>
  );
}
