import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar.jsx';
import { Footer } from './Footer.jsx';

export function PublicLayout() {
  const { pathname } = useLocation();
  const isSliderHome = pathname === '/';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#06070A] text-[#F5F7FA]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      {!isSliderHome && <Footer />}
    </div>
  );
}
