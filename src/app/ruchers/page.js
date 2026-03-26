/**
 * Page Ruchers — BeeSmart Dashboard
 * Liste des ruchers avec bouton ajout et formulaire modal.
 */

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { dateCourte } from '@/lib/dates';
import Navbar from '@/components/Navbar';
import BadgeStatut from '@/components/BadgeStatut';
import PageChargement from '@/components/PageChargement';
import Modal, { ChampFormulaire, BoutonSoumettre } from '@/components/Modal';

export default function PageRuchers() {
  const { user, chargement: authChargement } = useAuth();
  const [chargement, setChargement] = useState(true);
  const [ruchers, setRuchers] = useState([]);
  const [modalOuvert, setModalOuvert] = useState(false);
  const [form, setForm] = useState({ nom: '', localisation: '', description: '' });
  const [enregistrement, setEnregistrement] = useState(false);

  useEffect(() => { if (user) charger(); }, [user]);

  const charger = async () => {
    const { data } = await supabase.from('ruchers').select('*').order('nom');
    // Compter les ruches par rucher
    const enrichis = await Promise.all((data || []).map(async (r) => {
      const { count } = await supabase.from('ruches').select('*', { count: 'exact', head: true }).eq('rucher_id', r.id);
      return { ...r, nombre_ruches: count || 0 };
    }));
    setRuchers(enrichis);
    setChargement(false);
  };

  const creerRucher = async (e) => {
    e.preventDefault();
    setEnregistrement(true);
    // Tentative avec description — fallback sans si la colonne n'existe pas encore
    let erreur;
    const payloadComplet = {
      user_id: user.id, nom: form.nom, localisation: form.localisation || null, description: form.description || null,
    };
    const { error: err1 } = await supabase.from('ruchers').insert(payloadComplet);
    if (err1?.message?.includes('description')) {
      // Colonne description absente — on réessaie sans
      const { nom, localisation } = payloadComplet;
      const { error: err2 } = await supabase.from('ruchers').insert({ user_id: user.id, nom, localisation });
      erreur = err2;
    } else {
      erreur = err1;
    }

    if (!erreur) {
      setModalOuvert(false);
      setForm({ nom: '', localisation: '', description: '' });
      await charger();
    }
    setEnregistrement(false);
  };

  if (authChargement || chargement) return <PageChargement />;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-100">Mes ruchers</h1>
          <button onClick={() => setModalOuvert(true)}
            className="px-4 py-2 bg-ambre-500 hover:bg-ambre-600 text-gray-900 font-semibold rounded-lg text-sm transition-colors">
            + Ajouter un rucher
          </button>
        </div>

        {ruchers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ruchers.map((r) => (
              <Link key={r.id} href={`/ruchers/${r.id}`}>
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:bg-gray-800/50 hover:border-ambre-500/30 transition-all cursor-pointer h-full">
                  <h3 className="text-lg font-semibold text-gray-100 mb-3">🏡 {r.nom}</h3>
                  <div className="space-y-2 text-sm text-gray-400">
                    <p>🐝 {r.nombre_ruches} ruche{r.nombre_ruches > 1 ? 's' : ''}</p>
                    {r.localisation && <p>📍 {r.localisation}</p>}
                    {r.description && <p className="text-gray-500 text-xs">{r.description}</p>}
                    <p className="text-xs text-gray-600">Cree le {dateCourte(r.created_at)}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center">
            <span className="text-5xl">🏡</span>
            <h3 className="text-lg text-gray-300 mt-4">Aucun rucher</h3>
            <p className="text-gray-500 mt-2">Creez votre premier rucher pour commencer.</p>
          </div>
        )}

        {/* Modal creation rucher */}
        <Modal ouvert={modalOuvert} onFermer={() => setModalOuvert(false)} titre="Nouveau rucher">
          <form onSubmit={creerRucher} className="space-y-4">
            <ChampFormulaire label="Nom du rucher" id="nom" value={form.nom} required
              onChange={(e) => setForm({ ...form, nom: e.target.value })} placeholder="Rucher de Barsac" />
            <ChampFormulaire label="Localisation" id="loc" value={form.localisation}
              onChange={(e) => setForm({ ...form, localisation: e.target.value })} placeholder="Barsac, Gironde" />
            <ChampFormulaire label="Description" id="desc" value={form.description} rows={3}
              onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Notes libres..." />
            <BoutonSoumettre chargement={enregistrement} texte="Creer le rucher" />
          </form>
        </Modal>
      </main>
    </div>
  );
}
