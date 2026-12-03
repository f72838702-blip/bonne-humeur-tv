import Link from "next/link";
import { Zap } from "lucide-react";
import type { ArticleWithRelations } from "@/lib/types";
import type { FlashTickerItem } from "@/components/home/FlashTicker";
import { SectionTitle } from "@/components/shared/PageTitle";
import { externalAnchorProps } from "@/lib/links";

/**
 * « À LA MINUTE » de la page d'accueil — liste chronologique compacte
 * (mission structure Espoir Media 224, 03/12/2026).
 * • Articles : les plus récents publiés (liste bornée à 10, aucune
 *   requête supplémentaire — réutilise la liste déjà fetchée par la
 *   page) ; heure à l'heure de CONAKRY (UTC+0, cohérente avec tout le
 *   projet) ; catégorie + titre + lien réel, sans images.
 * • Flash infos : les flashs ACTIFS réels (RLS période, re-filtrés au
 *   rendu comme BreakingNews) en tête de liste, badge « Flash » —
 *   Lecture SEULE : aucun système flash modifié (le bandeau sticky
 *   existant reste l'affichage principal des flashs).
 * • Liste vide (0 flash + 0 article) → la section ne s'affiche pas.
 */

const timeFmt = new Intl.DateTimeFormat("fr-FR", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Conakry",
});
const dayFmt = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "2-digit",
  timeZone: "Africa/Conakry",
});
const dayKeyFmt = new Intl.DateTimeFormat("fr-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "Africa/Conakry",
});

/** « 09:17 » si aujourd'hui à Conakry, sinon « 21:46 · 01/12 » (Espoir). */
function minuteStamp(iso: string): string {
  const date = new Date(iso);
  const today = dayKeyFmt.format(new Date()) === dayKeyFmt.format(date);
  return today ? timeFmt.format(date) : `${timeFmt.format(date)} · ${dayFmt.format(date)}`;
}

const LEVEL_CLASSES: Record<string, string> = {
  urgent: "bg-guinea-red text-white",
  important: "bg-guinea-yellow text-night-900",
  normal: "bg-guinea-red/10 text-guinea-red",
};

export default function LatestMinuteList({
  articles,
  flashes,
}: {
  articles: ArticleWithRelations[];
  flashes: FlashTickerItem[];
}) {
  if (articles.length === 0 && flashes.length === 0) return null;

  return (
    <div>
      <div className="mb-5">
        <SectionTitle
          kicker="En continu"
          title="À la"
          highlight="minute"
          subtitle="Les dernières informations publiées par la rédaction, sans détour."
        />
      </div>

      <ol className="divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-surface dark:divide-white/5 dark:border-white/10 dark:bg-night-800">
        {/* ─── Flash infos RÉELS en tête (lecture seule, badge par niveau) ─── */}
        {flashes.map((flash) => (
          <li key={`flash-${flash.id}`} className="flex items-start gap-3 px-4 py-3.5 sm:px-5">
            <time
              className="w-16 shrink-0 pt-0.5 text-xs font-bold tabular-nums text-neutral-400 sm:w-20"
              aria-hidden="true"
            >
              À l’instant
            </time>
            <span className="flex items-center gap-2 text-sm font-bold leading-snug">
              <span
                className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider ${
                  LEVEL_CLASSES[flash.level ?? "urgent"] ?? LEVEL_CLASSES.urgent
                }`}
              >
                <Zap className="h-3 w-3" />
                Flash
              </span>
              {flash.link ? (
                <Link
                  href={flash.link}
                  {...externalAnchorProps(flash.link)}
                  className="underline-offset-4 hover:underline"
                >
                  {flash.content}
                </Link>
              ) : (
                <span>{flash.content}</span>
              )}
            </span>
          </li>
        ))}

        {/* ─── Articles publiés, du plus récent au plus ancien ─── */}
        {articles.slice(0, 10).map((article) => (
          <li key={article.id} className="flex items-start gap-3 px-4 py-3 sm:px-5">
            <span
              className="w-16 shrink-0 pt-0.5 text-xs font-bold tabular-nums text-neutral-400 sm:w-20"
              aria-hidden="true"
            >
              {article.published_at ? minuteStamp(article.published_at) : ""}
            </span>
            <span className="flex flex-col gap-0.5">
              <Link
                href={`/actualites/${article.slug}`}
                className="text-sm font-bold leading-snug underline-offset-4 transition-colors hover:text-guinea-red hover:underline"
              >
                {article.title}
              </Link>
              {article.categories && (
                <span className="text-xs font-bold uppercase tracking-wider text-catink">
                  {article.categories.name}
                </span>
              )}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
