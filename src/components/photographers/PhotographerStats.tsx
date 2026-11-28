
import styles from "./PhotographerStats.module.css";

/**
 * Données nécessaires au bandeau du photographe.
 */
type PhotographerStatsProps = {
  totalLikes: number;
  price: number;
};

/**
 * Affiche le total des likes et le tarif horaire
 * dans un bandeau fixe.
 *
 * @param totalLikes - Somme des likes des médias.
 * @param price - Tarif horaire du photographe.
 * @returns Le bandeau d'informations.
 */
export default function PhotographerStats({
  totalLikes,
  price,
}: PhotographerStatsProps) {
  return (
    <aside
      className={styles.stats}
      aria-label="Statistiques et tarif du photographe"
    >
      <p>
        <span className={styles.srOnly}>Total des likes : </span>
        {totalLikes} <span aria-hidden="true">♥</span>
      </p>

      <p>{price} € / heure</p>
    </aside>
  );
}
