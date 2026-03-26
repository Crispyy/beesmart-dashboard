/**
 * Page Recoltes — BeeSmart Dashboard
 * Suivi production : total miel, par mois, par rucher, par ruche.
 */

'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { dateCourte } from '@/lib/dates';
import Navbar from '@/components/Navbar';
import StatCard from '@/components/StatCard';
import PageChargement from '@/components/PageChargement';
import Modal, { ChampFormulaire, BoutonSoumettre } from '@/components/Modal';

export default function PageRecoltes() {
  const { user, chargement: authChargement } = useAuth();
  const [chargement, setChargement] = useState(true);
  const [recoltes, setRecoltes] = useState([]);
  const [stats, setStats] = useState({ totalMiel: 0, totalRecoltes: 0, parRucher: {} });
  const [modalOuvert, setModalOuvert] = useState(false);
  const [ruchers, setRuchers] = useState([]);
  const [form, setForm] = useState({ type: 'miel', quantite: '', unite: 'kg', type_miel: '', date_recolte: '', rucher_id: '', notes: '' });
  const [enregistrement, setEnregistrement] = useState(false);

  useEffect(() => { if (user) charger(); }, [user]);

  const charger = async () => {
    const [{ data: recoltesData }, { data: ruchersData }] = await Promise.all([
      supabase.from('recoltes').select('*, ruchers(nom), ruches(numero)').order('date_recolte', { ascending: false }),
      supabase.from('ruchers').select('id, nom').order('nom'),
    ]);

    const donnees = recoltesData || [];
    setRecoltes(donnees);
    setRuchers(ruchersData || []);

    // Calcul des stats
    let totalMiel = 0;
    const parRucher = {};
    for (const r of donnees) {
      if (r.type === 'miel' && r.unite === 'kg') totalMiel += Number(r.quantite) || 0;
      const nomRucher = r.ruchers?.nom || 'Non attribue';
      parRucher[nomRucher] = (parRucher[nomRucher] || 0) + (r.type === 'miel' ? Number(r.quantite) || 0 : 0);
    }
    setStats({ totalMiel: Math.round(totalMiel * 10) / 10, totalRecoltes: donnees.length, parRucher });
    setChargement(false);
  };

  const creerRecolte = async (e) => {
    e.preventDefault();
    setEnregistrement(true);
    await supabase.from('recoltes').insert({
      user_id: user.id, type: form.type, quantite: parseFloat(form.quantite), unite: form.unite,
      date_recolte: form.date_recolte || new Date().toISOString().split('T')[0],
      rucher_id: form.rucher_id || null, notes: form.type_miel ? `Miel de ${form.type_miel}` : form.notes || null,
    });
    setModalOuvert(false);
    setForm({ type: 'miel', quantite: '', unite: 'kg', type_miel: '', date_recolte: '', rucher_id: '', notes: '' });
    await charger();
    setEnregistrement(false);
  };

  if (authChargement || chargement) return <PageChargement />;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-100">Recoltes</h1>
          <button onClick={() => setModalOuvert(true)}
            className="px-4 py-2 bg-ambre-500 hover:bg-ambre-600 text-gray-900 font-semibold rounded-lg text-sm">
            + Nouvelle recolte
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <StatCard titre="Total miel" valeur={`${stats.totalMiel} kg`} icone="🍯" couleur="ambre" />
          <StatCard titre="Recoltes" valeur={stats.totalRecoltes} icone="📦" couleur="vert" />
          <StatCard titre="Ruchers productifs" valeur={Object.keys(stats.parRucher).length} icone="🏡" couleur="bleu" />
        </div>

        {/* Repartition par rucher */}
        {Object.keys(stats.parRucher).length > 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-8">
            <h2 className="text-lg font-semibold text-gray-200 mb-4">Production par rucher</h2>
            <div className="space-y-3">
              {Object.entries(stats.parRucher).sort((a, b) => b[1] - a[1]).map(([nom, kg]) => (
                <div key={nom} className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">🏡 {nom}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 h-2 bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-ambre-500 rounded-full"
                        style={{ width: `${Math.min(100, (kg / stats.totalMiel) * 100)}%` }} />
                    </div>
                    <span className="text-sm text-ambre-400 font-medium w-16 text-right">{Math.round(kg * 10) / 10} kg</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Liste des recoltes */}
        <h2 className="text-lg font-semibold text-gray-200 mb-4">Historique</h2>
        {recoltes.length > 0 ? (
          <div className="space-y-3">
            {recoltes.map((r) => (
              <div key={r.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-ambre-400 capitalize">{r.type}</span>
                    <span className="text-lg font-bold text-gray-100">{r.quantite} {r.unite}</span>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                    <span>📅 {dateCourte(r.date_recolte)}</span>
                    {r.ruchers && <span>🏡 {r.ruchers.nom}</span>}
                    {r.ruches && <span>🐝 Ruche {r.ruches.numero}</span>}
                    {r.notes && <span>📝 {r.notes}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center text-gray-500">
            Aucune recolte enregistree.
          </div>
        )}

        {/* Modal */}
        <Modal ouvert={modalOuvert} onFermer={() => setModalOuvert(false)} titre="Nouvelle recolte">
          <form onSubmit={creerRecolte} className="space-y-4">
            <ChampFormulaire label="Type" id="type" value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              options={[
                { value: 'miel', label: 'Miel' }, { value: 'pollen', label: 'Pollen' },
                { value: 'propolis', label: 'Propolis' }, { value: 'cire', label: 'Cire' },
                { value: 'gelee_royale', label: 'Gelee royale' }, { value: 'essaim', label: 'Essaim' },
              ]} />
            <div className="grid grid-cols-2 gap-4">
              <ChampFormulaire label="Quantite" id="qte" type="number" value={form.quantite} required
                onChange={(e) => setForm({ ...form, quantite: e.target.value })} placeholder="25" />
              <ChampFormulaire label="Unite" id="unite" value={form.unite}
                onChange={(e) => setForm({ ...form, unite: e.target.value })}
                options={[{ value: 'kg', label: 'kg' }, { value: 'g', label: 'g' }, { value: 'L', label: 'L' }]} />
            </div>
            {form.type === 'miel' && (
              <ChampFormulaire label="Type de miel" id="miel" value={form.type_miel}
                onChange={(e) => setForm({ ...form, type_miel: e.target.value })} placeholder="Acacia, toutes fleurs..." />
            )}
            <ChampFormulaire label="Rucher" id="rucher" value={form.rucher_id}
              onChange={(e) => setForm({ ...form, rucher_id: e.target.value })}
              options={[{ value: '', label: 'Selectionner...' }, ...ruchers.map((r) => ({ value: r.id, label: r.nom }))]} />
            <ChampFormulaire label="Date de recolte" id="date" type="date" value={form.date_recolte}
              onChange={(e) => setForm({ ...form, date_recolte: e.target.value })} />
            <BoutonSoumettre chargement={enregistrement} texte="Enregistrer la recolte" />
          </form>
        </Modal>
      </main>
    </div>
  );
}
