import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <>
      <nav className="navbar">
        <div className="container-max py-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="flex items-center justify-between gap-3 lg:justify-start">
              <Link href="/">
                <span className="flex cursor-pointer items-center gap-3 text-2xl font-bold tracking-tight text-white">
                  <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-white text-lg font-black text-sky-600 shadow-sm">
                    N
                  </span>
                  NepC
                </span>
              </Link>

              <div className="hidden lg:block text-xs text-sky-100">
                Explore the marketplace
              </div>
            </div>

            <form className="flex flex-1 items-center gap-2 rounded-sm bg-white px-3 py-2 shadow-sm lg:max-w-2xl">
              <input
                type="text"
                placeholder="Search for products, brands and more"
                className="w-full border-0 bg-transparent px-0 py-1 text-sm text-slate-900 outline-none focus:ring-0"
              />
              <button type="button" className="rounded-sm bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700">
                Search
              </button>
            </form>

            <div className="flex items-center justify-between gap-3 lg:justify-end">
              <Link href="/products">
                <span className="hidden cursor-pointer text-sm font-medium text-white/95 hover:text-white md:inline-flex">Products</span>
              </Link>

              <Link href="/cart">
                <span className="hidden cursor-pointer text-sm font-medium text-white/95 hover:text-white md:inline-flex">Cart</span>
              </Link>

              {user ? (
                <div className="flex items-center gap-2">
                  <Link href="/profile">
                    <span className="hidden cursor-pointer rounded-sm border border-white/20 bg-white/10 px-3 py-2 text-sm font-medium text-white hover:bg-white/15 md:inline-flex">
                      {user.email}
                    </span>
                  </Link>
                  <button onClick={handleLogout} className="btn-secondary text-sm">
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Link href="/login">
                    <button className="btn-secondary text-sm">Login</button>
                  </Link>
                  <Link href="/register">
                    <button className="btn-primary text-sm">Sign Up</button>
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="mt-3 flex gap-4 overflow-x-auto pb-1 text-sm text-white/90">
            <Link href="/products"><span className="cursor-pointer whitespace-nowrap hover:text-white">All Categories</span></Link>
            <Link href="/products"><span className="cursor-pointer whitespace-nowrap hover:text-white">Mobiles</span></Link>
            <Link href="/products"><span className="cursor-pointer whitespace-nowrap hover:text-white">Fashion</span></Link>
            <Link href="/products"><span className="cursor-pointer whitespace-nowrap hover:text-white">Electronics</span></Link>
            <Link href="/products"><span className="cursor-pointer whitespace-nowrap hover:text-white">Home & Kitchen</span></Link>
            <Link href="/products"><span className="cursor-pointer whitespace-nowrap hover:text-white">Beauty</span></Link>
          </div>
        </div>
      </nav>

      <main className="container-max py-8 md:py-12">
        {children}
      </main>

      <footer className="mt-16 border-t border-slate-200 bg-white py-10 text-slate-600">
        <div className="container-max grid gap-8 md:grid-cols-3">
          <div>
            <div className="text-lg font-semibold text-slate-950">NepC</div>
            <p className="mt-3 max-w-sm text-sm leading-6 text-slate-600">
              A Nepal-focused e-commerce storefront for dependable shopping, seller growth, and polished product discovery.
            </p>
          </div>

          <div>
            <div className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-950">Shop</div>
            <div className="mt-3 flex flex-col gap-2 text-sm">
              <Link href="/products">Products</Link>
              <Link href="/cart">Cart</Link>
              <Link href="/login">Login</Link>
            </div>
          </div>

          <div>
            <div className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-950">Support</div>
            <div className="mt-3 flex flex-col gap-2 text-sm">
              <span>Secure checkout</span>
              <span>Fast delivery options</span>
              <span>Easy returns</span>
            </div>
          </div>
        </div>
        <div className="container-max mt-8 border-t border-slate-200 pt-6 text-sm text-slate-500">
          <p>&copy; 2026 NepC E-commerce. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
