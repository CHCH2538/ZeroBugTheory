export function makeItemId(serviceId: string, listName: string, index: number): string {
  return `${serviceId}.${listName}[${index}]`;
}

export function parseItemId(id: string): { serviceId: string; listName: string; index: number } | null {
  const m = /^([a-z0-9_]+)\.([a-z_]+)\[(\d+)\]$/.exec(id);
  return m ? { serviceId: m[1], listName: m[2], index: Number(m[3]) } : null;
}
