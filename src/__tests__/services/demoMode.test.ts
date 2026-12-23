describe("Garde du mode démo local", () => {
  const original = process.env.EXPO_PUBLIC_SKYSCENT_DEMO;
  const originalDev = (globalThis as typeof globalThis & { __DEV__: boolean }).__DEV__;
  afterEach(() => {
    (globalThis as typeof globalThis & { __DEV__: boolean }).__DEV__ = originalDev;
    if (original === undefined) delete process.env.EXPO_PUBLIC_SKYSCENT_DEMO;
    else process.env.EXPO_PUBLIC_SKYSCENT_DEMO = original;
  });
  function readMode(dev: boolean, flag?: string) {
    (globalThis as typeof globalThis & { __DEV__: boolean }).__DEV__ = dev;
    if (flag === undefined) delete process.env.EXPO_PUBLIC_SKYSCENT_DEMO;
    else process.env.EXPO_PUBLIC_SKYSCENT_DEMO = flag;
    let active = false;
    jest.isolateModules(() => { active = require("../../demo/mode").isDemoMode; });
    return active;
  }
  it("n'est actif qu'avec le drapeau explicite et un bundle de développement", () => {
    expect(readMode(true)).toBe(false);
    expect(readMode(true, "0")).toBe(false);
    expect(readMode(true, "1")).toBe(true);
    expect(readMode(false, "1")).toBe(false);
  });
});
