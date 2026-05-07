import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { addresses } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function Addresses() {
  const router = useRouter();
  const { user } = useAuth();
  const [userAddresses, setUserAddresses] = useState([]);
  const [regions, setRegions] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    region: '',
    district: '',
    municipality: '',
    ward: '',
    street: '',
  });

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    loadData();
  }, [user, router]);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [addressResult, regionResult] = await Promise.all([
        addresses.list(),
        addresses.regions(),
      ]);
      setUserAddresses(addressResult.addresses || []);
      setRegions(regionResult);
    } catch (err) {
      setError(err.message || 'Failed to load addresses');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addresses.create(formData);
      setFormData({ region: '', district: '', municipality: '', ward: '', street: '' });
      setShowForm(false);
      loadData();
    } catch (err) {
      setError(err.message || 'Failed to add address');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure?')) return;
    try {
      await addresses.delete(id);
      loadData();
    } catch (err) {
      setError(err.message || 'Failed to delete address');
    }
  };

  if (loading) return <Layout><div className="loading">Loading addresses...</div></Layout>;

  const districts = formData.region ? (regions.districts?.[formData.region] || []) : [];

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">My Addresses</h1>

        {error && <div className="error-message bg-red-50 p-4 rounded mb-4">{error}</div>}

        {/* Add Address Form */}
        {showForm && (
          <div className="card mb-6 space-y-4">
            <h2 className="text-xl font-bold">Add New Address</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Region</label>
                  <select
                    name="region"
                    value={formData.region}
                    onChange={handleChange}
                    required
                    className="input-field"
                  >
                    <option value="">Select region</option>
                    {regions.regions?.map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">District</label>
                  <select
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    required
                    className="input-field"
                  >
                    <option value="">Select district</option>
                    {districts.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Municipality</label>
                <input
                  type="text"
                  name="municipality"
                  value={formData.municipality}
                  onChange={handleChange}
                  required
                  className="input-field"
                  placeholder="e.g., Kathmandu Metropolitan City"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Ward</label>
                  <input
                    type="text"
                    name="ward"
                    value={formData.ward}
                    onChange={handleChange}
                    required
                    className="input-field"
                    placeholder="e.g., 1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Street/Building</label>
                  <input
                    type="text"
                    name="street"
                    value={formData.street}
                    onChange={handleChange}
                    required
                    className="input-field"
                    placeholder="Main Street"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button type="submit" className="btn-primary">Save Address</button>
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

        {/* Addresses List */}
        <div className="space-y-4">
          {userAddresses.length === 0 && !showForm ? (
            <div className="card text-center py-8">
              <p className="text-gray-600 mb-4">No addresses saved yet</p>
              <button
                onClick={() => setShowForm(true)}
                className="btn-primary"
              >
                Add First Address
              </button>
            </div>
          ) : (
            <>
              {userAddresses.map(addr => (
                <div key={addr.id} className="card space-y-2">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-bold text-lg">
                        {addr.municipality}, {addr.district}
                      </h3>
                      <p className="text-gray-600">
                        {addr.street}, Ward {addr.ward}
                      </p>
                      <p className="text-sm text-gray-500 mt-2">{addr.region}</p>
                    </div>
                    <button
                      onClick={() => handleDelete(addr.id)}
                      className="btn-danger text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}

              {!showForm && (
                <button
                  onClick={() => setShowForm(true)}
                  className="btn-primary w-full py-3"
                >
                  + Add Another Address
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
