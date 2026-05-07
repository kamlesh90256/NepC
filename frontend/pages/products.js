import { useState, useEffect } from 'react';
import Link from 'next/link';
import Layout from '../components/Layout';
import { products, search } from '../utils/api';
import { searchSampleProducts } from '../utils/sampleProducts';

export default function Products() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    q: '',
    sort: 'newest',
    min_price: '',
    max_price: '',
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async (searchFilters = filters) => {
    setLoading(true);
    setError('');
    try {
      const query = searchFilters.q;
      if (query) {
        const result = await search.products(query, {
          min_price: searchFilters.min_price,
          max_price: searchFilters.max_price,
          sort: searchFilters.sort,
        });
        setItems(result.items || searchSampleProducts(query, searchFilters));
      } else {
        const result = await products.list({
          sort: searchFilters.sort,
          min_price: searchFilters.min_price,
          max_price: searchFilters.max_price,
        });
        setItems(result.items || searchSampleProducts('', searchFilters));
      }
    } catch (err) {
      setItems(searchSampleProducts(filters.q, searchFilters));
      setError('Showing sample products while the API is unavailable.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    const newFilters = { ...filters, [name]: value };
    setFilters(newFilters);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadProducts(filters);
  };

  return (
    <Layout>
      <div className="mb-8 rounded-sm border border-slate-200 bg-white px-6 py-8 shadow-sm md:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="badge badge-success">Curated sample catalog</span>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 md:text-5xl">Browse products with a familiar marketplace feel.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 md:text-base">
              Search, filter, and discover sample products in a layout inspired by mainstream commerce sites.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center text-sm text-slate-600">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="text-lg font-semibold text-slate-950">6</div>
              <div>sample items</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="text-lg font-semibold text-slate-950">NPR</div>
              <div>local pricing</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="text-lg font-semibold text-slate-950">4.8★</div>
              <div>avg rating</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
        {/* Filters Sidebar */}
        <div className="md:col-span-1">
          <div className="card sticky top-24">
            <h3 className="text-lg font-semibold text-slate-950">Filters</h3>
            <p className="mt-1 text-sm text-slate-500">Search the curated catalog.</p>
            <form onSubmit={handleSearch} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Search</label>
                <input
                  type="text"
                  name="q"
                  value={filters.q}
                  onChange={handleFilterChange}
                  className="input-field"
                  placeholder="Search products..."
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Min Price (NPR)</label>
                <input
                  type="number"
                  name="min_price"
                  value={filters.min_price}
                  onChange={handleFilterChange}
                  className="input-field"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Max Price (NPR)</label>
                <input
                  type="number"
                  name="max_price"
                  value={filters.max_price}
                  onChange={handleFilterChange}
                  className="input-field"
                  placeholder="999999"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Sort By</label>
                <select
                  name="sort"
                  value={filters.sort}
                  onChange={handleFilterChange}
                  className="input-field"
                >
                  <option value="newest">Newest</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>

              <button
                type="submit"
                className="btn-primary w-full"
              >
                Apply Filters
              </button>
            </form>
          </div>
        </div>

        {/* Products Grid */}
        <div className="md:col-span-3">
          {error && <div className="error-message mb-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-800">{error}</div>}

          {loading ? (
            <div className="loading">Loading products...</div>
          ) : items.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center text-slate-600">No products found</div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {items.map((product) => (
                <Link key={product.id} href={`/products/${product.id}`}>
                  <article className="group h-full cursor-pointer overflow-hidden rounded-sm border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
                    <div className="relative h-48 overflow-hidden bg-slate-100">
                      <img
                        src={product.image || `https://via.placeholder.com/800x800.png?text=${encodeURIComponent(product.title)}`}
                        alt={product.title}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-slate-950/60 to-transparent p-4 text-white">
                        <span className="badge bg-white text-slate-900">{product.badge || 'Featured'}</span>
                        <span className="text-sm text-white/85">{product.category || 'Product'}</span>
                      </div>
                    </div>
                    <div className="space-y-4 p-5">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="text-lg font-semibold text-slate-950 group-hover:text-sky-600">{product.title}</h3>
                          <span className="text-sm font-semibold text-amber-600">{product.rating || 4.8}★</span>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-slate-600">{product.description}</p>
                      </div>
                      <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                        <div>
                          <span className="block text-xl font-semibold text-slate-950">NPR {Number(product.price).toLocaleString()}</span>
                          <span className="text-xs text-slate-500">{product.seller || 'NepC partner seller'}</span>
                        </div>
                        <span className={`badge ${product.stock > 0 ? 'badge-success' : 'badge-error'}`}>
                          {product.stock > 0 ? `${product.stock} left` : 'Out of stock'}
                        </span>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
