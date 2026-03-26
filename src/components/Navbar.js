/**
 * Barre de navigation — BeeSmart Dashboard
 * Navigation responsive avec menu hamburger mobile.
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

const LIENS = [
  { href: '/dashboard', label: 'Dashboard', icone: '📊' },
  { href: '/ruchers', label: 'Ruchers', icone: '🏡' },
  { href: '/interventions', label: 'Interventions', icone: '🔧' },
  { href: '/taches', label: 'Taches', icone: '📅' },
  { href: '/recoltes', label: 'Recoltes', icone: '🍯' },
  { href: '/observations', label: 'Observations', icone: '📋' },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOuvert, setMenuOuvert] = useState(false);

  const deconnecter = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  return (
    <nav className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="text-2xl">🐝</span>
            <span className="text-xl font-bold text-ambre-500">BeeSmart</span>
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            {LIENS.map((l) => (
              <Link key={l.href} href={l.href}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  pathname.startsWith(l.href) ? 'bg-ambre-500/10 text-ambre-400' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
                }`}>
                <span className="mr-1">{l.icone}</span>{l.label}
              </Link>
            ))}
          </div>

          <button onClick={deconnecter} className="hidden lg:block text-sm text-gray-500 hover:text-red-400 transition-colors">
            Deconnexion
          </button>

          <button onClick={() => setMenuOuvert(!menuOuvert)} className="lg:hidden text-gray-400 hover:text-gray-200">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {menuOuvert
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>

        {menuOuvert && (
          <div className="lg:hidden pb-4 space-y-1">
            {LIENS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setMenuOuvert(false)}
                className={`block px-4 py-2 rounded-lg text-sm font-medium ${
                  pathname.startsWith(l.href) ? 'bg-ambre-500/10 text-ambre-400' : 'text-gray-400 hover:bg-gray-800'
                }`}>
                <span className="mr-2">{l.icone}</span>{l.label}
              </Link>
            ))}
            <button onClick={deconnecter} className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-800 rounded-lg">
              Deconnexion
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
