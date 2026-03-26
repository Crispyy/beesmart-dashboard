/**
 * Carte de statistique — BeeSmart Dashboard
 */

const COULEURS = {
  ambre: 'border-ambre-500/30',
  rouge: 'border-red-500/30',
  vert:  'border-green-500/30',
  bleu:  'border-blue-500/30',
};

export default function StatCard({ titre, valeur, icone, couleur = 'ambre', onClick }) {
  return (
    <div onClick={onClick}
      className={`bg-gray-900 border ${COULEURS[couleur] || COULEURS.ambre} rounded-xl p-6 ${onClick ? 'cursor-pointer hover:bg-gray-800/50 transition-colors' : ''}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 uppercase tracking-wide">{titre}</p>
          <p className="text-3xl font-bold text-gray-100 mt-1">{valeur}</p>
        </div>
        <span className="text-3xl">{icone}</span>
      </div>
    </div>
  );
}
