import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { orders, payments, addresses } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function Checkout() {
  const router = useRouter();
  const { order_id } = router.query;
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [userAddresses, setUserAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedAddress, setSelectedAddress] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('khalti');
  const [processing, setProcessing] = useState(false);

  const paymentMethods = [
    { id: 'khalti', name: 'Khalti', icon: '🏦' },
    { id: 'esewa', name: 'eSewa', icon: '💳' },
    { id: 'imepay', name: 'IME Pay', icon: '💰' },
    { id: 'COD', name: 'Cash on Delivery', icon: '🚚' },
  ];

  useEffect(() => {
    if (!user || !order_id) {
      router.push('/login');
      return;
    }
    loadCheckoutData();
  }, [user, order_id, router]);

  const loadCheckoutData = async () => {
    setLoading(true);
    setError('');
    try {
      const orderResult = await orders.get(order_id);
      setOrder(orderResult);
      
      const addressResult = await addresses.list();
      setUserAddresses(addressResult.addresses || []);
      
      if (addressResult.addresses && addressResult.addresses.length > 0) {
        setSelectedAddress(addressResult.addresses[0].id);
      }
    } catch (err) {
      setError(err.message || 'Failed to load checkout');
    } finally {
      setLoading(false);
    }
  };

  const handleInitiatePayment = async () => {
    if (!selectedAddress && selectedPaymentMethod !== 'COD') {
      setError('Please select a delivery address');
      return;
    }

    setProcessing(true);
    setError('');

    try {
      const response = await payments.initiate(order_id, selectedPaymentMethod);
      
      if (response.payment && response.payment.payment_url) {
        // Redirect to payment gateway
        window.location.href = response.payment.payment_url;
      } else {
        setError('Payment initiation failed');
      }
    } catch (err) {
      setError(err.message || 'Failed to initiate payment');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading checkout...</div></Layout>;
  if (!order) return <Layout><div className="text-center text-gray-600">Order not found</div></Layout>;

  return (
    <Layout>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Checkout Form */}
        <div className="md:col-span-2 space-y-6">
          <h1 className="text-3xl font-bold">Checkout</h1>

          {error && <div className="error-message bg-red-50 p-4 rounded">{error}</div>}

          {/* Delivery Address */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Delivery Address</h2>
            
            {userAddresses.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-gray-600 mb-4">No addresses found</p>
                <button
                  onClick={() => router.push('/addresses')}
                  className="btn-primary"
                >
                  Add Address
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {userAddresses.map(addr => (
                  <label key={addr.id} className="flex items-center p-3 border border-gray-200 rounded cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="address"
                      value={addr.id}
                      checked={selectedAddress === addr.id}
                      onChange={(e) => setSelectedAddress(e.target.value)}
                    />
                    <div className="ml-3 flex-1">
                      <p className="font-medium">{addr.municipality}, {addr.district}</p>
                      <p className="text-sm text-gray-600">{addr.street}, Ward {addr.ward}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Payment Method</h2>
            <div className="space-y-2">
              {paymentMethods.map(method => (
                <label key={method.id} className="flex items-center p-3 border border-gray-200 rounded cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="payment"
                    value={method.id}
                    checked={selectedPaymentMethod === method.id}
                    onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                  />
                  <div className="ml-3 flex-1">
                    <p className="font-medium">{method.icon} {method.name}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Order Total</span>
                <span className="font-bold">NPR {order.total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Status</span>
                <span className="badge badge-warning">{order.status}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="md:col-span-1">
          <div className="card sticky top-24 space-y-4">
            <h2 className="text-xl font-bold">Order Total</h2>
            
            <div className="space-y-2 border-b border-gray-200 pb-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>NPR {order.total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>NPR 0</span>
              </div>
            </div>

            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span className="text-blue-600">NPR {order.total.toLocaleString()}</span>
            </div>

            <button
              onClick={handleInitiatePayment}
              disabled={processing || !selectedAddress}
              className="btn-primary w-full py-3 text-lg"
            >
              {processing ? 'Processing...' : `Pay NPR ${order.total.toLocaleString()}`}
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
