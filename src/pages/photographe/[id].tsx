import { useState } from "react";

import Head from "next/head";
import type {
    GetServerSideProps,
    InferGetServerSidePropsType,
} from "next";

import {
    getPhotographerById,
    getMediasByPhotographerId,
} from "../../lib/prisma-db";

import Grid from "@/components/ui/Grid";
import MediaCard from "@/components/media/MediaCard";
import MediaSort from "@/components/media/MediaSort";
import MediaLightbox from "@/components/media/MediaLightbox";
import PhotographerHeader from "@/components/photographers/PhotographerHeader";
import ContactModal from "@/components/photographers/ContactModal";
import PhotographerStats from "@/components/photographers/PhotographerStats";

import type { SortCriteria } from "@/components/media/MediaSort";

/**
 * Représente un photographe existant.
 */
type Photographer = NonNullable<
    Awaited<ReturnType<typeof getPhotographerById>>
>;

/**
 * Déduit le type du tableau de médias renvoyé par Prisma.
 */
type Medias = Awaited<
    ReturnType<typeof getMediasByPhotographerId>
>;

/**
 * Définit les données reçues par la page photographe.
 */
type PhotographerPageProps = {
    photographer: Photographer;
    medias: Medias;
};

/**
 * Récupère un photographe et ses médias depuis SQLite.
 *
 * Cette fonction s'exécute côté serveur à chaque requête.
 *
 * @param context - Contexte fourni par Next.js.
 * @returns Les données du photographe ou une réponse 404.
 */
export const getServerSideProps: GetServerSideProps<
    PhotographerPageProps
> = async (context) => {
    const rawId = context.params?.id;

    if (typeof rawId !== "string") {
        return { notFound: true };
    }

    const id = Number(rawId);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return { notFound: true };
    }

    const photographer = await getPhotographerById(id);

    if (!photographer) {
        return { notFound: true };
    }

    const medias = await getMediasByPhotographerId(id);

    return {
        props: {
            photographer,
            medias,
        },
    };
};

/**
 * Affiche le profil d'un photographe et sa galerie.
 *
 * @param photographer - Données du photographe.
 * @param medias - Médias du photographe.
 * @returns La page du photographe.
 */
export default function PhotographerPage({
    photographer,
    medias,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
    // Données utilisées pour les compteurs et leur total.
    const [currentMedias, setCurrentMedias] = useState(medias);

    // Critère de tri sélectionné.
    const [sortBy, setSortBy] =
        useState<SortCriteria>("popularite");

    // Identifiant du média ouvert dans la lightbox.
    const [openedMediaId, setOpenedMediaId] =
        useState<number | null>(null);

    // Indique si le formulaire de contact est affiché.
    const [isContactOpen, setIsContactOpen] = useState(false);

    // Calcule le total des likes.
    const totalLikes = currentMedias.reduce(
        (total, media) => total + media.likes,
        0
    );

    // Trie une copie du tableau sans modifier l'état React.
    const sortedMedias = currentMedias.toSorted((a, b) => {
        if (sortBy === "popularite") {
            return b.likes - a.likes;
        }

        if (sortBy === "date") {
            return b.date.localeCompare(a.date);
        }

        return a.title.localeCompare(b.title, "fr");
    });

    // Retrouve l'objet correspondant au média sélectionné.
    const openedMedia =
        sortedMedias.find(
            (media) => media.id === openedMediaId
        ) ?? null;

    // Recherche la position du média ouvert dans le tableau trié.
    const openedMediaIndex = sortedMedias.findIndex(
        (media) => media.id === openedMediaId
    );

    /**
     * Actualise les likes d'un média après confirmation de l'API.
     *
     * @param mediaId - Identifiant du média modifié.
     * @param newLikes - Nouveau compteur renvoyé par SQLite.
     */
    function handleLikeUpdated(mediaId: number, newLikes: number) {
        setCurrentMedias((previousMedias) =>
            previousMedias.map((media) =>
                media.id === mediaId
                    ? { ...media, likes: newLikes }
                    : media
            )
        );
    }

    /**
     * Sélectionne le média suivant selon l'ordre du tri.
     * Revient au premier média après le dernier.
     */
    function handleNextMedia() {
        // Aucun média sélectionné : on arrête la fonction.
        if (openedMediaIndex === -1) {
            return;
        }

        // Calcule l'indice suivant avec retour au début.
        const nextIndex =
            (openedMediaIndex + 1) % sortedMedias.length;

        // Met à jour l'identifiant du média ouvert.
        setOpenedMediaId(sortedMedias[nextIndex].id);
    }

    /**
 * Sélectionne le média précédent selon l'ordre du tri.
 * Revient au dernier média lorsqu'on se trouve au premier.
 */
    function handlePreviousMedia() {
        if (openedMediaIndex === -1) {
            return;
        }

        const previousIndex =
            (openedMediaIndex - 1 + sortedMedias.length) %
            sortedMedias.length;

        setOpenedMediaId(sortedMedias[previousIndex].id);
    }

    return (

        <>
            <Head>
                <title>{`${photographer.name} | FishEye`}</title>
            </Head>
            <main>
                <PhotographerHeader
                    photographer={photographer}
                    onContact={() => setIsContactOpen(true)}
                />

                <MediaSort
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                />

                <Grid>
                    {sortedMedias.map((media) => (
                        <MediaCard
                            key={media.id}
                            media={media}
                            onLikeUpdated={handleLikeUpdated}
                            onOpen={setOpenedMediaId}
                        />
                    ))}
                </Grid>

                {openedMedia && (
                    <MediaLightbox
                        media={openedMedia}
                        onClose={() => setOpenedMediaId(null)}
                        onNext={handleNextMedia}
                        onPrevious={handlePreviousMedia}
                    />
                )}

                {isContactOpen && (
                    <ContactModal
                        photographerName={photographer.name}
                        onClose={() => setIsContactOpen(false)}
                    />
                )}

                <PhotographerStats
                    totalLikes={totalLikes}
                    price={photographer.price}
                />

            </main>
        </>
    );
}
