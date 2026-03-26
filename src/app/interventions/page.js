/**
 * Page Interventions — BeeSmart Dashboard
 * Liste toutes les interventions avec filtres par type et rucher.
 */

'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { dateLongue } from '@/lib/dates';
import Navbar from '@/components/Navbar';
import PageChargement from '@/components/PageChargement';

const TYPES = ['tous', 'traitement', 'nourrissement', 'division', 'reunion', 'changement_reine', 'ajout_hausse', 'retrait_hausse', 'nettoyage', 'transhumance', 'autre'];

export default function PageInterventions() {
  const { user, chargement: authChargement } = useAuth();
  const [chargement, setChargement] = useState(true);
  const [interventions, setInterventions] = useState([]);
  const [filtreType, setFiltreType] = useState('tous');
  const [ruchers, setRuchers] = useState([]);
  const [filtreRucher, setFiltreRucher] = useState('tous');

  useEffect(() => { if (user) charger(); }, [user, filtreType]);

  const charger = async () => {
    // Charger la liste des ruchers pour le filtre
    const { data: ruchersData } = await supabase.from('ruchers').select('id, nom').order('nom');
    setRuchers(ruchersData || []);

    // Charger les interventions avec la ruche et le rucher
    let requete = supabase.from('interventions')
      .select('*, ruches(numero, rucher_id, ruchers(nom))')
      .order('date_intervention', { ascending: false })
      .limit(50);

    if (filtreType !== 'tous') requete = requete.eq('type', filtreType);

    const { data } = await requete;
    setInterventions(data || []);
    setChargement(false);
  };

  // Filtrage cote client par rucher
  const filtrees = filtreRucher === 'tous'
    ? interventions
    : interventions.filter((iv) => iv.ruches?.rucher_id === filtreRucher);

  if (authChargement || chargement) return <PageChargement />;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-100 mb-6">Interventions</h1>

        {/* Filtres */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6 flex flex-col sm:flex-row gap-4">
          <select value={filtreType} onChange={(e) => { setFiltreType(e.target.value); }}
            className="px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-ambre-500">
            {TYPES.map((t) => <option key={t} value={t}>Type : {t === 'tous' ? 'Tous' : t.replace('_', ' ')}</option>)}
          </select>
          <select value={filtreRucher} onChange={(e) => setFiltreRucher(e.target.value)}
            className="px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-ambre-500">
            <option value="tous">Rucher : Tous</option>
            {ruchers.map((r) => <option key={r.id} value={r.id}>{r.nom}</option>)}
          </select>
        </div>

        {/* Liste */}
        {filtrees.length > 0 ? (
          <div className="space-y-3">
            {filtrees.map((iv) => (
              <div key={iv.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-ambre-400 capitalize">{iv.type?.replace('_', ' ')}</span>
                      {iv.ruches && <span className="text-xs text-gray-500">— Ruche {iv.ruches.numero}</span>}
                      {iv.ruches?.ruchers && <span className="text-xs text-gray-600">({iv.ruches.ruchers.nom})</span>}
                    </div>
                    {iv.description && <p className="text-sm text-gray-300">{iv.description}</p>}
                    {iv.materiel && <p className="text-xs text-gray-500 mt-1">🧰 {iv.materiel}</p>}
                  </div>
                  <span className="text-xs text-gray-500 whitespace-nowrap">{dateLongue(iv.date_intervention)}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center text-gray-500">
            Aucune intervention trouvee.
          </div>
        )}
      </main>
    </div>
  );
}
