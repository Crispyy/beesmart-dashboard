/**
 * Hook d'authentification — BeeSmart Dashboard
 *
 * Vérifie la session Supabase et redirige vers la page de connexion
 * si l'utilisateur n'est pas authentifié. Utilisé dans chaque page protégée.
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from './supabase';

/**
 * Hook personnalisé pour protéger les pages.
 * Retourne { session, user, chargement }.
 */
export function useAuth() {
  const router = useRouter();
  const [session, setSession] = useState(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    // Vérification initiale de la session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push('/');
      } else {
        setSession(session);
      }
      setChargement(false);
    });

    // Écoute des changements d'authentification (déconnexion, expiration…)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.push('/');
      } else {
        setSession(session);
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  return {
    session,
    user: session?.user || null,
    chargement,
  };
}
