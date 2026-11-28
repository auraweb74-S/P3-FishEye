import MediaLike from "./MediaLike";
import styles from "./MediaCard.module.css";
import Image from "next/image";

/**
 * Données nécessaires à l'affichage d'un média.
 */
type MediaCardProps = {
    media: {
        id: number;
        title: string;
        image: string | null;
        video: string | null;
        likes: number;
    };
    onLikeUpdated: (mediaId: number, newLikes: number) => void;
    onOpen: (mediaId: number) => void;
};

/**
 * Affiche une carte contenant une image ou une vidéo,
 * accompagnée du titre du média.
 *
 * @param media - Données du média à afficher.
 * @returns Une carte média ou null si aucun fichier n'est disponible.
 */
export default function MediaCard({
    media,
    onLikeUpdated,
    onOpen
}: MediaCardProps) {
    // N'affiche rien si le média ne possède ni image ni vidéo.
    if (!media.image && !media.video) {
        return null;
    }

    return (
        <article className={styles.card}>

            <button
                type="button"
                className={styles.openButton}
                onClick={() => onOpen(media.id)}
                aria-label={`Ouvrir le média : ${media.title}`}
            >
                {media.video ? (
                    <video
                        className={styles.visual}
                        preload="metadata"
                        muted
                        playsInline
                        poster={media.image ? `/assets/${media.image}` : undefined}
                        aria-hidden="true"
                        tabIndex={-1}
                    >
                        <source
                            src={`/assets/${media.video}`}
                            type="video/mp4"
                        />
                    </video>
                ) : media.image ? (
                    <Image
                        className={styles.visual}
                        src={`/assets/${media.image}`}
                        alt={media.title}
                        width={400}
                        height={300}
                    />
                ) : null}
            </button>

            <div className={styles.details}>
                <h2 className={styles.title}>{media.title}</h2>

                <MediaLike
                    mediaId={media.id}
                    title={media.title}
                    likes={media.likes}
                    onLikeUpdated={onLikeUpdated}
                />
            </div>
        </article>
    );
}
