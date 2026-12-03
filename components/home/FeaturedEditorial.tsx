import Link from "next/link";
import Image from "next/image";
import { CalendarDays } from "lucide-react";
import type { ArticleWithRelations } from "@/lib/types";
import ArticleCard from "@/components/shared/ArticleCard";
import { formatDate } from "@/lib/utils";
import { mediaVariantUrl } from "@/lib/media/variants";
import { SponsoredArticleBadge } from "@/components/publicite/AdVisuals";

/**
 * UNE ÉDITORIALE de la page d'accueil — structure « 1 principal +
 * 2 secondaires » (mission structure Espoir Media 224, 03/12/2026).
 * • L'article principal : grande image 16:9 (variante « full », chargée
 *   `priority` — au-dessus de la ligne de flottaison), catégorie, titre,
 *   résumé, auteur et date réels.
 * • Les 2 articles secondaires : le modèle de carte UNI existant
 *   (ArticleCard, audit F4) — aucune nouvelle grammaire visuelle.
 * • Données 100 % réelles (articles publiés via RLS) ; aucun article
 *   n'est modifié : les `is_featured` existants gardent leur rôle
 *   (getFeaturedArticles, repli sur les plus récents).
 * • Mention « Sponsorisé » suivie comme partout (§12).
 */
export default function FeaturedEditorial({
  articles,
  sponsored,
}: {
  articles: ArticleWithRelations[];
  /** IDs des articles sponsorisés (badge « Partenariat »). */
  sponsored: Set<string>;
}) {
  const main = articles[0];
  if (!main) return null;
  const secondary = articles.slice(1, 3);

  return (
    <div>
      {/* ─── Article principal ─── */}
      <Link
        href={`/actualites/${main.slug}`}
        className="group block overflow-hidden rounded-2xl border border-neutral-200 bg-surface transition-all hover:-translate-y-0.5 hover:border-guinea-red/40 hover:shadow-lg dark:border-white/10 dark:bg-night-800 dark:hover:border-guinea-red/50"
      >
        <div className="relative w-full overflow-hidden bg-gradient-to-br from-night-800 to-night-900">
          {main.featured_image ? (
            <Image
              src={mediaVariantUrl(main.featured_image, "full")}
              alt={main.featured_image_alt || main.title}
              width={1920}
              height={1080}
              sizes="(max-width: 1024px) 100vw, 1200px"
              priority
              unoptimized
              className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex aspect-video w-full items-center justify-center text-sm font-semibold uppercase tracking-widest text-neutral-500">
              Bonne Humeur Média
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2 p-4 sm:p-5">
          {sponsored.has(main.id) && (
            <span className="self-start">
              <SponsoredArticleBadge />
            </span>
          )}
          {main.categories && (
            <span className="w-fit text-xs font-bold uppercase tracking-wider text-catink">
              {main.categories.name}
            </span>
          )}
          <h3 className="line-clamp-3 font-display text-xl font-extrabold leading-snug transition-colors group-hover:text-guinea-red sm:text-2xl">
            {main.title}
          </h3>
          {main.excerpt && (
            <p className="line-clamp-2 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
              {main.excerpt}
            </p>
          )}
          <span className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
            <CalendarDays className="h-3 w-3" />
            {main.published_at ? formatDate(main.published_at) : ""}
            {main.author_name && (
              <span className="font-semibold text-neutral-500 dark:text-neutral-400">
                · {main.author_name}
              </span>
            )}
          </span>
        </div>
      </Link>

      {/* ─── Articles secondaires (modèle de carte uni existant) ─── */}
      {secondary.length > 0 && (
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {secondary.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              sponsored={sponsored.has(article.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
