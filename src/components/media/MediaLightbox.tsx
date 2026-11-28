
import { useEffect, useRef } from "react";
import type { KeyboardEvent } from "react";
import Image from "next/image";

import styles from "./MediaLightbox.module.css";

/**
 * Données nécessaires à l'affichage du média.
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
 * Affiche un média dans une fenêtre modale.
 *
 * Permet la navigation avec les boutons et les touches fléchées,
 * ainsi que la fermeture avec Escape.
 *
 * @param media - Média actuellement sélectionné.
 * @param onClose - Callback de fermeture.
 * @param onNext - Callback vers le média suivant.
 * @param onPrevious - Callback vers le média précédent.
 */
export default function MediaLightbox({
  media,
  onClose,
  onNext,
  onPrevious,
}: MediaLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  /**
   * Ouvre la modale après son insertion dans le DOM.
   */
  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    dialog.showModal();

    return () => {
      dialog.close();
    };
  }, []);

  /**
   * Ferme la modale avant de prévenir le parent.
   */
  function handleClose() {
    dialogRef.current?.close();
    onClose();
  }

  /**
   * Gère la navigation avec les flèches du clavier.
   *
   * @param event - Événement clavier dans la modale.
   */
  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    // Préserve les raccourcis du lecteur vidéo.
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
      <button
        type="button"
        className={styles.closeButton}
        onClick={handleClose}
        aria-label="Fermer la lightbox"
      >
        ×
      </button>

      <div className={styles.viewer}>
        <button
          type="button"
          className={styles.navigationButton}
          onClick={onPrevious}
          aria-label="Image précédente"
        >
          ‹
        </button>

        <div className={styles.mediaFrame}>
          {media.video ? (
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
          ) : null}
        </div>

        <button
          type="button"
          className={styles.navigationButton}
          onClick={onNext}
          aria-label="Image suivante"
        >
          ›
        </button>
      </div>

      <h2 id="lightbox-title" className={styles.title}>
        {media.title}
      </h2>
    </dialog>
  );
}
