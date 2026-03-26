/**
 * Utilitaires de formatage de dates — BeeSmart Dashboard
 */

/** Formate une date ISO en format français court : 26/03/2026 */
export function dateCourte(dateISO) {
  if (!dateISO) return '—';
  return new Date(dateISO).toLocaleDateString('fr-FR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
}

/** Formate une date ISO en format français long : 26/03/2026 à 14:30 */
export function dateLongue(dateISO) {
  if (!dateISO) return '—';
  return new Date(dateISO).toLocaleDateString('fr-FR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

/** Retourne "il y a X jours/heures/minutes" */
export function depuisQuand(dateISO) {
  if (!dateISO) return '';
  const diff = Date.now() - new Date(dateISO).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `il y a ${minutes}min`;
  const heures = Math.floor(minutes / 60);
  if (heures < 24) return `il y a ${heures}h`;
  const jours = Math.floor(heures / 24);
  if (jours < 30) return `il y a ${jours}j`;
  return dateCourte(dateISO);
}
