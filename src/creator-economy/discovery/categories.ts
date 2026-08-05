export interface CategoryRecord {
  readonly id: string;
  readonly name: string;
  readonly parentId?: string;
  readonly slug: string;
}

export interface CategoryService {
  create(input: {
    id?: string;
    name: string;
    slug?: string;
    parentId?: string;
  }): CategoryRecord;
  get(id: string): CategoryRecord | undefined;
  list(parentId?: string | null): readonly CategoryRecord[];
  clear(): void;
}

let seq = 0;

export function createCategoryService(): CategoryService {
  const items = new Map<string, CategoryRecord>();

  return {
    create(input) {
      seq += 1;
      const id = input.id ?? `cat-${seq}`;
      const slug =
        input.slug ??
        input.name
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
      const record: CategoryRecord = {
        id,
        name: input.name.trim(),
        slug,
        ...(input.parentId !== undefined ? { parentId: input.parentId } : {}),
      };
      items.set(id, Object.freeze(record));
      return record;
    },

    get(id) {
      return items.get(id);
    },

    list(parentId) {
      let result = [...items.values()];
      if (parentId === null) {
        result = result.filter((c) => c.parentId === undefined);
      } else if (parentId !== undefined) {
        result = result.filter((c) => c.parentId === parentId);
      }
      return Object.freeze(result);
    },

    clear() {
      items.clear();
    },
  };
}
