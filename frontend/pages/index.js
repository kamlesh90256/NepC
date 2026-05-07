import Link from 'next/link';
import Layout from '../components/Layout';
import { getFeaturedSampleProducts, sampleCategories } from '../utils/sampleProducts';

export default function Home() {
  const featuredProducts = getFeaturedSampleProducts(4);

  return (
    <Layout>
      <div className="space-y-6 md:space-y-8">
        <section className="overflow-hidden rounded-sm border border-slate-200 bg-white shadow-sm">
          <div className="grid gap-0 lg:grid-cols-[2fr_1fr]">
            <div className="bg-sky-600 px-6 py-8 text-white md:px-8 md:py-10">
              <div className="max-w-2xl space-y-6">
                <span className="badge bg-white text-sky-700">Big Deals</span>
                <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
                  Shop the best deals on products, electronics, fashion and more.
                </h1>
                <p className="max-w-xl text-base leading-7 text-sky-50 md:text-lg">
                  A Flipkart-style storefront with strong category discovery, deal banners, and sample products ready for browsing.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link href="/products"><button className="btn-secondary">Shop now</button></Link>
                  <Link href="/register"><button className="btn-primary">Start selling</button></Link>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 px-6 py-8 md:px-8">
              <div className="rounded-sm border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">Top offers</div>
                    <div className="text-xs text-slate-500">Deals refreshed daily</div>
                  </div>
                  <span className="badge badge-warning">Limited time</span>
                </div>
                <div className="space-y-3">
                  {featuredProducts.slice(0, 3).map((product) => (
                    <div key={product.id} className="flex items-center gap-3 rounded-sm border border-slate-200 p-3">
                      <img
                        src={product.image}
                        alt={product.title}
                        className="h-14 w-14 rounded-sm object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-slate-900">{product.title}</div>
                        <div className="text-xs text-slate-500">{product.highlight}</div>
                      </div>
                      <div className="text-sm font-semibold text-slate-900">NPR {product.price.toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 rounded-sm border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-5">
          {sampleCategories.map((category) => (
            <div key={category.name} className="rounded-sm border border-slate-200 bg-slate-50 p-4 text-center">
              <div className="text-sm font-semibold text-slate-900">{category.name}</div>
              <div className="mt-1 text-xs text-slate-500">{category.description}</div>
            </div>
          ))}
        </section>

        <section className="section-shell">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="section-title">Best selling products</h2>
              <p className="section-subtitle">Sample catalog laid out in a familiar marketplace style.</p>
            </div>
            <Link href="/products"><button className="btn-secondary">View all</button></Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <Link key={product.id} href={`/products/${product.id}`}>
                <article className="group h-full cursor-pointer rounded-sm border border-slate-200 bg-white transition hover:shadow-md">
                  <div className="relative h-44 overflow-hidden bg-slate-100">
                    <img src={product.image} alt={product.title} className="h-full w-full object-cover" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end bg-gradient-to-t from-slate-950/55 to-transparent p-4">
                      <span className="badge bg-white text-slate-900">{product.badge}</span>
                    </div>
                  </div>
                  <div className="space-y-3 p-4">
                    <h3 className="text-sm font-semibold text-slate-900 group-hover:text-sky-700">{product.title}</h3>
                    <p className="text-xs leading-5 text-slate-600">{product.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold text-slate-900">NPR {product.price.toLocaleString()}</span>
                      <span className="text-xs font-medium text-emerald-700">{product.rating}★</span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="section-shell">
            <h2 className="section-title">Deals of the day</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-sm bg-sky-50 p-4">
                <div className="text-sm font-semibold text-sky-700">Mobiles</div>
                <div className="mt-1 text-sm text-slate-600">Up to 40% off on selected models</div>
              </div>
              <div className="rounded-sm bg-amber-50 p-4">
                <div className="text-sm font-semibold text-amber-700">Home appliances</div>
                <div className="mt-1 text-sm text-slate-600">Great prices on essentials</div>
              </div>
              <div className="rounded-sm bg-emerald-50 p-4">
                <div className="text-sm font-semibold text-emerald-700">Fashion</div>
                <div className="mt-1 text-sm text-slate-600">Fresh styles for every season</div>
              </div>
              <div className="rounded-sm bg-rose-50 p-4">
                <div className="text-sm font-semibold text-rose-700">Beauty</div>
                <div className="mt-1 text-sm text-slate-600">Curated self-care picks</div>
              </div>
            </div>
          </div>

          <div className="section-shell">
            <h2 className="section-title">Why shoppers browse here</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-sm bg-slate-50 p-4">
                <h3 className="text-sm font-semibold text-slate-900">Clear pricing</h3>
                <p className="mt-1 text-sm text-slate-600">NPR pricing with no clutter.</p>
              </div>
              <div className="rounded-sm bg-slate-50 p-4">
                <h3 className="text-sm font-semibold text-slate-900">Trusted signals</h3>
                <p className="mt-1 text-sm text-slate-600">Ratings, stock, and seller labels.</p>
              </div>
              <div className="rounded-sm bg-slate-50 p-4">
                <h3 className="text-sm font-semibold text-slate-900">Category-first navigation</h3>
                <p className="mt-1 text-sm text-slate-600">Quick browse through familiar sections.</p>
              </div>
              <div className="rounded-sm bg-slate-50 p-4">
                <h3 className="text-sm font-semibold text-slate-900">Seller-ready foundation</h3>
                <p className="mt-1 text-sm text-slate-600">Built to extend into marketplace flows.</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
