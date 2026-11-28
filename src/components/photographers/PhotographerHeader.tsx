
import Image from "next/image";
import styles from "./PhotographerHeader.module.css";

/**
 * Données nécessaires à l'en-tête du profil.
 */
type PhotographerHeaderProps = {
  photographer: {
    name: string;
    city: string;
    country: string;
    tagline: string;
    portrait: string;
    price: number;
  };
  totalLikes: number;
  onContact: () => void;
};

/**
 * Présente le photographe et permet d'ouvrir
 * le formulaire de contact.
 *
 * @param photographer - Données du photographe.
 * @param totalLikes - Somme des likes de ses médias.
 * @param onContact - Fonction d'ouverture du formulaire.
 */
export default function PhotographerHeader({
  photographer,
  totalLikes,
  onContact,
}: PhotographerHeaderProps) {
  return (
    <section
      className={styles.header}
      aria-labelledby="photographer-name"
    >
      <div className={styles.information}>
        <h1 id="photographer-name">{photographer.name}</h1>

        <p className={styles.location}>
          {photographer.city}, {photographer.country}
        </p>

        <p>{photographer.tagline}</p>

        <p>{photographer.price} € / heure</p>
        <p>Total des likes : {totalLikes}</p>
      </div>

      <button
        type="button"
        className={styles.contactButton}
        onClick={onContact}
      >
        Contactez-moi
      </button>

      <Image
        className={styles.portrait}
        src={`/assets/${photographer.portrait}`}
        alt={photographer.name}
        width={200}
        height={200}
      />
    </section>
  );
}
