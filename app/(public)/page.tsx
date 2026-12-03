import type { Metadata } from "next";
import Link from "next/link";
import LiveSection from "@/components/home/LiveSection";
import WebTvZone from "@/components/home/WebTvZone";
import AdSlot from "@/components/publicite/AdSlot";
import HomeSections from "@/components/home/HomeSections";
import PartnerShowcase from "@/components/publicite/PartnerShowcase";
import { Radio } from "lucide-react";
import { getSponsoredArticleIds } from "@/lib/data/ads-public";
import { getFeaturedVideo, getLiveVideo, getPublishedVideos } from "@/lib/data/videos";
import { getFeaturedArticles, getPublishedArticles } from "@/lib/data/articles";
import { getCategories } from "@/lib/data/categories";
import { getActiveBreakingNews } from "@/lib/data/breaking-news";
import { classifyFlash } from "@/lib/flash/flash-core";
import { buildCategoryBlocks } from "@/lib/home/home-rubriques";
import type { FlashTickerItem } from "@/components/home/FlashTicker";
import { getPublishedDesignCached } from "@/lib/design/data";
import { DEFAULT_DESIGN } from "@/lib/design/default";

/**
 * Accueil — 100 % données réelles (base via RLS). Sans contenu publié,
 * la page affiche des états vides honnêtes : aucun mock, aucun faux
 * lecteur, aucun faux compteur. Rendu ISR (revalidate) possible car
 * les lectures passent par le client public sans cookies.
 *
 * Studio de design : le rendu des sections vit dans HomeSections
 * (design publié) — la config absent/invalide = DEFAULT_DESIGN =
 * l'ordre historique EXACT. Le mobilier permanent (BreakingNews, bannière
 * pub haute, bandeau EN DIRECT, module Live, zone Web TV, « À la minute »,
 * blocs rubriques) reste HORS config (protection §8) et les positions pub
 * home_inline/home_promo_strip restent accrochées à leurs sections dans
 * HomeSections.
 *
 * Mission « structure Espoir Media 224 » (03/12) : la Une passe en
 * éditoriale 1 principal + 2 secondaires, une zone Web TV permanente
 * présente la chaîne et les émissions, une liste « À la minute » donne
 * la chronologie récente (flashs réels en tête) et des blocs rubriques
 * partagent les derniers articles par catégorie réelle. Toutes les
 * données viennent des lectures publiques préexistantes : aucune
 * écriture, aucune migration, aucune nouvelle source.
 */
export const revalidate = 120;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/** Flashs affichés dans « À la minute » (en tête) — liste bornée. */
const MAX_MINUTE_FLASHES = 3;

export default async function HomePage() {
  const design = (await getPublishedDesignCached()).config ?? DEFAULT_DESIGN;

  // Liste élargie des récents : le héro en garde 4 (comportement
  // historique exact), « À la minute » en exploite davantage sans
  // requête supplémentaire. La fenêtre de rubriques est une lecture
  // distincte (buildCategoryBlocks relit exactement par catégorie).
  const [liveVideo, featuredVideo, videos, featuredArticles, latestArticles, sponsoredIds, categories] =
    await Promise.all([
      getLiveVideo(),
      getFeaturedVideo(),
      getPublishedVideos(6),
      getFeaturedArticles(3),
      getPublishedArticles({ perPage: 12 }),
      getSponsoredArticleIds(),
      getCategories(),
    ]);

  // ─── Mobilier permanent (lecture seule, même gardes que BreakingNews) ───
  const [breakingNews, categoryBlocks] = await Promise.all([
    getActiveBreakingNews(),
    buildCategoryBlocks(categories),
  ]);
  const nowIso = new Date().toISOString();
  const flashItems: FlashTickerItem[] = breakingNews
    .filter((item) => {
      const state = classifyFlash(nowIso, item.is_active, item.start_at, item.end_at);
      return state === "active" || state === "active_no_expiry";
    })
    .slice(0, MAX_MINUTE_FLASHES)
    .map((item) => ({
      id: item.id,
      content: item.content,
      link: item.link,
      end_at: item.end_at,
      level: item.level,
    }));

  const hasContent = featuredVideo !== null || latestArticles.items.length > 0;

  return (
    <>
      {/* BreakingNews vit DANS le layout public (toutes les pages) —
          l'accueil ne le redéfinit pas (une seule fois par page). */}

      {/* ─── Bannière publicitaire haute (position FIXE — règle §8) ─── */}
      <div className="mx-auto max-w-7xl px-4 pt-2 sm:px-6">
        <AdSlot code="home_top_banner" className="" />
      </div>

      {/* ─── Direct réel : uniquement si la rédaction a activé is_live ─── */}
      {liveVideo && (
        <Link
          href={`/videos/${liveVideo.slug}`}
          className="flex items-center justify-center gap-2.5 bg-guinea-red px-4 py-2.5 text-center text-sm font-bold text-white transition-colors hover:bg-guinea-red/90"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute h-full w-full animate-ping rounded-full bg-surface opacity-75" />
            <span className="relative h-2.5 w-2.5 rounded-full bg-surface" />
          </span>
          <Radio className="h-4 w-4" />
          EN DIRECT MAINTENANT : {liveVideo.title}
        </Link>
      )}

      {/* ─── Section « EN DIRECT » YouTube (module live — mobilier permanent) ─── */}
      <LiveSection />

      {/* ─── Zone Web TV (mobilier permanent) : chaîne officielle + page
          vidéos + vidéo à la une RÉELLE seule — jamais de faux direct ─── */}
      <WebTvZone featuredVideo={featuredVideo} />

      <HomeSections
        design={design}
        data={{
          featuredVideo,
          videos,
          featuredArticles,
          latestArticles: latestArticles.items,
          categoryIdBySlug: categories.map((c) => ({ slug: c.slug, name: c.name })),
          sponsoredIds,
          hasContent,
          minuteArticles: latestArticles.items,
          flashItems,
          categoryBlocks,
        }}
      />

      {/* ─── Partenaires officiels (home_partners — position FIXE en pied
          de page d'accueil, hors config Studio §8). Le composant est
          DATA-GATED : section absente tant qu'aucun partenaire actif
          n'existe dans la régie /admin/publicites/partenaires. ─── */}
      <PartnerShowcase className="mx-auto max-w-7xl px-4 pb-4 sm:px-6" />
    </>
  );
}
