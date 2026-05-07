import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '../components/Layout';
import { orders, tracking } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [userOrders, setUserOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [trackingInfo, setTrackingInfo] = useState(null);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    loadOrders();
  }, [user, router]);

  const loadOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await orders.list();
      setUserOrders(result.orders || []);
    } catch (err) {
      setError(err.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleTrackOrder = async (orderId) => {
    try {
      const result = await tracking.get(orderId);
      setSelectedOrder(orderId);
      setTrackingInfo(result);
    } catch (err) {
      setError(err.message || 'Failed to load tracking info');
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (loading) return <Layout><div className="loading">Loading profile...</div></Layout>;

  return (
    <Layout>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="md:col-span-1">
          <div className="card space-y-4">
            <h2 className="text-xl font-bold">My Account</h2>
            
            <div className="space-y-2 border-b border-gray-200 pb-4">
              <p><strong>Name:</strong> {user?.full_name || 'N/A'}</p>
              <p><strong>Email:</strong> {user?.email}</p>
              <p><strong>Role:</strong> <span className="badge badge-success">{user?.role}</span></p>
            </div>

            <div className="space-y-2">
              <Link href="/addresses">
                <button className="btn-secondary w-full text-left">📍 My Addresses</button>
              </Link>
              
              {user?.role === 'Seller' && (
                <Link href="/seller">
                  <button className="btn-secondary w-full text-left">🏪 Seller Dashboard</button>
                </Link>
              )}

              {user?.role === 'Admin' && (
                <Link href="/admin">
                  <button className="btn-secondary w-full text-left">⚙️ Admin Dashboard</button>
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="btn-danger w-full text-left"
              >
                🚪 Logout
              </button>
            </div>
          </div>
        </div>

        {/* Orders */}
        <div className="md:col-span-3">
          <h1 className="text-3xl font-bold mb-6">My Orders</h1>

          {error && <div className="error-message bg-red-50 p-4 rounded mb-4">{error}</div>}

          {userOrders.length === 0 ? (
            <div className="card text-center py-8">
              <p className="text-gray-600 mb-4">You haven't placed any orders yet</p>
              <Link href="/products">
                <button className="btn-primary">Start Shopping</button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {userOrders.map(order => (
                <div key={order.id} className="card">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-lg">Order #{order.id.slice(0, 8)}</h3>
                      <p className="text-sm text-gray-600">
                        {new Date(order.created_at).toLocaleDateString('en-NP')}
                      </p>
                    </div>
                    <div className="space-y-1 text-right">
                      <p className="text-2xl font-bold text-blue-600">NPR {order.total.toLocaleString()}</p>
                      <span className={`badge ${
                        order.payment_status === 'paid' ? 'badge-success' : 'badge-warning'
                      }`}>
                        {order.payment_status}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between pt-4 border-t border-gray-200">
                    <div>
                      <p className="text-sm text-gray-600">Status: {order.status}</p>
                    </div>
                    <div className="space-x-2">
                      <button
                        onClick={() => handleTrackOrder(order.id)}
                        className="btn-secondary text-sm"
                      >
                        Track Order
                      </button>
                      <Link href={`/order/${order.id}`}>
                        <button className="btn-secondary text-sm">View Details</button>
                      </Link>
                    </div>
                  </div>

                  {selectedOrder === order.id && trackingInfo && (
                    <div className="mt-4 pt-4 border-t border-gray-200 space-y-2">
                      <h4 className="font-bold">Tracking Information</h4>
                      <p className="text-sm">
                        <strong>Carrier:</strong> {trackingInfo.delivery_partner}
                      </p>
                      <p className="text-sm">
                        <strong>Tracking #:</strong> {trackingInfo.tracking_number}
                      </p>
                      <p className="text-sm">
                        <strong>Status:</strong> <span className="badge badge-success">{trackingInfo.status}</span>
                      </p>
                      {trackingInfo.scheduled_date && (
                        <p className="text-sm">
                          <strong>Delivery:</strong> {new Date(trackingInfo.scheduled_date).toLocaleDateString('en-NP')}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
