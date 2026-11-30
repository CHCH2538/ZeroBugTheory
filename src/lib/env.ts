import "server-only";

function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

if (process.env.AI_PROVIDER !== "bedrock") throw new Error('AI_PROVIDER must be "bedrock"');
export const AI_PROVIDER = "bedrock";
export const AWS_REGION = required("AWS_REGION");
export const BEDROCK_MODEL_ID = required("BEDROCK_MODEL_ID");
export const SUPABASE_URL = required("SUPABASE_URL");
export const SUPABASE_SECRET_KEY = required("SUPABASE_SECRET_KEY");

// The AWS SDK reads this key pair itself. Checked here so a missing key fails early, never exported.
required("AWS_ACCESS_KEY_ID");
required("AWS_SECRET_ACCESS_KEY");
// Speech input (OpenAI). Checked on first use, so a missing key breaks only the voice button, never the pipeline.
export function voiceEnv() {
  return { OPENAI_API_KEY: required("OPENAI_API_KEY"), GPT_VOICE_MODEL: required("GPT_VOICE_MODEL") };
}
