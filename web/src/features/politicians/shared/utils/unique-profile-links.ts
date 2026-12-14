export function uniqueProfileLinks(
  people: { id: string; name: string }[]
): Map<string, string> {
  const idsByName = new Map<string, Set<string>>();
  const namesByNormalizedName = new Map<string, Set<string>>();
  for (const person of people) {
    const normalizedName = normalizeProfileName(person.name);
    const ids = idsByName.get(normalizedName) ?? new Set<string>();
    const names =
      namesByNormalizedName.get(normalizedName) ?? new Set<string>();
    ids.add(person.id);
    names.add(person.name);
    idsByName.set(normalizedName, ids);
    namesByNormalizedName.set(normalizedName, names);
  }
  const links = new Map<string, string>();
  for (const [normalizedName, ids] of idsByName) {
    if (ids.size === 1) {
      const id = ids.values().next().value;
      if (id) {
        links.set(normalizedName, `/politicians/${id}`);
        for (const name of namesByNormalizedName.get(normalizedName) ?? []) {
          links.set(name, `/politicians/${id}`);
        }
      }
    }
  }
  return links;
}

function normalizeProfileName(name: string): string {
  return name.normalize("NFKC").replace(/\s/g, "");
}
