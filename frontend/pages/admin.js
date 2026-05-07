import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { admin } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [activeTab, setActiveTab] = useState('stats');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'Admin') {
      router.push('/');
      return;
    }
    loadDashboard();
  }, [user, router]);

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsResult, usersResult, sellersResult] = await Promise.all([
        admin.stats(),
        admin.users(),
        admin.sellers(),
      ]);
      setStats(statsResult.stats);
      setUsers(usersResult.users || []);
      setSellers(sellersResult.sellers || []);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySeller = async (sellerId) => {
    try {
      await admin.verifySeller(sellerId, true);
      loadDashboard();
    } catch (err) {
      setError(err.message || 'Failed to verify seller');
    }
  };

  if (loading) return <Layout><div className="loading">Loading dashboard...</div></Layout>;

  return (
    <Layout>
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

      {error && <div className="error-message bg-red-50 p-4 rounded mb-4">{error}</div>}

      {/* Stats */}
      {activeTab === 'stats' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <h3 className="text-gray-600 text-sm">Total Users</h3>
            <p className="text-4xl font-bold text-blue-600 mt-2">{stats.users}</p>
          </div>
          <div className="card">
            <h3 className="text-gray-600 text-sm">Total Sellers</h3>
            <p className="text-4xl font-bold text-green-600 mt-2">{stats.sellers}</p>
          </div>
          <div className="card">
            <h3 className="text-gray-600 text-sm">Total Orders</h3>
            <p className="text-4xl font-bold text-purple-600 mt-2">{stats.orders}</p>
          </div>
          <div className="card">
            <h3 className="text-gray-600 text-sm">Total Revenue</h3>
            <p className="text-2xl font-bold text-orange-600 mt-2">
              NPR {(stats.revenue / 1000000).toFixed(1)}M
            </p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b border-gray-200">
        {['stats', 'users', 'sellers'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-2 font-medium capitalize ${
              activeTab === tab
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Users ({users.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3">Email</th>
                  <th className="text-left p-3">Phone</th>
                  <th className="text-left p-3">Role</th>
                  <th className="text-left p-3">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">{u.email}</td>
                    <td className="p-3">{u.phone}</td>
                    <td className="p-3">
                      <span className="badge badge-success">{u.role || 'Customer'}</span>
                    </td>
                    <td className="p-3 text-xs">
                      {new Date(u.created_at).toLocaleDateString('en-NP')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sellers Tab */}
      {activeTab === 'sellers' && (
        <div className="space-y-4">
          {sellers.map(seller => (
            <div key={seller.id} className="card">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-lg">{seller.shop_name}</h3>
                  <p className="text-sm text-gray-600">Email: {seller.user.email}</p>
                  <p className="text-sm text-gray-600">Phone: {seller.user.phone}</p>
                </div>
                <div className="text-right">
                  {seller.verified ? (
                    <span className="badge badge-success">✓ Verified</span>
                  ) : (
                    <>
                      <span className="badge badge-warning mb-2 block">Pending</span>
                      <button
                        onClick={() => handleVerifySeller(seller.id)}
                        className="btn-primary text-sm"
                      >
                        Verify
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
