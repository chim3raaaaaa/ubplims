type BadgeCounts = Record<string, number>;

function createBadgesStore() {
  let state: BadgeCounts = {};

  return {
    getState: () => state,
    set: (key: string | Partial<BadgeCounts>, count?: number) => {
      if (typeof key === "string" && count !== undefined) {
        state = { ...state, [key]: count };
      } else {
        state = { ...state, ...(key as Partial<BadgeCounts>) };
      }
    },
    setOne: (key: string, count: number) => {
      state = { ...state, [key]: count };
    },
    get: (key?: string) => key ? (state[key] ?? 0) : state,
    useSeed: (seed: BadgeCounts) => {
      state = seed;
    },
  };
}

export const badgesStore = createBadgesStore();

