import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { sellers, products } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function SellerDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [products_list, setProducts_list] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [newProduct, setNewProduct] = useState({
    category_id: 1,
    title: '',
    description: '',
    price: '',
    stock: '',
  });

  useEffect(() => {
    if (!user || user.role !== 'Seller') {
      router.push('/');
      return;
    }
    loadDashboard();
  }, [user, router]);

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [profileResult, productsResult] = await Promise.all([
        sellers.profile(),
        sellers.products(),
      ]);
      setProfile(profileResult);
      setProducts_list(productsResult.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await sellers.createProduct({
        category_id: parseInt(newProduct.category_id),
        title: newProduct.title,
        description: newProduct.description,
        price: parseFloat(newProduct.price),
        stock: parseInt(newProduct.stock),
      });
      setNewProduct({ category_id: 1, title: '', description: '', price: '', stock: '' });
      setShowForm(false);
      loadDashboard();
    } catch (err) {
      setError(err.message || 'Failed to add product');
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <h1 className="text-3xl font-bold mb-6">Seller Dashboard</h1>

      {error && <div className="error-message bg-red-50 p-4 rounded mb-4">{error}</div>}

      {/* Profile & Stats */}
      {profile && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card">
            <h3 className="text-gray-600 text-sm">Shop Name</h3>
            <p className="text-2xl font-bold mt-2">{profile.seller.shop_name}</p>
          </div>
          <div className="card">
            <h3 className="text-gray-600 text-sm">Products</h3>
            <p className="text-2xl font-bold text-blue-600 mt-2">{profile.stats.products}</p>
          </div>
          <div className="card">
            <h3 className="text-gray-600 text-sm">Total Sales</h3>
            <p className="text-2xl font-bold text-green-600 mt-2">
              NPR {profile.stats.total_sales.toLocaleString()}
            </p>
          </div>
        </div>
      )}

      {/* Add Product Form */}
      {showForm && (
        <div className="card mb-6 space-y-4">
          <h2 className="text-xl font-bold">Add New Product</h2>
          <form onSubmit={handleAddProduct} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <input
                type="text"
                value={newProduct.title}
                onChange={(e) => setNewProduct({...newProduct, title: e.target.value})}
                required
                className="input-field"
                placeholder="Product title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea
                value={newProduct.description}
                onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                required
                className="input-field"
                rows="4"
                placeholder="Product description"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Price (NPR)</label>
                <input
                  type="number"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                  required
                  className="input-field"
                  placeholder="10000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Stock</label>
                <input
                  type="number"
                  value={newProduct.stock}
                  onChange={(e) => setNewProduct({...newProduct, stock: e.target.value})}
                  required
                  className="input-field"
                  placeholder="100"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button type="submit" className="btn-primary">Add Product</button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Products List */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">My Products ({products_list.length})</h2>
          {!showForm && (
            <button onClick={() => setShowForm(true)} className="btn-primary">
              + Add Product
            </button>
          )}
        </div>

        {products_list.length === 0 ? (
          <p className="text-gray-600">No products yet. Add your first product!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3">Title</th>
                  <th className="text-left p-3">Price</th>
                  <th className="text-left p-3">Stock</th>
                  <th className="text-left p-3">Added</th>
                </tr>
              </thead>
              <tbody>
                {products_list.map(p => (
                  <tr key={p.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">{p.title}</td>
                    <td className="p-3">NPR {p.price.toLocaleString()}</td>
                    <td className="p-3">
                      <span className={`badge ${p.stock > 0 ? 'badge-success' : 'badge-error'}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="p-3 text-xs">
                      {new Date(p.created_at).toLocaleDateString('en-NP')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
