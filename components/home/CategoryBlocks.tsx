import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ArticleWithRelations } from "@/lib/types";
import ArticleCard from "@/components/shared/ArticleCard";
import { SectionTitle } from "@/components/shared/PageTitle";

/**
 * BLOCS RUBRIQUES de la page d'accueil — mobilier permanent (mission
 * structure Espoir Media 224, 03/12/2026) :
 *  • UN bloc par catégorie RÉELLE du site (aucune catégorie créée, aucune
 *    rubrique vide affichée — le bloc n'existe que si des articles
 *    publiés existent dans la catégorie) ;
 *  • grille 2×2 des DERNIERS articles publiés de la catégorie (modèle de
 *    carte uni ArticleCard, images/catégories/dates/résumés réels) ;
 *  • « Voir tout » → la page de catégorie EXISTANTE
 *    (/actualites/categorie/[slug]) ;
 *  • mention « Sponsorisé » suivie comme partout (§12).
 */
export interface CategoryBlockData {
  slug: string;
  name: string;
  articles: ArticleWithRelations[];
}

export default function CategoryBlocks({
  blocks,
  sponsoredIds,
}: {
  blocks: CategoryBlockData[];
  /** IDs des articles sponsorisés (badge « Partenariat »). */
  sponsoredIds: string[];
}) {
  if (blocks.length === 0) return null;
  const sponsored = new Set(sponsoredIds);

  return (
    <>
      {blocks.map((block) => (
        <section
          key={block.slug}
          aria-label={`Rubrique ${block.name}`}
          className="mx-auto max-w-7xl px-4 pb-14 sm:px-6"
        >
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <SectionTitle kicker="Rubrique" title={block.name} />
            <Link
              href={`/actualites/categorie/${block.slug}`}
              className="flex items-center gap-1.5 pb-1 text-sm font-bold text-guinea-red underline-offset-4 hover:underline"
            >
              Voir tout
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {block.articles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                sponsored={sponsored.has(article.id)}
              />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
