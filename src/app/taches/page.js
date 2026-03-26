/**
 * Page Taches — BeeSmart Dashboard
 * Liste des taches a faire avec statut, date prevue, mise a jour du statut.
 */

'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { dateLongue } from '@/lib/dates';
import Navbar from '@/components/Navbar';
import BadgeStatut from '@/components/BadgeStatut';
import PageChargement from '@/components/PageChargement';
import Modal, { ChampFormulaire, BoutonSoumettre } from '@/components/Modal';

const STATUTS_TACHE = ['a_faire', 'en_cours', 'terminee', 'annulee'];

export default function PageTaches() {
  const { user, chargement: authChargement } = useAuth();
  const [chargement, setChargement] = useState(true);
  const [taches, setTaches] = useState([]);
  const [filtreStatut, setFiltreStatut] = useState('tous');
  const [modalOuvert, setModalOuvert] = useState(false);
  const [form, setForm] = useState({ type: 'inspection', description: '', date_prevue: '', materiel: '' });
  const [enregistrement, setEnregistrement] = useState(false);
  const [ruchers, setRuchers] = useState([]);

  useEffect(() => { if (user) charger(); }, [user, filtreStatut]);

  const charger = async () => {
    let requete = supabase.from('taches')
      .select('*, ruchers(nom), ruches(numero)')
      .order('date_prevue');
    if (filtreStatut !== 'tous') requete = requete.eq('statut', filtreStatut);

    const [{ data }, { data: ruchersData }] = await Promise.all([
      requete,
      supabase.from('ruchers').select('id, nom').order('nom'),
    ]);
    setTaches(data || []);
    setRuchers(ruchersData || []);
    setChargement(false);
  };

  const changerStatut = async (id, nouveauStatut) => {
    await supabase.from('taches').update({ statut: nouveauStatut }).eq('id', id);
    await charger();
  };

  const creerTache = async (e) => {
    e.preventDefault();
    setEnregistrement(true);
    await supabase.from('taches').insert({
      user_id: user.id, type: form.type, description: form.description || null,
      date_prevue: form.date_prevue || new Date().toISOString(), materiel: form.materiel || null, statut: 'a_faire',
    });
    setModalOuvert(false);
    setForm({ type: 'inspection', description: '', date_prevue: '', materiel: '' });
    await charger();
    setEnregistrement(false);
  };

  // Surbrillance des taches en retard
  const estEnRetard = (datePrevue) => datePrevue && new Date(datePrevue) < new Date();

  if (authChargement || chargement) return <PageChargement />;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-100">Taches</h1>
          <button onClick={() => setModalOuvert(true)}
            className="px-4 py-2 bg-ambre-500 hover:bg-ambre-600 text-gray-900 font-semibold rounded-lg text-sm">
            + Nouvelle tache
          </button>
        </div>

        {/* Filtres par statut */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {['tous', ...STATUTS_TACHE].map((s) => (
            <button key={s} onClick={() => setFiltreStatut(s)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filtreStatut === s ? 'bg-ambre-500/20 text-ambre-400 border border-ambre-500/30' : 'bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700'
              }`}>
              {s === 'tous' ? 'Toutes' : s.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Liste */}
        {taches.length > 0 ? (
          <div className="space-y-3">
            {taches.map((t) => (
              <div key={t.id} className={`bg-gray-900 border rounded-xl p-5 ${
                t.statut === 'a_faire' && estEnRetard(t.date_prevue) ? 'border-red-500/30' : 'border-gray-800'
              }`}>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-gray-200 capitalize">{t.type?.replace('_', ' ')}</span>
                      <BadgeStatut valeur={t.statut} type="tache" />
                      {t.statut === 'a_faire' && estEnRetard(t.date_prevue) && (
                        <span className="text-xs text-red-400 font-medium">En retard</span>
                      )}
                    </div>
                    {t.description && <p className="text-sm text-gray-300">{t.description}</p>}
                    <div className="flex flex-wrap gap-3 mt-1 text-xs text-gray-500">
                      <span>📅 {dateLongue(t.date_prevue)}</span>
                      {t.ruchers && <span>🏡 {t.ruchers.nom}</span>}
                      {t.ruches && <span>🐝 Ruche {t.ruches.numero}</span>}
                      {t.materiel && <span>🧰 {t.materiel}</span>}
                    </div>
                  </div>

                  {/* Actions rapides de changement de statut */}
                  {t.statut !== 'terminee' && t.statut !== 'annulee' && (
                    <div className="flex gap-2">
                      {t.statut === 'a_faire' && (
                        <button onClick={() => changerStatut(t.id, 'en_cours')}
                          className="px-3 py-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/30 rounded-lg text-xs hover:bg-blue-500/20">
                          Demarrer
                        </button>
                      )}
                      <button onClick={() => changerStatut(t.id, 'terminee')}
                        className="px-3 py-1.5 bg-green-500/10 text-green-400 border border-green-500/30 rounded-lg text-xs hover:bg-green-500/20">
                        Terminer
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center text-gray-500">
            Aucune tache {filtreStatut !== 'tous' ? `avec le statut "${filtreStatut.replace('_', ' ')}"` : ''}.
          </div>
        )}

        {/* Modal creation tache */}
        <Modal ouvert={modalOuvert} onFermer={() => setModalOuvert(false)} titre="Nouvelle tache">
          <form onSubmit={creerTache} className="space-y-4">
            <ChampFormulaire label="Type" id="type" value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              options={[
                { value: 'inspection', label: 'Inspection' }, { value: 'traitement', label: 'Traitement' },
                { value: 'nourrissement', label: 'Nourrissement' }, { value: 'recolte', label: 'Recolte' },
                { value: 'transhumance', label: 'Transhumance' }, { value: 'entretien', label: 'Entretien' },
                { value: 'achat', label: 'Achat' }, { value: 'autre', label: 'Autre' },
              ]} />
            <ChampFormulaire label="Description" id="desc" value={form.description} rows={3}
              onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Detail de la tache..." />
            <ChampFormulaire label="Date prevue" id="date" type="datetime-local" value={form.date_prevue} required
              onChange={(e) => setForm({ ...form, date_prevue: e.target.value })} />
            <ChampFormulaire label="Materiel necessaire" id="mat" value={form.materiel}
              onChange={(e) => setForm({ ...form, materiel: e.target.value })} placeholder="Apivar, sirop..." />
            <BoutonSoumettre chargement={enregistrement} texte="Creer la tache" />
          </form>
        </Modal>
      </main>
    </div>
  );
}
