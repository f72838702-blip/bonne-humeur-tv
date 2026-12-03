import Link from "next/link";
import { ExternalLink, SquarePlay } from "lucide-react";
import HeroPlayer from "@/components/home/HeroPlayer";
import { SectionTitle } from "@/components/shared/PageTitle";
import { CHANNEL_URL } from "@/lib/direct/core";
import type { VideoWithRelations } from "@/lib/types";

/**
 * ZONE WEB TV de la page d'accueil — mobilier permanent de l'accueil
 * (même statut §8 que LiveSection / PartnerShowcase : hors config Studio).
 * Mission « structure Espoir Media 224 » (03/12/2026) :
 *  • présentation clairement identifiable de la Web TV ;
 *  • liens réels : chaîne officielle @Bonnehumeurt (CHANNEL_URL déjà
 *    codée, module Direct) et page /videos existante ;
 *  • le lecteur n'apparaît QUE pour une vidéo réellement publiée
 *    (featuredVideo) — jamais de faux direct, jamais de vidéo inventée ;
 *  • sans vidéo publiée → présentation honnête sans lecteur (les liens
 *    chaîne + page vidéos restent utiles et vrais).
 * Le module « EN DIRECT » (LiveSection) reste au-dessus, inchangé :
 * lui seul détient la vérité du direct réel (aucun doublon de décision).
 */
export default function WebTvZone({
  featuredVideo,
}: {
  featuredVideo: VideoWithRelations | null;
}) {
  const links = (
    <>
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
        <SquarePlay className="h-4 w-4" />
        Toutes les émissions
      </Link>
    </>
  );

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

      {featuredVideo ? (
        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <HeroPlayer video={featuredVideo} />
          <div className="flex flex-col justify-center gap-4 rounded-2xl border border-neutral-200 bg-surface p-6 dark:border-white/10 dark:bg-night-800">
            <p className="text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
              Une émission à la une est mise en avant automatiquement. Retrouvez
              l’intégralité de la production vidéo sur notre chaîne YouTube
              officielle ou sur cette page.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">{links}</div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-neutral-200 bg-surface p-6 text-center dark:border-white/10 dark:bg-night-800 sm:p-8">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-guinea-red/10 text-guinea-red">
            <SquarePlay className="h-6 w-6" />
          </span>
          <div>
            <h3 id="webtv-section-title" className="font-display text-lg font-extrabold sm:text-xl">
              La production vidéo arrive
            </h3>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              Les vidéos publiées par la rédaction apparaîtront ici. D’ici là,
              notre chaîne YouTube officielle est ouverte à tous.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">{links}</div>
        </div>
      )}
    </section>
  );
}
