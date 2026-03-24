import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase, Analysis } from '../lib/supabase';
import { Scale, Shield, Gavel, FileSearch, TrendingUp, MessageSquare, FileText, Activity } from 'lucide-react';

const personalities = [
  {
    id: 'consultant',
    title: 'محامي استشاري',
    description: 'تحليل قانوني شامل للمستندات والعقود',
    icon: Scale,
    color: 'blue',
    path: '/consultant',
  },
  {
    id: 'defense',
    title: 'محامي دفاع',
    description: 'إعداد مذكرات الدفاع واستراتيجيات الترافع',
    icon: Shield,
    color: 'green',
    path: '/defense',
  },
  {
    id: 'judge',
    title: 'قاضي افتراضي',
    description: 'تقييم محايد للقضايا وتوقع الأحكام',
    icon: Gavel,
    color: 'purple',
    path: '/judge',
  },
  {
    id: 'analyst',
    title: 'محلل قانوني',
    description: 'تحليل معمق للقضايا والسوابق القضائية',
    icon: FileSearch,
    color: 'orange',
    path: '/analyst',
  },
  {
    id: 'financial',
    title: 'محلل مالي',
    description: 'تحليل الجدارة الائتمانية والمخاطر المالية',
    icon: TrendingUp,
    color: 'red',
    path: '/financial',
  },
];

const colorClasses = {
  blue: 'from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700',
  green: 'from-green-500 to-green-600 hover:from-green-600 hover:to-green-700',
  purple: 'from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700',
  orange: 'from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700',
  red: 'from-red-500 to-red-600 hover:from-red-600 hover:to-red-700',
};

export function Dashboard() {
  const { profile } = useAuth();
  const [recentAnalyses, setRecentAnalyses] = useState<Analysis[]>([]);
  const [stats, setStats] = useState({ total: 0, thisMonth: 0 });

  useEffect(() => {
    if (profile) {
      fetchRecentAnalyses();
      fetchStats();
    }
  }, [profile]);

  const fetchRecentAnalyses = async () => {
    const { data } = await supabase
      .from('analyses')
      .select('*')
      .eq('user_id', profile?.id)
      .order('created_at', { ascending: false })
      .limit(5);

    if (data) setRecentAnalyses(data);
  };

  const fetchStats = async () => {
    const { data } = await supabase
      .from('analyses')
      .select('id, created_at')
      .eq('user_id', profile?.id);

    if (data) {
      const thisMonth = data.filter((a) => {
        const date = new Date(a.created_at);
        const now = new Date();
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      });

      setStats({
        total: data.length,
        thisMonth: thisMonth.length,
      });
    }
  };

  return (
    <div className="space-y-8" dir="rtl">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-white shadow-xl">
        <h1 className="text-3xl font-bold mb-2">مرحباً، {profile?.name}</h1>
        <p className="text-blue-100 text-lg">اختر الخدمة القانونية المناسبة لاحتياجاتك</p>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/10 backdrop-blur rounded-lg p-4">
            <p className="text-blue-100 text-sm">الرصيد المتبقي</p>
            <p className="text-3xl font-bold">{profile?.credits}</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg p-4">
            <p className="text-blue-100 text-sm">التحليلات هذا الشهر</p>
            <p className="text-3xl font-bold">{stats.thisMonth}</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg p-4">
            <p className="text-blue-100 text-sm">إجمالي التحليلات</p>
            <p className="text-3xl font-bold">{stats.total}</p>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">الخدمات القانونية</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {personalities.map((personality) => {
            const Icon = personality.icon;
            return (
              <Link
                key={personality.id}
                to={personality.path}
                className={`bg-gradient-to-br ${
                  colorClasses[personality.color as keyof typeof colorClasses]
                } rounded-xl p-6 text-white shadow-lg hover:shadow-2xl transition transform hover:scale-105`}
              >
                <Icon className="w-12 h-12 mb-4" />
                <h3 className="text-xl font-bold mb-2">{personality.title}</h3>
                <p className="text-white/90 text-sm">{personality.description}</p>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Link
          to="/consultation"
          className="bg-gradient-to-br from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 rounded-xl p-8 text-white shadow-lg hover:shadow-2xl transition transform hover:scale-105"
        >
          <MessageSquare className="w-12 h-12 mb-4" />
          <h3 className="text-2xl font-bold mb-2">استشارة فورية</h3>
          <p className="text-white/90">محادثة مباشرة مع مستشارك القانوني الذكي</p>
        </Link>

        <Link
          to="/templates"
          className="bg-gradient-to-br from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 rounded-xl p-8 text-white shadow-lg hover:shadow-2xl transition transform hover:scale-105"
        >
          <FileText className="w-12 h-12 mb-4" />
          <h3 className="text-2xl font-bold mb-2">النماذج القانونية</h3>
          <p className="text-white/90">نماذج جاهزة حسب قانون كل دولة</p>
        </Link>
      </div>

      {recentAnalyses.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">آخر التحليلات</h2>
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="divide-y divide-gray-200">
              {recentAnalyses.map((analysis) => (
                <div key={analysis.id} className="p-4 hover:bg-gray-50 transition">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Activity className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="font-semibold text-gray-900">
                          {personalities.find((p) => p.id === analysis.personality_type)?.title}
                        </p>
                        <p className="text-sm text-gray-600">
                          {analysis.input_text.substring(0, 100)}...
                        </p>
                      </div>
                    </div>
                    <div className="text-left">
                      <p className="text-sm text-gray-500">
                        {new Date(analysis.created_at).toLocaleDateString('ar-SA')}
                      </p>
                      <p className="text-xs text-gray-400">
                        {new Date(analysis.created_at).toLocaleTimeString('ar-SA')}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
