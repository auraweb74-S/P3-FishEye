
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import styles from "./ContactModal.module.css";

type ContactModalProps = {
  photographerName: string;
  onClose: () => void;
};

/**
 * Affiche un formulaire de contact dans une modale.
 *
 * Pour le prototype OCR, les données sont affichées
 * dans la console sans être envoyées à un serveur.
 *
 * @param photographerName - Nom du photographe contacté.
 * @param onClose - Fonction de fermeture.
 */
export default function ContactModal({
  photographerName,
  onClose,
}: ContactModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // États des trois champs du formulaire.
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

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
   * Ferme la modale et prévient le parent.
   */
  function handleClose() {
    dialogRef.current?.close();
    onClose();
  }

  /**
   * Récupère les données du formulaire.
   *
   * @param event - Événement de soumission.
   */
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    console.log("Contact photographe :", {
      photographer: photographerName,
      name,
      email,
      message,
    });

    handleClose();
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="contact-title"
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
    >
      <h2 id="contact-title">
        Contactez-moi
        <span className={styles.photographerName}>
          {photographerName}
        </span>
      </h2>

      <form onSubmit={handleSubmit} className={styles.form}>
        <label htmlFor="contact-name">Nom</label>
        <input
          id="contact-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />

        <label htmlFor="contact-email">E-mail</label>
        <input
          id="contact-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <label htmlFor="contact-message">Votre message</label>
        <textarea
          id="contact-message"
          rows={5}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
        />

        <div className={styles.actions}>
          <button type="submit">Envoyer</button>

          <button type="button" onClick={handleClose}>
            Fermer
          </button>
        </div>
      </form>
    </dialog>
  );
}
