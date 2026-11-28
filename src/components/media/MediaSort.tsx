
import styles from "./MediaSort.module.css";

/**
 * Critères disponibles pour trier les médias.
 */
export type SortCriteria = "popularite" | "date" | "titre";

type MediaSortProps = {
  sortBy: SortCriteria;
  onSortChange: (value: SortCriteria) => void;
};

/**
 * Affiche le sélecteur de tri de la galerie.
 *
 * @param sortBy - Critère actuellement sélectionné.
 * @param onSortChange - Callback appelé lors d'un changement.
 */
export default function MediaSort({
  sortBy,
  onSortChange,
}: MediaSortProps) {
  return (
    <div className={styles.container}>
      <label
        htmlFor="media-sort"
        className={styles.label}
      >
        Trier par
      </label>

      <select
        id="media-sort"
        className={styles.select}
        value={sortBy}
        onChange={(event) =>
          onSortChange(event.target.value as SortCriteria)
        }
      >
        <option value="popularite">Popularité</option>
        <option value="date">Date</option>
        <option value="titre">Titre</option>
      </select>
    </div>
  );
}
