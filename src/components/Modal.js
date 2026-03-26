/**
 * Modal réutilisable — BeeSmart Dashboard
 *
 * Affiche un formulaire ou du contenu dans une modale centrée
 * avec fond assombri et fermeture par clic extérieur ou bouton.
 */

'use client';

export default function Modal({ ouvert, onFermer, titre, children }) {
  if (!ouvert) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Fond assombri — clic pour fermer */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onFermer} />

      {/* Contenu de la modale */}
      <div className="relative bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* En-tete */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <h2 className="text-lg font-semibold text-gray-100">{titre}</h2>
          <button onClick={onFermer} className="text-gray-500 hover:text-gray-300 transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Corps */}
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * Champ de formulaire stylisé pour les modales.
 */
export function ChampFormulaire({ label, id, type = 'text', value, onChange, placeholder, required = false, options, rows }) {
  const classes = 'w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-ambre-500 focus:border-transparent text-sm';

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-400 mb-1.5">{label}</label>
      {options ? (
        <select id={id} value={value} onChange={onChange} required={required} className={classes}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      ) : rows ? (
        <textarea id={id} value={value} onChange={onChange} placeholder={placeholder} required={required} rows={rows} className={classes} />
      ) : (
        <input id={id} type={type} value={value} onChange={onChange} placeholder={placeholder} required={required} className={classes} />
      )}
    </div>
  );
}

/**
 * Bouton de soumission pour les formulaires modaux.
 */
export function BoutonSoumettre({ chargement, texte = 'Enregistrer' }) {
  return (
    <button type="submit" disabled={chargement}
      className="w-full py-2.5 bg-ambre-500 hover:bg-ambre-600 text-gray-900 font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm">
      {chargement ? 'Enregistrement...' : texte}
    </button>
  );
}
