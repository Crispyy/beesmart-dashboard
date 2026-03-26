/**
 * Badge de statut coloré — BeeSmart Dashboard
 * Supporte les types : statut (bon/moyen/mauvais/critique),
 * urgence (haute/moyenne/basse/aucune), tache (a_faire/en_cours/terminee/annulee)
 */

const CONFIGS = {
  statut: {
    bon:      { c: 'bg-green-500/10 text-green-400 border-green-500/30', l: 'Bon' },
    moyen:    { c: 'bg-ambre-500/10 text-ambre-400 border-ambre-500/30', l: 'Moyen' },
    mauvais:  { c: 'bg-orange-500/10 text-orange-400 border-orange-500/30', l: 'Mauvais' },
    critique: { c: 'bg-red-500/10 text-red-400 border-red-500/30', l: 'Critique' },
    active:   { c: 'bg-green-500/10 text-green-400 border-green-500/30', l: 'Active' },
    inactive: { c: 'bg-gray-500/10 text-gray-400 border-gray-500/30', l: 'Inactive' },
    morte:    { c: 'bg-red-500/10 text-red-400 border-red-500/30', l: 'Morte' },
  },
  urgence: {
    haute:   { c: 'bg-red-500/10 text-red-400 border-red-500/30', l: 'Urgente' },
    moyenne: { c: 'bg-orange-500/10 text-orange-400 border-orange-500/30', l: 'Moyenne' },
    basse:   { c: 'bg-blue-500/10 text-blue-400 border-blue-500/30', l: 'Basse' },
    aucune:  { c: 'bg-gray-500/10 text-gray-400 border-gray-500/30', l: 'Aucune' },
  },
  tache: {
    a_faire:  { c: 'bg-ambre-500/10 text-ambre-400 border-ambre-500/30', l: 'A faire' },
    en_cours: { c: 'bg-blue-500/10 text-blue-400 border-blue-500/30', l: 'En cours' },
    terminee: { c: 'bg-green-500/10 text-green-400 border-green-500/30', l: 'Terminee' },
    annulee:  { c: 'bg-gray-500/10 text-gray-400 border-gray-500/30', l: 'Annulee' },
  },
};

const DEFAUT = { c: 'bg-gray-500/10 text-gray-400 border-gray-500/30', l: '?' };

export default function BadgeStatut({ valeur, type = 'statut' }) {
  const cfg = CONFIGS[type]?.[valeur] || { ...DEFAUT, l: valeur || '?' };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${cfg.c}`}>
      {cfg.l}
    </span>
  );
}
