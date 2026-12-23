// Do not remove the __DEV__ guard: production exports always use real authentication.
export const isDemoMode = typeof __DEV__ !== "undefined" && __DEV__ && process.env.EXPO_PUBLIC_SKYSCENT_DEMO === "1";
