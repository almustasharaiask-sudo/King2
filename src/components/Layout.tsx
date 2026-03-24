import React from 'react';
import { Navigate, Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { signOut, isAdmin } from '../lib/auth';
import { Scale, Home, MessageSquare, FileText, Settings, LogOut, Shield, Coins } from 'lucide-react';

export function Layout() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user || !profile) {
    return <Navigate to="/login" />;
  }

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <nav className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-8">
              <Link to="/dashboard" className="flex items-center gap-2 text-xl font-bold text-blue-600">
                <Scale className="w-8 h-8" />
                <span>المستشار AI</span>
              </Link>

              <div className="hidden md:flex gap-6">
                <Link to="/dashboard" className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition">
                  <Home className="w-5 h-5" />
                  <span>الرئيسية</span>
                </Link>
                <Link to="/consultation" className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition">
                  <MessageSquare className="w-5 h-5" />
                  <span>استشارة فورية</span>
                </Link>
                <Link to="/templates" className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition">
                  <FileText className="w-5 h-5" />
                  <span>النماذج القانونية</span>
                </Link>
                {isAdmin(profile) && (
                  <Link to="/admin" className="flex items-center gap-2 text-red-600 hover:text-red-700 transition">
                    <Shield className="w-5 h-5" />
                    <span>لوحة الإدارة</span>
                  </Link>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-lg border border-blue-200">
                <Coins className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-blue-700">{profile.credits}</span>
                <span className="text-sm text-gray-600">رصيد</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-700">{profile.name}</p>
                  <p className="text-xs text-gray-500">{profile.email}</p>
                </div>
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt={profile.name} className="w-10 h-10 rounded-full" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                    {profile.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>

              <button
                onClick={handleLogout}
                className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                title="تسجيل الخروج"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="text-center text-sm text-gray-600">
            <p className="mb-2">⚠️ إخلاء مسؤولية: المستشار AI أداة مساعدة بالذكاء الاصطناعي ولا تغني عن الاستشارة القانونية المتخصصة.</p>
            <p>للاستفسار: <a href="mailto:Infaalmustasharai@gmail.com" className="text-blue-600 hover:underline">Infaalmustasharai@gmail.com</a></p>
            <p className="mt-2 text-xs text-gray-500">جميع الحقوق محفوظة © 2024 المستشار AI</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user || !profile) {
    return <Navigate to="/login" />;
  }

  if (adminOnly && !isAdmin(profile)) {
    return <Navigate to="/dashboard" />;
  }

  return <>{children}</>;
}
