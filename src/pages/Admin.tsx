import React, { useState, useEffect } from 'react';
import { supabase, Profile, Analysis, CreditTransaction } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { isAdmin } from '../lib/auth';
import { Navigate } from 'react-router-dom';
import {
  Users,
  Activity,
  Coins,
  FileText,
  Search,
  Plus,
  Minus,
  Trash2,
  Shield,
  TrendingUp,
  DollarSign,
} from 'lucide-react';

export function Admin() {
  const { profile } = useAuth();
  const [users, setUsers] = useState<Profile[]>([]);
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAnalyses: 0,
    totalCreditsDistributed: 0,
    activeUsers: 0,
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
  const [creditAmount, setCreditAmount] = useState(0);
  const [activeTab, setActiveTab] = useState<'users' | 'analyses' | 'transactions'>('users');

  useEffect(() => {
    if (profile && isAdmin(profile)) {
      fetchData();
    }
  }, [profile]);

  const fetchData = async () => {
    const [usersRes, analysesRes, transactionsRes] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('analyses').select('*').order('created_at', { ascending: false }).limit(100),
      supabase
        .from('credit_transactions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100),
    ]);

    if (usersRes.data) {
      setUsers(usersRes.data);
      setStats((prev) => ({
        ...prev,
        totalUsers: usersRes.data.length,
        activeUsers: usersRes.data.filter((u) => u.is_active).length,
      }));
    }

    if (analysesRes.data) {
      setAnalyses(analysesRes.data);
      setStats((prev) => ({
        ...prev,
        totalAnalyses: analysesRes.data.length,
      }));
    }

    if (transactionsRes.data) {
      setTransactions(transactionsRes.data);
      const totalCredits = transactionsRes.data
        .filter((t) => t.transaction_type === 'charge')
        .reduce((sum, t) => sum + t.amount, 0);
      setStats((prev) => ({
        ...prev,
        totalCreditsDistributed: totalCredits,
      }));
    }
  };

  const handleAddCredit = async (userId: string, amount: number) => {
    try {
      const { error } = await supabase.rpc('adjust_user_credits', {
        p_user_id: userId,
        p_amount: amount,
        p_transaction_type: 'charge',
        p_description: `شحن من الأدمن: ${amount} رصيد`,
        p_admin_id: profile?.id,
      });

      if (error) throw error;
      fetchData();
      setSelectedUser(null);
      setCreditAmount(0);
    } catch (error) {
      console.error('Error adding credit:', error);
    }
  };

  const handleToggleUserStatus = async (userId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_active: !currentStatus })
        .eq('id', userId);

      if (error) throw error;
      fetchData();
    } catch (error) {
      console.error('Error toggling user status:', error);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا المستخدم؟ سيتم حذف جميع بياناته بشكل نهائي.')) {
      return;
    }

    try {
      const { error } = await supabase.from('profiles').delete().eq('id', userId);

      if (error) throw error;
      fetchData();
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  if (!profile || !isAdmin(profile)) {
    return <Navigate to="/dashboard" />;
  }

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6" dir="rtl">
      <div className="bg-gradient-to-r from-red-500 to-pink-600 rounded-2xl p-8 text-white shadow-xl">
        <div className="flex items-center gap-4 mb-4">
          <Shield className="w-16 h-16" />
          <div>
            <h1 className="text-3xl font-bold">لوحة تحكم الأدمن</h1>
            <p className="text-white/90">إدارة كاملة للمستخدمين والبيانات</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
          <div className="bg-white/10 backdrop-blur rounded-lg p-4">
            <Users className="w-8 h-8 mb-2" />
            <p className="text-white/80 text-sm">إجمالي المستخدمين</p>
            <p className="text-3xl font-bold">{stats.totalUsers}</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg p-4">
            <Activity className="w-8 h-8 mb-2" />
            <p className="text-white/80 text-sm">المستخدمون النشطون</p>
            <p className="text-3xl font-bold">{stats.activeUsers}</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg p-4">
            <TrendingUp className="w-8 h-8 mb-2" />
            <p className="text-white/80 text-sm">إجمالي التحليلات</p>
            <p className="text-3xl font-bold">{stats.totalAnalyses}</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg p-4">
            <DollarSign className="w-8 h-8 mb-2" />
            <p className="text-white/80 text-sm">الرصيد الموزع</p>
            <p className="text-3xl font-bold">{stats.totalCreditsDistributed}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('users')}
          className={`px-6 py-3 font-semibold transition ${
            activeTab === 'users'
              ? 'border-b-2 border-red-500 text-red-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            <span>المستخدمون</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab('analyses')}
          className={`px-6 py-3 font-semibold transition ${
            activeTab === 'analyses'
              ? 'border-b-2 border-red-500 text-red-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            <span>التحليلات</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab('transactions')}
          className={`px-6 py-3 font-semibold transition ${
            activeTab === 'transactions'
              ? 'border-b-2 border-red-500 text-red-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5" />
            <span>المعاملات</span>
          </div>
        </button>
      </div>

      {activeTab === 'users' && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="ابحث عن مستخدم..."
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">الاسم</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">البريد</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">الهاتف</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">الرصيد</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">الحالة</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">{user.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{user.email}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{user.phone || '-'}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-blue-600">{user.credits}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          user.is_active
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {user.is_active ? 'نشط' : 'معطل'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setCreditAmount(0);
                          }}
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                          title="شحن رصيد"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleToggleUserStatus(user.id, user.is_active)}
                          className="p-1 text-orange-600 hover:bg-orange-50 rounded"
                          title={user.is_active ? 'تعطيل' : 'تفعيل'}
                        >
                          <Shield className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded"
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'analyses' && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">المستخدم</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">النوع</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">التاريخ</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">الرصيد المستخدم</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {analyses.map((analysis) => {
                  const user = users.find((u) => u.id === analysis.user_id);
                  return (
                    <tr key={analysis.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-900">{user?.name || '-'}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{analysis.personality_type}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {new Date(analysis.created_at).toLocaleDateString('ar-SA')}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-blue-600">
                        {analysis.credits_used}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'transactions' && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">المستخدم</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">النوع</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">المبلغ</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">الرصيد بعد</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">الوصف</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {transactions.map((transaction) => {
                  const user = users.find((u) => u.id === transaction.user_id);
                  return (
                    <tr key={transaction.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-900">{user?.name || '-'}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            transaction.transaction_type === 'charge'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {transaction.transaction_type}
                        </span>
                      </td>
                      <td
                        className={`px-4 py-3 text-sm font-semibold ${
                          transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {transaction.amount > 0 ? '+' : ''}
                        {transaction.amount}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{transaction.balance_after}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {transaction.description || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {new Date(transaction.created_at).toLocaleDateString('ar-SA')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">شحن رصيد</h2>
            <p className="text-gray-600 mb-4">
              المستخدم: <span className="font-semibold">{selectedUser.name}</span>
            </p>
            <p className="text-gray-600 mb-4">
              الرصيد الحالي: <span className="font-semibold text-blue-600">{selectedUser.credits}</span>
            </p>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                مقدار الرصيد المراد إضافته
              </label>
              <input
                type="number"
                value={creditAmount}
                onChange={(e) => setCreditAmount(parseInt(e.target.value) || 0)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="أدخل المبلغ"
                min="1"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => handleAddCredit(selectedUser.id, creditAmount)}
                disabled={creditAmount <= 0}
                className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-green-600 hover:to-green-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                شحن
              </button>
              <button
                onClick={() => {
                  setSelectedUser(null);
                  setCreditAmount(0);
                }}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
