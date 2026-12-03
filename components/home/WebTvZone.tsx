import Link from "next/link";
import { ExternalLink } from "lucide-react";
import HeroPlayer from "@/components/home/HeroPlayer";
import { SectionTitle } from "@/components/shared/PageTitle";
import { CHANNEL_URL } from "@/lib/direct/core";
import type { VideoWithRelations } from "@/lib/types";

/**
 * ZONE WEB TV de la page d'accueil — mobilier permanent de l'accueil
 * (même statut §8 que LiveSection / PartnerShowcase : hors config Studio).
 * RÈGLE ÉDITORIALE du PDG (mission 03/12, « contenu disponible : affiché,
 * indisponible : masqué ») :
 *  • la section N'EXISTE QUE pour une vidéo réelle publiée (featuredVideo) :
 *    lecteur + liens réels (chaîne officielle @Bonnehumeurt = CHANNEL_URL
 *    déjà codée, module Direct, et page /videos existante) ;
 *  • AUCUNE vidéo → la section NE S'AFFICHE PAS DU TOUT — jamais de
 *    message d'attente (« La production vidéo arrive » supprimé), jamais
 *    de faux lecteur ; l'accès à /videos reste dans la navigation ;
 *  • jamais de faux direct : le direct réel reste la décision SEULE de
 *    LiveSection (au-dessus), inchangée — aucun doublon de décision.
 */
export default function WebTvZone({
  featuredVideo,
}: {
  featuredVideo: VideoWithRelations | null;
}) {
  if (!featuredVideo) return null;

  return (
    <section
      aria-labelledby="webtv-section-title"
      className="mx-auto max-w-7xl px-4 pb-14 sm:px-6"
    >
      <div className="mb-6">
        <SectionTitle
          kicker="Web TV"
          title="Les émissions et"
          highlight="reportages"
          subtitle="La chaîne officielle de Bonne Humeur Média : entretiens, reportages et émissions en libre accès sur YouTube."
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <HeroPlayer video={featuredVideo} />
        <div className="flex flex-col justify-center gap-4 rounded-2xl border border-neutral-200 bg-surface p-6 dark:border-white/10 dark:bg-night-800">
          <p className="text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
            Une émission à la une est mise en avant automatiquement. Retrouvez
            l’intégralité de la production vidéo sur notre chaîne YouTube
            officielle ou sur cette page.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <a
              href={CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-guinea-red px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-guinea-red/90"
            >
              <ExternalLink className="h-4 w-4" />
              La chaîne YouTube
            </a>
            <Link
              href="/videos"
              className="inline-flex items-center gap-2 rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-bold transition-colors hover:border-guinea-red hover:text-guinea-red dark:border-white/20 dark:hover:border-guinea-red"
            >
              Toutes les émissions
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
