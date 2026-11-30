import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { ANTHROPIC_API_KEY } from "@/lib/env";

export const anthropic = new Anthropic({ apiKey: ANTHROPIC_API_KEY });
