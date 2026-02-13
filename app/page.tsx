import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          Church Admin Panel
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Manage your church operations efficiently
        </p>
        <Link
          href="/admin/login"
          className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 shadow-lg"
        >
          Go to Admin Login
        </Link>
      </div>
    </div>
  );
}
