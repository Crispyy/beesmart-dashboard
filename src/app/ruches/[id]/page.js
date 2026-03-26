/**
 * Fiche ruche complete — BeeSmart Dashboard
 * Reine, interventions, hausses, observations, formulaire intervention.
 */

'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { dateLongue, dateCourte } from '@/lib/dates';
import Navbar from '@/components/Navbar';
import BadgeStatut from '@/components/BadgeStatut';
import PageChargement from '@/components/PageChargement';
import Modal, { ChampFormulaire, BoutonSoumettre } from '@/components/Modal';

const TYPES_INTERVENTION = [
  { value: 'traitement', label: 'Traitement' }, { value: 'nourrissement', label: 'Nourrissement' },
  { value: 'division', label: 'Division' }, { value: 'reunion', label: 'Reunion' },
  { value: 'changement_reine', label: 'Changement reine' }, { value: 'ajout_hausse', label: 'Ajout hausse' },
  { value: 'retrait_hausse', label: 'Retrait hausse' }, { value: 'nettoyage', label: 'Nettoyage' },
  { value: 'transhumance', label: 'Transhumance' }, { value: 'autre', label: 'Autre' },
];

export default function PageDetailRuche() {
  const { user, chargement: authChargement } = useAuth();
  const { id } = useParams();
  const [chargement, setChargement] = useState(true);
  const [ruche, setRuche] = useState(null);
  const [reine, setReine] = useState(null);
  const [interventions, setInterventions] = useState([]);
  const [hausses, setHausses] = useState([]);
  const [observations, setObservations] = useState([]);
  const [modalOuvert, setModalOuvert] = useState(false);
  const [form, setForm] = useState({ type: 'traitement', description: '', materiel: '' });
  const [enregistrement, setEnregistrement] = useState(false);

  useEffect(() => { if (user) charger(); }, [user, id]);

  const charger = async () => {
    const [r1, r2, r3, r4, r5] = await Promise.all([
      supabase.from('ruches').select('*, ruchers(nom, localisation)').eq('id', id).single(),
      supabase.from('reines').select('*').eq('ruche_id', id).order('created_at', { ascending: false }).limit(1),
      supabase.from('interventions').select('*').eq('ruche_id', id).order('date_intervention', { ascending: false }).limit(10),
      supabase.from('hausses').select('*').eq('ruche_id', id).order('created_at', { ascending: false }).limit(10),
      supabase.from('observations').select('*').eq('ruche_id', id).order('parsed_at', { ascending: false }).limit(10),
    ]);
    setRuche(r1.data);
    setReine(r2.data?.[0] || null);
    setInterventions(r3.data || []);
    setHausses(r4.data || []);
    setObservations(r5.data || []);
    setChargement(false);
  };

  const creerIntervention = async (e) => {
    e.preventDefault();
    setEnregistrement(true);
    await supabase.from('interventions').insert({
      user_id: user.id, ruche_id: id, type: form.type,
      description: form.description || null, materiel: form.materiel || null,
    });
    setModalOuvert(false);
    setForm({ type: 'traitement', description: '', materiel: '' });
    await charger();
    setEnregistrement(false);
  };

  if (authChargement || chargement) return <PageChargement />;
  if (!ruche) return (
    <div className="min-h-screen"><Navbar /><main className="max-w-7xl mx-auto px-4 py-8 text-center">
      <span className="text-5xl">❓</span><h2 className="text-xl text-gray-300 mt-4">Ruche introuvable</h2>
    </main></div>
  );

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Fil d'Ariane */}
        <div className="text-sm text-gray-500 mb-4">
          <Link href="/ruchers" className="hover:text-ambre-400">Ruchers</Link>
          <span className="mx-2">/</span>
          {ruche.ruchers && <><Link href={`/ruchers/${ruche.rucher_id}`} className="hover:text-ambre-400">{ruche.ruchers.nom}</Link><span className="mx-2">/</span></>}
          <span className="text-gray-300">Ruche {ruche.numero}</span>
        </div>

        {/* Fiche principale */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-100">🐝 Ruche {ruche.numero}</h1>
              <div className="flex flex-wrap gap-2 mt-2">
                <BadgeStatut valeur={ruche.statut} />
                <span className="text-sm text-gray-400">📦 {ruche.type_ruche}</span>
                <span className="text-sm text-gray-400">{ruche.reine_presente ? '👑 Reine presente' : '⚠️ Orpheline'}</span>
              </div>
              {ruche.notes && <p className="text-sm text-gray-500 mt-2">{ruche.notes}</p>}
            </div>
            <button onClick={() => setModalOuvert(true)}
              className="px-4 py-2 bg-ambre-500 hover:bg-ambre-600 text-gray-900 font-semibold rounded-lg text-sm whitespace-nowrap">
              + Intervention
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Interventions */}
            <section>
              <h2 className="text-lg font-semibold text-gray-200 mb-4">🔧 Interventions</h2>
              {interventions.length > 0 ? (
                <div className="space-y-2">
                  {interventions.map((iv) => (
                    <div key={iv.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-200 font-medium capitalize">{iv.type?.replace('_', ' ')}</p>
                        {iv.description && <p className="text-xs text-gray-400 mt-0.5">{iv.description}</p>}
                        {iv.materiel && <p className="text-xs text-gray-500">🧰 {iv.materiel}</p>}
                      </div>
                      <span className="text-xs text-gray-500 whitespace-nowrap">{dateCourte(iv.date_intervention)}</span>
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-gray-500">Aucune intervention enregistree.</p>}
            </section>

            {/* Observations */}
            <section>
              <h2 className="text-lg font-semibold text-gray-200 mb-4">📋 Observations IA</h2>
              {observations.length > 0 ? (
                <div className="space-y-2">
                  {observations.map((obs) => (
                    <div key={obs.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-xs text-gray-500">{dateLongue(obs.parsed_at)}</span>
                        <BadgeStatut valeur={obs.statut} />
                        <BadgeStatut valeur={obs.urgence} type="urgence" />
                      </div>
                      {obs.resume && <p className="text-sm text-gray-300">{obs.resume}</p>}
                      {obs.action && <p className="text-xs text-gray-400 mt-1">🔧 {obs.action}</p>}
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-gray-500">Aucune observation.</p>}
            </section>
          </div>

          {/* Sidebar : reine + hausses */}
          <div className="space-y-8">
            {/* Reine */}
            <section>
              <h2 className="text-lg font-semibold text-gray-200 mb-4">👑 Reine</h2>
              {reine ? (
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-2 text-sm text-gray-400">
                  {reine.race && <p>🧬 Race : <span className="text-gray-200">{reine.race}</span></p>}
                  {reine.reference && <p>🏷️ Ref : <span className="text-gray-200">{reine.reference}</span></p>}
                  <p>✅ Marquee : {reine.marquee ? 'Oui' : 'Non'}{reine.couleur && ` (${reine.couleur})`}</p>
                  <p>✂️ Clippee : {reine.clippee ? 'Oui' : 'Non'}</p>
                  {reine.date_naissance && <p>📅 Nee le {dateCourte(reine.date_naissance)}</p>}
                </div>
              ) : <p className="text-sm text-gray-500">Aucune reine enregistree.</p>}
            </section>

            {/* Hausses */}
            <section>
              <h2 className="text-lg font-semibold text-gray-200 mb-4">📦 Hausses</h2>
              {hausses.length > 0 ? (
                <div className="space-y-2">
                  {hausses.map((h) => (
                    <div key={h.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-sm text-gray-400">
                      {h.reference && <p className="text-gray-200 font-medium">{h.reference}</p>}
                      {h.date_pose && <p>📅 Posee : {dateCourte(h.date_pose)}</p>}
                      {h.date_retrait && <p>📅 Retiree : {dateCourte(h.date_retrait)}</p>}
                      {h.poids_miel && <p>⚖️ {h.poids_miel} kg</p>}
                      {h.type_miel && <p>🍯 {h.type_miel}</p>}
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-gray-500">Aucune hausse.</p>}
            </section>
          </div>
        </div>

        {/* Modal intervention */}
        <Modal ouvert={modalOuvert} onFermer={() => setModalOuvert(false)} titre="Nouvelle intervention">
          <form onSubmit={creerIntervention} className="space-y-4">
            <ChampFormulaire label="Type" id="type" value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })} options={TYPES_INTERVENTION} />
            <ChampFormulaire label="Description" id="desc" value={form.description} rows={3}
              onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Details de l'intervention..." />
            <ChampFormulaire label="Materiel utilise" id="mat" value={form.materiel}
              onChange={(e) => setForm({ ...form, materiel: e.target.value })} placeholder="Apivar 2 lanieres..." />
            <BoutonSoumettre chargement={enregistrement} />
          </form>
        </Modal>
      </main>
    </div>
  );
}
