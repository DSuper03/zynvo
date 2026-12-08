import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { StoredEventSeo } from "./types";

const STORE_KEY = "events";
let memoryStore: Map<string, StoredEventSeo> | null = null;

function kv(): KVNamespace | undefined {
  try {
    return getCloudflareContext().env.SEO_KV as KVNamespace | undefined;
  } catch {
    return undefined;
  }
}

function loadStore(): Map<string, StoredEventSeo> {
  if (memoryStore) return memoryStore;
  memoryStore = new Map();
  return memoryStore;
}

async function hydrate(): Promise<void> {
  if (memoryStore) return;
  const binding = kv();
  if (!binding) {
    memoryStore = new Map();
    return;
  }
  const records = await binding.get<StoredEventSeo[]>(STORE_KEY, "json");
  memoryStore = new Map((records ?? []).map((record) => [record.eventId, record]));
}

export async function getSeoByEventIdAsync(eventId: string): Promise<StoredEventSeo | null> {
  await hydrate();
  return memoryStore?.get(eventId) ?? null;
}

export async function getSeoBySlugAsync(slug: string): Promise<StoredEventSeo | null> {
  await hydrate();
  return [...(memoryStore?.values() ?? [])].find((record) => record.slug === slug) ?? null;
}

export async function getAllSeoAsync(): Promise<StoredEventSeo[]> {
  await hydrate();
  return [...(memoryStore?.values() ?? [])];
}

export function getSeoByEventId(eventId: string): StoredEventSeo | null {
  return loadStore().get(eventId) ?? null;
}

export function getSeoBySlug(slug: string): StoredEventSeo | null {
  return [...loadStore().values()].find((record) => record.slug === slug) ?? null;
}

export async function upsertSeo(record: StoredEventSeo): Promise<void> {
  loadStore().set(record.eventId, record);
  const binding = kv();
  if (binding) {
    const existing = await binding.get<StoredEventSeo[]>(STORE_KEY, "json");
    const records = new Map((existing ?? []).map((item) => [item.eventId, item]));
    records.set(record.eventId, record);
    await binding.put(STORE_KEY, JSON.stringify([...records.values()]));
  }
}

export function getAllSeo(): StoredEventSeo[] {
  return [...loadStore().values()];
}

export function getAllSlugs(): string[] {
  return [...loadStore().values()].map((record) => record.slug);
}

export function invalidateCache(): void {
  memoryStore = null;
}
