import { getPublishedArticles } from "@/lib/data/articles";
import type { Category } from "@/lib/types";
import type { CategoryBlockData } from "@/components/home/CategoryBlocks";

/**
 * BLOC RUBRIQUES de la page d'accueil — mission structure Espoir Media
 * 224 (03/12/2026). Lecture Publique SEULE : getPublishedArticles (RLS,
 * « is_featured »/ordre chronologique existants) — 0 nouvelle requête
 * SQL, 0 écriture, 0 nouvelle source de données.
 *
 * Choix des catégories affichées :
 *  • uniquement des catégories qui existent déjà dans la table (jamais
 *    de catégorie créée ni de rubrique sans article) ;
 *  • ordre éditorial PRIORITY (Politique, Économie, Société, Justice,
 *    Culture, Sport, International) appliqué aux catégories réelles,
 *    les autres catégories suivent par ordre alphabétique ;
 *  • une catégorie sans aucun article récent (hors fenêtre de 24
 *    derniers publiés) n'aboutit à aucun bloc — jamais de rubrique vide
 *    ni de requête superflue ;
 *  • chaque bloc relit les 4 derniers articles RÉELS de sa catégorie
 *    (exact à chaque revalidation ISR, pas seulement dans la fenêtre).
 */
const PRIORITY = [
  "politique",
  "economie",
  "societe",
  "justice",
  "culture",
  "sport",
  "international",
] as const;

export async function buildCategoryBlocks(
  categories: Category[],
  max = 6
): Promise<CategoryBlockData[]> {
  if (categories.length === 0) return [];

  // Fenêtre des derniers articles publiés : détermine les catégories
  // qui ont AU MOINS un article récent (aucun bloc vide, jamais).
  // Jusqu'à 48 (2 requêtes au plus) — le site grandit : une catégorie
  // dont tous les articles sont anciens doit toujours être détectée.
  const firstPage = await getPublishedArticles({ perPage: 24 });
  if (firstPage.items.length === 0) return [];
  let window = firstPage.items;
  if (firstPage.total > firstPage.perPage) {
    const secondPage = await getPublishedArticles({ perPage: 24, page: 2 });
    window = window.concat(secondPage.items);
  }
  const items = window;

  const rank = (slug: string): number => {
    const i = PRIORITY.findIndex((priority) => slug.includes(priority));
    return i === -1 ? PRIORITY.length : i;
  };

  const chosen = categories
    .filter((category) => items.some((a) => a.categories?.slug === category.slug))
    .sort(
      (a, b) => rank(a.slug) - rank(b.slug) || a.name.localeCompare(b.name, "fr")
    )
    .slice(0, max);

  const blocks = await Promise.all(
    chosen.map(async (category) => ({
      slug: category.slug,
      name: category.name,
      articles: (
        await getPublishedArticles({ categorySlug: category.slug, perPage: 4 })
      ).items,
    }))
  );

  return blocks.filter((block) => block.articles.length > 0);
}
