/**
 * Page de connexion — BeeSmart Dashboard
 * Formulaire email + mot de passe via Supabase Auth.
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function PageConnexion() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [mdp, setMdp] = useState('');
  const [inscription, setInscription] = useState(false);
  const [erreur, setErreur] = useState('');
  const [succes, setSucces] = useState('');
  const [chargement, setChargement] = useState(false);

  const soumettre = async (e) => {
    e.preventDefault();
    setErreur(''); setSucces(''); setChargement(true);
    try {
      if (inscription) {
        const { error } = await supabase.auth.signUp({ email, password: mdp });
        if (error) throw error;
        setSucces('Compte cree ! Verifiez votre email.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password: mdp });
        if (error) throw error;
        router.push('/dashboard');
      }
    } catch (err) {
      setErreur(err.message);
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-ambre-900/20 via-gray-950 to-gray-950" />
      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <span className="text-6xl">🐝</span>
          <h1 className="text-3xl font-bold text-gray-100 mt-4">BeeSmart</h1>
          <p className="text-gray-500 mt-2">Tableau de bord apicole intelligent</p>
        </div>

        <form onSubmit={soumettre} className="bg-gray-900 border border-gray-800 rounded-2xl p-8 space-y-5">
          <h2 className="text-xl font-semibold text-gray-100 text-center">
            {inscription ? 'Creer un compte' : 'Connexion'}
          </h2>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              placeholder="apiculteur@beesmart.fr"
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-ambre-500 focus:border-transparent" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">Mot de passe</label>
            <input type="password" value={mdp} onChange={(e) => setMdp(e.target.value)} required minLength={6}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-ambre-500 focus:border-transparent" />
          </div>

          {erreur && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg p-3">{erreur}</div>}
          {succes && <div className="bg-green-500/10 border border-green-500/30 text-green-400 text-sm rounded-lg p-3">{succes}</div>}

          <button type="submit" disabled={chargement}
            className="w-full py-3 bg-ambre-500 hover:bg-ambre-600 text-gray-900 font-semibold rounded-lg transition-colors disabled:opacity-50">
            {chargement ? 'Chargement...' : inscription ? "S'inscrire" : 'Se connecter'}
          </button>

          <p className="text-center text-sm text-gray-500">
            {inscription ? 'Deja un compte ?' : 'Pas encore de compte ?'}{' '}
            <button type="button" onClick={() => { setInscription(!inscription); setErreur(''); setSucces(''); }}
              className="text-ambre-400 hover:text-ambre-300">
              {inscription ? 'Se connecter' : "S'inscrire"}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
