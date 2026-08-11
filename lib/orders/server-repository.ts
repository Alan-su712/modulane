import "server-only";

import { createServerSupabaseClient } from "../supabase/server";
import { OrderRepository } from "./repository";

export function createOrderRepository() {
  return new OrderRepository(createServerSupabaseClient());
}
