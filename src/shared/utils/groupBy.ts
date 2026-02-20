export const groupBy = <T, K extends string>(items: T[], selector: (item: T) => K): Record<K, T[]> => {
  return items.reduce<Record<K, T[]>>((groups, item) => {
    const key = selector(item);
    const bucket = groups[key] ?? [];
    bucket.push(item);
    groups[key] = bucket;
    return groups;
  }, {} as Record<K, T[]>);
};
