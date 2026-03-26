/**
 * Detail d'un rucher — BeeSmart Dashboard
 * Liste des ruches avec statut, bouton ajout ruche.
 */

'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import Navbar from '@/components/Navbar';
import RucheCard from '@/components/RucheCard';
import PageChargement from '@/components/PageChargement';
import Modal, { ChampFormulaire, BoutonSoumettre } from '@/components/Modal';

const TYPES_RUCHE = [
  { value: 'Dadant', label: 'Dadant' }, { value: 'Langstroth', label: 'Langstroth' },
  { value: 'Warre', label: 'Warre' }, { value: 'Voirnot', label: 'Voirnot' },
  { value: 'Kenyane', label: 'Kenyane' }, { value: 'Autre', label: 'Autre' },
];

export default function PageDetailRucher() {
  const { user, chargement: authChargement } = useAuth();
  const { id } = useParams();
  const [chargement, setChargement] = useState(true);
  const [rucher, setRucher] = useState(null);
  const [ruches, setRuches] = useState([]);
  const [modalOuvert, setModalOuvert] = useState(false);
  const [form, setForm] = useState({ numero: '', type_ruche: 'Dadant', notes: '' });
  const [enregistrement, setEnregistrement] = useState(false);

  useEffect(() => { if (user) charger(); }, [user, id]);

  const charger = async () => {
    const { data: rucherData } = await supabase.from('ruchers').select('*').eq('id', id).single();
    setRucher(rucherData);

    const { data: ruchesData } = await supabase.from('ruches').select('*').eq('rucher_id', id).order('numero');
    // Enrichir avec la derniere observation
    const enrichies = await Promise.all((ruchesData || []).map(async (r) => {
      const { data: obs } = await supabase.from('observations').select('resume').eq('ruche_id', r.id)
        .order('parsed_at', { ascending: false }).limit(1);
      return { ...r, derniere_observation: obs?.[0]?.resume || null };
    }));
    setRuches(enrichies);
    setChargement(false);
  };

  const creerRuche = async (e) => {
    e.preventDefault();
    setEnregistrement(true);
    // Payload de base (colonnes toujours présentes)
    const payload = { user_id: user.id, rucher_id: id, numero: form.numero };
    // Colonnes optionnelles (ajoutées par 003_alter_missing_columns.sql)
    if (form.type_ruche) payload.type_ruche = form.type_ruche;
    if (form.notes) payload.notes = form.notes;

    let { error } = await supabase.from('ruches').insert(payload);
    // Fallback si type_ruche/notes n'existent pas encore
    if (error?.message?.includes('does not exist')) {
      ({ error } = await supabase.from('ruches').insert({
        user_id: user.id, rucher_id: id, numero: form.numero,
      }));
    }
    if (!error) {
      setModalOuvert(false);
      setForm({ numero: '', type_ruche: 'Dadant', notes: '' });
      await charger();
    }
    setEnregistrement(false);
  };

  if (authChargement || chargement) return <PageChargement />;
  if (!rucher) return (
    <div className="min-h-screen"><Navbar /><main className="max-w-7xl mx-auto px-4 py-8 text-center">
      <span className="text-5xl">❓</span><h2 className="text-xl text-gray-300 mt-4">Rucher introuvable</h2>
      <Link href="/ruchers" className="text-ambre-400 mt-2 inline-block">← Retour</Link>
    </main></div>
  );

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="text-sm text-gray-500 mb-4">
          <Link href="/ruchers" className="hover:text-ambre-400">Ruchers</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-300">{rucher.nom}</span>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-100">🏡 {rucher.nom}</h1>
              {rucher.localisation && <p className="text-gray-400 mt-1">📍 {rucher.localisation}</p>}
              {rucher.description && <p className="text-gray-500 text-sm mt-1">{rucher.description}</p>}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400">🐝 {ruches.length} ruche{ruches.length > 1 ? 's' : ''}</span>
              <button onClick={() => setModalOuvert(true)}
                className="px-4 py-2 bg-ambre-500 hover:bg-ambre-600 text-gray-900 font-semibold rounded-lg text-sm">
                + Ajouter une ruche
              </button>
            </div>
          </div>
        </div>

        {ruches.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ruches.map((r) => <RucheCard key={r.id} ruche={r} />)}
          </div>
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 text-center text-gray-500">
            Aucune ruche dans ce rucher.
          </div>
        )}

        <Modal ouvert={modalOuvert} onFermer={() => setModalOuvert(false)} titre="Nouvelle ruche">
          <form onSubmit={creerRuche} className="space-y-4">
            <ChampFormulaire label="Numero / Nom" id="num" value={form.numero} required
              onChange={(e) => setForm({ ...form, numero: e.target.value })} placeholder="46" />
            <ChampFormulaire label="Type de ruche" id="type" value={form.type_ruche}
              onChange={(e) => setForm({ ...form, type_ruche: e.target.value })} options={TYPES_RUCHE} />
            <ChampFormulaire label="Notes" id="notes" value={form.notes} rows={2}
              onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes libres..." />
            <BoutonSoumettre chargement={enregistrement} texte="Creer la ruche" />
          </form>
        </Modal>
      </main>
    </div>
  );
}
