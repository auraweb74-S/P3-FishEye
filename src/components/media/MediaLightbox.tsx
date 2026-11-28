import type { KeyboardEvent } from "react";
import { useEffect, useRef } from "react";
import styles from "./MediaLightbox.module.css";
import Image from "next/image";

/**
 * Données nécessaires à la lightbox.
 */
type MediaLightboxProps = {
    media: {
        title: string;
        image: string | null;
        video: string | null;
    };
    onClose: () => void;
    onNext: () => void;
    onPrevious: () => void;
};

/**
 * Affiche une boîte de dialogue modale pour un média.
 *
 * @param media - Média sélectionné dans la galerie.
 * @param onClose - Fonction permettant de fermer la lightbox.
 * @returns Une boîte de dialogue accessible.
 */
export default function MediaLightbox({
    media,
    onClose,
    onNext,
    onPrevious,
}: MediaLightboxProps) {
    // Référence vers l'élément HTML <dialog>.
    const dialogRef = useRef<HTMLDialogElement>(null);

    /**
     * Ouvre la fenêtre après son insertion dans le DOM.
     * La referme lors du nettoyage de l'effet.
     */
    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) {
            return;
        }

        dialog.showModal();

        return () => {
            dialog.close();
        };
    }, []);


    /**
 * Permet de naviguer entre les médias avec le clavier.
 *
 * @param event - Événement clavier déclenché dans la lightbox.
 */
    function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
        // Préserve les raccourcis natifs du lecteur vidéo.
        if (event.target instanceof HTMLVideoElement) {
            return;
        }

        if (event.key === "ArrowRight") {
            event.preventDefault();
            onNext();
        }

        if (event.key === "ArrowLeft") {
            event.preventDefault();
            onPrevious();
        }
    }

    /**
 * Ferme la boîte de dialogue avant de prévenir le parent.
 * Permet au navigateur de restaurer le focus.
 */
    function handleClose() {
        dialogRef.current?.close();
        onClose();
    }
    return (
        <dialog
            ref={dialogRef}
            className={styles.dialog}
            aria-labelledby="lightbox-title"
            onKeyDown={handleKeyDown}
            onCancel={(event) => {
                event.preventDefault();
                handleClose();
            }}
        >
    <h2 id="lightbox-title">{media.title}</h2>

{
    media.video ? (
        <video
            key={media.video}
            className={styles.media}
            controls
            aria-label={`Vidéo : ${media.title}`}
        >
            <source
                src={`/assets/${media.video}`}
                type="video/mp4"
            />
            Votre navigateur ne prend pas en charge cette vidéo.
        </video>
    ) : media.image ? (
        <Image
            className={styles.media}
            src={`/assets/${media.image}`}
            alt={media.title}
            width={800}
            height={600}
        />
    ) : null
}

            <button
                type="button"
                className={styles.closeButton}
                onClick={handleClose}
            >
                Fermer
            </button>
            <button type="button" onClick={onPrevious}>
                ← Précédent
            </button>
            <button type="button" onClick={onNext}>
                Suivant →
            </button>
        </dialog >
    );
}
