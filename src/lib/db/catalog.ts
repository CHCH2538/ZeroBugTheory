import "server-only";
import * as z from "zod";
import { supabase } from "@/lib/db/supabase";
import {
  hotlineSchema,
  officeSchema,
  serviceLinkSchema,
  serviceRowSchema,
  type Condition,
  type Hotline,
  type Office,
  type ServiceLink,
  type ServiceRow,
} from "@/lib/pipeline/schema";

const OFFICE_COLUMNS = "id,agency_id,name,district,phone,hours_text,lat,lng,list_verified,contact_verified,source_url";

export async function getServicesByIds(ids: string[]): Promise<ServiceRow[]> {
  const { data, error } = await supabase.from("services").select("*").in("id", ids);
  if (error) throw new Error(`services: ${error.message}`);
  return z.array(serviceRowSchema).parse(data);
}

export async function getOfficesForAgencies(agencyIds: string[]): Promise<Office[]> {
  const { data, error } = await supabase.from("offices").select(OFFICE_COLUMNS).in("agency_id", agencyIds);
  if (error) throw new Error(`offices: ${error.message}`);
  return z.array(officeSchema).parse(data);
}

export async function getHotlinesByNumbers(numbers: string[]): Promise<Hotline[]> {
  const { data, error } = await supabase.from("hotlines").select("*").in("number", numbers);
  if (error) throw new Error(`hotlines: ${error.message}`);
  return z.array(hotlineSchema).parse(data);
}

// Next services (F4): links from the chosen services whose condition is null or among the given conditions.
export async function getNextServices(serviceIds: string[], conditions: Condition[]): Promise<ServiceLink[]> {
  const { data, error } = await supabase.from("service_links").select("*").in("from_service_id", serviceIds);
  if (error) throw new Error(`service_links: ${error.message}`);
  return z
    .array(serviceLinkSchema)
    .parse(data)
    .filter((l) => l.condition === null || conditions.includes(l.condition));
}
