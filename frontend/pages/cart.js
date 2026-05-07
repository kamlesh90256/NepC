import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '../components/Layout';
import { cart } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function Cart() {
  const router = useRouter();
  const { user } = useAuth();
  const [cartData, setCartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    loadCart();
  }, [user, router]);

  const loadCart = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await cart.get();
      setCartData(result);
    } catch (err) {
      setError(err.message || 'Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      await cart.removeItem(itemId);
      loadCart();
    } catch (err) {
      setError(err.message || 'Failed to remove item');
    }
  };

  const handleCheckout = async () => {
    try {
      const result = await cart.checkout('COD');
      router.push(`/checkout?order_id=${result.order_id}`);
    } catch (err) {
      setError(err.message || 'Checkout failed');
    }
  };

  if (loading) return <Layout><div className="loading">Loading cart...</div></Layout>;

  const items = cartData?.items || [];
  const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <Layout>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="md:col-span-2">
          <h1 className="text-3xl font-bold mb-6">Shopping Cart</h1>

          {error && <div className="error-message bg-red-50 p-4 rounded mb-4">{error}</div>}

          {items.length === 0 ? (
            <div className="card text-center py-8">
              <p className="text-gray-600 mb-4">Your cart is empty</p>
              <Link href="/products">
                <button className="btn-primary">Continue Shopping</button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map(item => (
                <div key={item.id} className="card flex justify-between items-center">
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{item.title}</h3>
                    <p className="text-gray-600">
                      NPR {item.price.toLocaleString()} × {item.quantity} = NPR {(item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleRemoveItem(item.id)}
                    className="btn-danger"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Checkout Summary */}
        {items.length > 0 && (
          <div className="md:col-span-1">
            <div className="card sticky top-24 space-y-4">
              <h2 className="text-xl font-bold">Order Summary</h2>
              
              <div className="space-y-2 border-b border-gray-200 pb-4">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>NPR {total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>NPR 0</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>NPR 0</span>
                </div>
              </div>

              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-blue-600">NPR {total.toLocaleString()}</span>
              </div>

              <button
                onClick={handleCheckout}
                className="btn-primary w-full py-3"
              >
                Proceed to Checkout
              </button>

              <Link href="/products">
                <button className="btn-secondary w-full">Continue Shopping</button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
