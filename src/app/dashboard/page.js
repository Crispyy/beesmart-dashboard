/**
 * Dashboard principal — BeeSmart
 * Stats globales, alertes urgentes, dernieres observations, taches a faire.
 */

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { dateLongue } from '@/lib/dates';
import Navbar from '@/components/Navbar';
import StatCard from '@/components/StatCard';
import BadgeStatut from '@/components/BadgeStatut';
import PageChargement from '@/components/PageChargement';

export default function PageDashboard() {
  const { user, chargement: authChargement } = useAuth();
  const [chargement, setChargement] = useState(true);
  const [stats, setStats] = useState({ ruches: 0, ruchers: 0, alertes: 0, observations: 0, taches: 0 });
  const [dernieresObs, setDernieresObs] = useState([]);
  const [alertes, setAlertes] = useState([]);
  const [taches, setTaches] = useState([]);

  useEffect(() => {
    if (user) chargerDonnees();
  }, [user]);

  const chargerDonnees = async () => {
    const il7j = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const [r1, r2, r3, r4, r5, r6] = await Promise.all([
      supabase.from('ruches').select('*', { count: 'exact', head: true }),
      supabase.from('ruchers').select('*', { count: 'exact', head: true }),
      supabase.from('observations').select('*', { count: 'exact', head: true }),
      supabase.from('observations').select('rucher, ruches, action, urgence, parsed_at')
        .eq('urgence', 'haute').gte('parsed_at', il7j).order('parsed_at', { ascending: false }).limit(5),
      supabase.from('observations').select('id, rucher, ruches, statut, urgence, resume, action, tags, source, parsed_at')
        .order('parsed_at', { ascending: false }).limit(5),
      supabase.from('taches').select('id, type, description, date_prevue, statut')
        .eq('statut', 'a_faire').order('date_prevue').limit(5),
    ]);

    setStats({ ruches: r1.count || 0, ruchers: r2.count || 0, observations: r3.count || 0, alertes: r4.data?.length || 0, taches: r6.data?.length || 0 });
    setAlertes(r4.data || []);
    setDernieresObs(r5.data || []);
    setTaches(r6.data || []);
    setChargement(false);
  };

  if (authChargement || chargement) return <PageChargement />;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-100 mb-6">Tableau de bord</h1>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <StatCard titre="Ruchers" valeur={stats.ruchers} icone="🏡" couleur="ambre" />
          <StatCard titre="Ruches" valeur={stats.ruches} icone="🐝" couleur="ambre" />
          <StatCard titre="Alertes" valeur={stats.alertes} icone="🚨" couleur="rouge" />
          <StatCard titre="Taches" valeur={stats.taches} icone="📅" couleur="bleu" />
          <StatCard titre="Observations" valeur={stats.observations} icone="📋" couleur="vert" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Dernieres observations */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-200">Dernieres observations</h2>
              <Link href="/observations" className="text-sm text-ambre-400 hover:text-ambre-300">Voir tout →</Link>
            </div>
            {dernieresObs.length > 0 ? dernieresObs.map((obs) => (
              <div key={obs.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="text-xs text-gray-500">{dateLongue(obs.parsed_at)}</span>
                  <BadgeStatut valeur={obs.statut} />
                  <BadgeStatut valeur={obs.urgence} type="urgence" />
                  {obs.rucher && <span className="text-xs text-ambre-400">📍 {obs.rucher}</span>}
                </div>
                {obs.resume && <p className="text-sm text-gray-300">{obs.resume}</p>}
                {obs.tags?.length > 0 && (
                  <div className="flex gap-1 flex-wrap mt-2">
                    {obs.tags.slice(0, 5).map((t) => <span key={t} className="bg-gray-800 text-gray-500 px-2 py-0.5 rounded-full text-xs">#{t}</span>)}
                  </div>
                )}
              </div>
            )) : <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 text-center text-gray-500">Aucune observation.</div>}

            {/* Taches a faire */}
            <div className="flex items-center justify-between mt-6">
              <h2 className="text-lg font-semibold text-gray-200">Taches a faire</h2>
              <Link href="/taches" className="text-sm text-ambre-400 hover:text-ambre-300">Voir tout →</Link>
            </div>
            {taches.length > 0 ? taches.map((t) => (
              <div key={t.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-200 font-medium">{t.description || t.type}</p>
                  <p className="text-xs text-gray-500 mt-1">📅 {dateLongue(t.date_prevue)}</p>
                </div>
                <BadgeStatut valeur={t.statut} type="tache" />
              </div>
            )) : <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center text-gray-500 text-sm">Aucune tache en attente.</div>}
          </div>

          {/* Alertes urgentes */}
          <div>
            <h2 className="text-lg font-semibold text-gray-200 mb-4">Alertes urgentes</h2>
            {alertes.length > 0 ? alertes.map((a, i) => (
              <div key={i} className="bg-gray-900 border border-red-500/20 rounded-xl p-4 mb-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-red-400">🔴</span>
                  <span className="text-sm font-medium text-gray-200">{a.rucher || 'Rucher inconnu'}</span>
                </div>
                {a.ruches?.length > 0 && <p className="text-xs text-gray-400">Ruches : {a.ruches.join(', ')}</p>}
                <p className="text-sm text-gray-300 mt-1">{a.action}</p>
              </div>
            )) : (
              <div className="bg-gray-900 border border-green-500/20 rounded-xl p-6 text-center">
                <span className="text-2xl">✅</span>
                <p className="text-green-400 text-sm mt-2">Aucune alerte</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
