type Environment = Pick<NodeJS.ProcessEnv, "NODE_ENV">;

export function canReadDemoAdminOrders(env: Environment = process.env) {
  return env.NODE_ENV !== "production";
}
