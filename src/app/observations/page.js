/**
 * Page Observations — BeeSmart Dashboard
 * Liste des observations parsees par l'IA avec filtres, tags et urgence.
 */

'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { dateLongue } from '@/lib/dates';
import Navbar from '@/components/Navbar';
import BadgeStatut from '@/components/BadgeStatut';
import PageChargement from '@/components/PageChargement';

const ICONES_SOURCE = { voice: '🎤', text: '✍️', telegram_voice: '🎤', telegram_text: '💬' };

export default function PageObservations() {
  const { user, chargement: authChargement } = useAuth();
  const [chargement, setChargement] = useState(true);
  const [observations, setObservations] = useState([]);
  const [filtreStatut, setFiltreStatut] = useState('tous');
  const [filtreUrgence, setFiltreUrgence] = useState('toutes');
  const [recherche, setRecherche] = useState('');
  const [page, setPage] = useState(0);
  const PAR_PAGE = 20;

  useEffect(() => { if (user) charger(); }, [user, filtreStatut, filtreUrgence, page]);

  const charger = async () => {
    let requete = supabase.from('observations')
      .select('*')
      .order('parsed_at', { ascending: false })
      .range(page * PAR_PAGE, (page + 1) * PAR_PAGE - 1);

    if (filtreStatut !== 'tous') requete = requete.eq('statut', filtreStatut);
    if (filtreUrgence !== 'toutes') requete = requete.eq('urgence', filtreUrgence);

    const { data } = await requete;
    setObservations(data || []);
    setChargement(false);
  };

  const filtrees = recherche
    ? observations.filter((o) =>
        o.rucher?.toLowerCase().includes(recherche.toLowerCase()) ||
        o.resume?.toLowerCase().includes(recherche.toLowerCase()) ||
        o.tags?.some((t) => t.includes(recherche.toLowerCase()))
      )
    : observations;

  if (authChargement || chargement) return <PageChargement />;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-100 mb-6">Observations IA</h1>

        {/* Filtres */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6 flex flex-col sm:flex-row gap-4">
          <input type="text" value={recherche} onChange={(e) => setRecherche(e.target.value)}
            placeholder="🔍 Rechercher rucher, resume, tag..."
            className="flex-1 px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-ambre-500 text-sm" />
          <select value={filtreStatut} onChange={(e) => { setFiltreStatut(e.target.value); setPage(0); }}
            className="px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-ambre-500">
            {['tous', 'bon', 'moyen', 'mauvais', 'critique'].map((s) => <option key={s} value={s}>Statut : {s === 'tous' ? 'Tous' : s}</option>)}
          </select>
          <select value={filtreUrgence} onChange={(e) => { setFiltreUrgence(e.target.value); setPage(0); }}
            className="px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-ambre-500">
            {['toutes', 'haute', 'moyenne', 'basse', 'aucune'].map((u) => <option key={u} value={u}>Urgence : {u === 'toutes' ? 'Toutes' : u}</option>)}
          </select>
        </div>

        {/* Liste */}
        {filtrees.length > 0 ? (
          <div className="space-y-3">
            {filtrees.map((obs) => (
              <div key={obs.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:bg-gray-800/50 transition-colors">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="text-xs text-gray-500">{dateLongue(obs.parsed_at)}</span>
                  <span>{ICONES_SOURCE[obs.source] || '📝'}</span>
                  <BadgeStatut valeur={obs.statut} />
                  <BadgeStatut valeur={obs.urgence} type="urgence" />
                  {obs.rucher && <span className="text-xs text-ambre-400">📍 {obs.rucher}</span>}
                  {obs.ruches?.length > 0 && <span className="text-xs text-gray-400">Ruches : {obs.ruches.join(', ')}</span>}
                </div>

                {obs.resume && <p className="text-sm text-gray-300 mb-2">{obs.resume}</p>}

                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                  {obs.action && <span>🔧 {obs.action}</span>}
                  {obs.rappel_dans_jours > 0 && <span>⏰ Rappel {obs.rappel_dans_jours}j</span>}
                </div>

                {obs.tags?.length > 0 && (
                  <div className="flex gap-1.5 flex-wrap mt-3">
                    {obs.tags.map((t) => (
                      <span key={t} className="bg-gray-800 border border-gray-700 text-gray-400 px-2 py-0.5 rounded-full text-xs">
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center text-gray-500">
            Aucune observation trouvee.
          </div>
        )}

        {/* Pagination */}
        {observations.length > 0 && (
          <div className="flex items-center justify-center gap-4 mt-8">
            <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0}
              className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-400 hover:bg-gray-700 disabled:opacity-30">
              ← Precedent
            </button>
            <span className="text-sm text-gray-500">Page {page + 1}</span>
            <button onClick={() => setPage(page + 1)} disabled={observations.length < PAR_PAGE}
              className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-400 hover:bg-gray-700 disabled:opacity-30">
              Suivant →
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
