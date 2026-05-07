import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { products, cart, search } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { getSampleProductById, getFeaturedSampleProducts, sampleProducts } from '../../utils/sampleProducts';

export default function ProductDetail({ initialProduct = null, initialRelated = [] }) {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();
  const [product, setProduct] = useState(initialProduct);
  const [related, setRelated] = useState(initialRelated);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(!initialProduct);
  const [error, setError] = useState('');
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState('');

  useEffect(() => {
    if (!id) return;
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await products.get(id);
      setProduct(result);
      const relatedResult = await search.related(id, 5);
      setRelated(relatedResult.items || []);
    } catch (err) {
      const sampleProduct = getSampleProductById(id);
      if (sampleProduct) {
        setProduct(sampleProduct);
        setRelated(getFeaturedSampleProducts(5).filter((item) => item.id !== sampleProduct.id));
        setError('');
      } else {
        setError('Product not found. Showing sample catalog only.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    setAddingToCart(true);
    setCartMessage('');
    try {
      await cart.add(product.id, quantity);
      setCartMessage('Added to cart!');
      setTimeout(() => setCartMessage(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to add to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading product...</div></Layout>;
  if (error) return <Layout><div className="error-message bg-red-50 p-4 rounded">{error}</div></Layout>;
  if (!product) return <Layout><div className="text-center text-gray-600">Product not found</div></Layout>;

  return (
    <Layout>
      <div className="space-y-8">
        <section className="overflow-hidden rounded-sm border border-slate-200 bg-white shadow-sm">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="relative min-h-[24rem] overflow-hidden bg-slate-100">
              <img
                src={product.image || `https://via.placeholder.com/800x800.png?text=${encodeURIComponent(product.title)}`}
                alt={product.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-950/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 space-y-4 p-6 text-white">
                <span className="badge bg-white text-slate-900">{product.badge || 'Featured'}</span>
                <div>
                  <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">{product.title}</h1>
                  <p className="mt-3 max-w-xl text-sm leading-6 text-white/90 md:text-base">{product.description}</p>
                </div>
                <div className="flex flex-wrap gap-3 text-sm text-white/85">
                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1">{product.category || 'General'}</span>
                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1">{product.seller || 'NepC seller'}</span>
                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1">{product.rating || 4.8}★ / {product.reviews || 0} reviews</span>
                </div>
              </div>
            </div>

            <div className="space-y-6 p-6 md:p-8">
              <div className="space-y-2">
                <div className="text-4xl font-semibold tracking-tight text-slate-950">NPR {product.price.toLocaleString()}</div>
                <span className={`badge ${product.stock > 0 ? 'badge-success' : 'badge-error'}`}>
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </span>
                <p className="text-sm text-slate-500">{product.highlight || 'Quality checked and ready to ship.'}</p>
              </div>

              {cartMessage && <div className="success-message rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-800">{cartMessage}</div>}

              <div className="card space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Quantity</label>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="btn-secondary h-12 w-12 px-0"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="input-field w-24 text-center"
                      min="1"
                      max={product.stock}
                    />
                    <button
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      className="btn-secondary h-12 w-12 px-0"
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={addingToCart || product.stock === 0}
                  className="btn-primary w-full py-3 text-base"
                >
                  {addingToCart ? 'Adding...' : 'Add to Cart'}
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="card space-y-2">
                  <h3 className="font-semibold text-slate-950">Seller information</h3>
                  <p className="text-sm text-slate-600">{product.seller || 'Trusted marketplace seller with strong fulfilment support.'}</p>
                </div>

                <div className="card space-y-2">
                  <h3 className="font-semibold text-slate-950">Product details</h3>
                  <ul className="space-y-1 text-sm text-slate-600">
                    <li><strong>Category:</strong> {product.category || 'General'}</li>
                    <li><strong>Currency:</strong> {product.currency || 'NPR'}</li>
                    <li><strong>SKU:</strong> {String(product.id).slice(0, 12)}</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="section-shell">
          <h2 className="section-title">Related products</h2>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
            {related.map((item) => (
              <a key={item.id} href={`/products/${item.id}`} className="card group hover:-translate-y-1 hover:shadow-lg">
                <div className="relative mb-3 h-28 overflow-hidden rounded-2xl bg-slate-100">
                  <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 to-transparent" />
                  <span className="absolute bottom-3 left-3 badge bg-white text-slate-900">{item.badge || 'Suggested'}</span>
                </div>
                <h4 className="mb-2 text-sm font-semibold text-slate-950 group-hover:text-sky-600">{item.title}</h4>
                <div className="text-base font-semibold text-slate-950">NPR {item.price.toLocaleString()}</div>
              </a>
            ))}
          </div>
        </section>
      )}
      </div>
    </Layout>
  );
}

export async function getStaticPaths() {
  return {
    paths: sampleProducts.map((product) => ({ params: { id: product.id } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const product = getSampleProductById(params.id);
  const related = product
    ? getFeaturedSampleProducts(5).filter((item) => item.id !== product.id)
    : [];

  return {
    props: {
      initialProduct: product,
      initialRelated: related,
    },
  };
}
