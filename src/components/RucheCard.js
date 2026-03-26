/**
 * Carte de ruche — BeeSmart Dashboard
 * Affiche une ruche dans une card cliquable avec statut visuel.
 */

import Link from 'next/link';
import BadgeStatut from './BadgeStatut';

const BORDURES = {
  active: 'border-green-500/20 hover:border-green-500/40',
  inactive: 'border-gray-500/20 hover:border-gray-500/40',
  morte: 'border-red-500/20 hover:border-red-500/40',
};

export default function RucheCard({ ruche }) {
  const bordure = BORDURES[ruche.statut] || 'border-gray-700 hover:border-gray-600';

  return (
    <Link href={`/ruches/${ruche.id}`}>
      <div className={`bg-gray-900 border ${bordure} rounded-xl p-5 transition-all hover:bg-gray-800/50 cursor-pointer h-full`}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-100">
            🐝 {ruche.numero || ruche.nom || `Ruche`}
          </h3>
          <BadgeStatut valeur={ruche.statut} />
        </div>

        <div className="space-y-1.5 text-sm text-gray-400">
          <p>📦 {ruche.type_ruche || 'Dadant'}</p>
          <p>{ruche.reine_presente ? '👑 Reine presente' : '⚠️ Pas de reine'}</p>
          {ruche.derniere_observation && (
            <p className="text-gray-500 line-clamp-2 text-xs mt-2">{ruche.derniere_observation}</p>
          )}
        </div>
      </div>
    </Link>
  );
}
