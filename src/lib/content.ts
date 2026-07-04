import fs from "fs";
import path from "path";
import matter from "gray-matter";

const CONTENT_DIR = path.join(process.cwd(), "content");
const JOURNAL_DIR = path.join(CONTENT_DIR, "journal");

export type ProductStatus = "active" | "planning" | "concept";

const STATUS_LABELS: Record<ProductStatus, string> = {
  active:   "開発中",
  planning: "設計・計画中",
  concept:  "構想中",
};

export interface Product {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  status: ProductStatus;
  statusLabel: string;
  platform: string[];
  theme: { colorInteractive: string; motionIntensity: string };
  features: string[];
  philosophy: string;
  targetUser: string;
  stage: string;
}

type RawProduct = Omit<Product, "statusLabel"> & { statusLabel?: string };

interface ProductsData {
  products: RawProduct[];
}

export interface LiveData {
  lastUpdated: string;
  currentFocus: string[];
  productStatus: Record<
    string,
    {
      name: string;
      phase: string;
      status: ProductStatus;
      statusLabel: string;
      detail: string;
      milestone: string;
    }
  >;
  recentActivity: Array<{
    date: string;
    product: string;
    content: string;
  }>;
  nextMilestone: {
    label: string;
    target: string;
    description: string;
  };
}

export interface JournalArticle {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: string;
  tags: string[];
  author: string;
  content: string;
}

export function getProducts(): Product[] {
  const filePath = path.join(CONTENT_DIR, "products.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  const data: ProductsData = JSON.parse(raw);
  return data.products.map((p) => ({
    ...p,
    statusLabel: p.statusLabel ?? STATUS_LABELS[p.status],
  }));
}

export function getProduct(slug: string): Product | undefined {
  return getProducts().find((p) => p.slug === slug);
}

export function getLiveData(): LiveData {
  const filePath = path.join(CONTENT_DIR, "live.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as LiveData;
}

export function getJournalArticles(): Omit<JournalArticle, "content">[] {
  if (!fs.existsSync(JOURNAL_DIR)) return [];

  return fs
    .readdirSync(JOURNAL_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((filename) => {
      const filePath = path.join(JOURNAL_DIR, filename);
      const raw = fs.readFileSync(filePath, "utf-8");
      const { data } = matter(raw);
      return {
        slug: data.slug as string,
        title: data.title as string,
        description: data.description as string,
        date: data.date as string,
        category: data.category as string,
        tags: (data.tags as string[]) ?? [],
        author: data.author as string,
      };
    })
    .sort((a, b) => (a.date > b.date ? -1 : 1));
}

export async function getJournalArticle(
  slug: string
): Promise<JournalArticle | undefined> {
  if (!fs.existsSync(JOURNAL_DIR)) return undefined;

  const files = fs.readdirSync(JOURNAL_DIR).filter((f) => f.endsWith(".md"));
  for (const filename of files) {
    const filePath = path.join(JOURNAL_DIR, filename);
    const raw = fs.readFileSync(filePath, "utf-8");
    const { data, content } = matter(raw);

    if (data.slug === slug) {
      const { remark } = await import("remark");
      const { default: html } = await import("remark-html");
      const processed = await remark().use(html).process(content);
      return {
        slug: data.slug as string,
        title: data.title as string,
        description: data.description as string,
        date: data.date as string,
        category: data.category as string,
        tags: (data.tags as string[]) ?? [],
        author: data.author as string,
        content: processed.toString(),
      };
    }
  }
  return undefined;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}
