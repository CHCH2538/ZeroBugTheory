import "server-only";

function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

export const ANTHROPIC_API_KEY = required("ANTHROPIC_API_KEY");
export const TEXT_MODEL = required("TEXT_MODEL");
export const SUPABASE_URL = required("SUPABASE_URL");
export const SUPABASE_SECRET_KEY = required("SUPABASE_SECRET_KEY");
