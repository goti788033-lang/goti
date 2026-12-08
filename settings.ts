export const DEFAULT_SETTINGS = {
  minLeadMin: 120, // other trips inside one city: at least this many minutes before pickup
  intercityMinLeadMin: 720, // city to city: at least 12 hours before pickup
  riyadhMinLeadMin: 120, // inside Riyadh: at least 2 hours before pickup
  hourlyEnabled: 1, // 1 = passengers can book a chauffeur by the hour; 0 = hourly booking is switched off
  hourlyMinLeadMin: 120, // hourly chauffeur: at least 2 hours before pickup
  hourlyRate: 80, // hourly chauffeur: SAR per hour before VAT and car type (admin sets the real rate)
  hourlyMinHours: 2, // hourly chauffeur: shortest booking
  hourlyMaxHours: 12, // hourly chauffeur: longest booking
  adminDispatch: 1, // 1 = every new booking waits in the admin panel; 0 = offered straight to chauffeurs of its car type
  waitFreeMin: 5, // free waiting at pickup (from the later of pickup time and arrival); after it the car type's waiting rate (Fares & traffic) applies
  overtimeGraceMin: 10, // free minutes after the booked time ends (hourly hours / trip estimate + extensions); then overtime is charged per minute
  arriveRadiusM: 500, // "Arrived" unlocks when the chauffeur's phone is this close to an exact pickup pin
  driverAcceptMin: 10, // driver must accept an assignment within this time, else it returns to the admin queue
  routeRadiusKm: 2, // used to suggest drivers whose route covers the trip
  nearKm: 5, // "near pickup" badge in admin suggestions
  maxDestinations: 5,
  codeMaxAttempts: 5,
  offlineAfterMin: 10,
};

export type DispatchSettings = typeof DEFAULT_SETTINGS;

export async function getSettings(): Promise<DispatchSettings> {
  const rows = await db.setting.findMany();
  const out = { ...DEFAULT_SETTINGS };
  for (const r of rows) {
    if (r.key in out) {
      const n = Number(r.value);
      if (!Number.isNaN(n)) (out as Record<string, number>)[r.key] = n;
    }
  }
  return out;
}

export async function saveSettings(values: Partial<DispatchSettings>) {
  await db.$transaction(
    Object.entries(values).map(([key, value]) =>
      db.setting.upsert({
        where: { key },
        create: { key, value: String(value) },
        update: { value: String(value) },
      }),
    ),
  );
}

/** City fare config, falling back to the global default row. */
export async function getFareConfig(cityId: string) {
  const city = await db.fareConfig.findUnique({ where: { cityId } });
  if (city) return city;
  const global = await db.fareConfig.findFirst({ where: { cityId: null } });
  if (global) return global;
  return db.fareConfig.create({ data: {} });
}

export function ratesOf(cfg: Awaited<ReturnType<typeof getFareConfig>>): FareRates {
  return {
    base: cfg.base,
    perKm: cfg.perKm,
    perStop: cfg.perStop,
    perBreakMin: cfg.perBreakMin,
    minFare: cfg.minFare,
    minPct: cfg.minPct,
    maxPct: cfg.maxPct,
    vatOn: cfg.vatOn,
  };
}

/** Per-category city prices, falling back to the city-wide fare config. */
export async function getCategoryRates(cityId: string): Promise<Map<string, CategoryRates>> {
  const [categories, cityRows, globalRows, cfg] = await Promise.all([
    db.carCategory.findMany({ where: { enabled: true }, orderBy: { sort: "asc" } }),
    db.categoryFare.findMany({ where: { cityId } }),
    db.categoryFare.findMany({ where: { cityId: null } }),
    getFareConfig(cityId),
  ]);
  const rows = new Map<string, (typeof cityRows)[number]>();
  for (const row of globalRows) rows.set(row.categoryId, row);
  for (const row of cityRows) rows.set(row.categoryId, row);

  const out = new Map<string, CategoryRates>();
  for (const category of categories) {
    const row = rows.get(category.id);
    out.set(category.id, row
      ? { minFare: row.minFare, base: row.base, perKm: row.perKm, waitPerMin: row.waitPerMin, trafficPerMin: row.trafficPerMin }
      : { minFare: cfg.minFare, base: cfg.base, perKm: cfg.perKm * category.multiplier, waitPerMin: cfg.perBreakMin, trafficPerMin: cfg.perBreakMin });
  }
  return out;
}

/** City-to-city rates. */
export async function getIntercityRates(): Promise<IntercityRates> {
  const row = await db.intercityFare.findFirst();
  if (!row) return { base: 30, minFare: 100, waitPerMin: 0.5, tiers: [{ upToKm: 100, perKm: 1.8 }, { upToKm: 300, perKm: 1.5 }, { upToKm: null, perKm: 1.2 }] };
  let tiers: IntercityTier[] = [];
  try {
    tiers = JSON.parse(row.tiers) as IntercityTier[];
  } catch {
    // Keep a valid fallback if old or malformed settings are present.
  }
  return { base: row.base, minFare: row.minFare, waitPerMin: row.waitPerMin, tiers: tiers.length ? tiers : [{ upToKm: null, perKm: 1.5 }] };
}

/** Peak traffic multiplier active at a given instant in Riyadh time. */
export async function getTraffic(cityId: string, at: Date) {
  const windows = await db.trafficWindow.findMany({ where: { cityId } });
  const { day, hhmm } = ksaClock(at);
  const active = windows.filter((w) => parseJSON<number[]>(w.days, []).includes(day) && inTimeWindow(hhmm, w.start, w.end));
  return active.sort((a, b) => b.multiplier - a.multiplier)[0]
    ? { mult: active[0].multiplier, label: active[0].label }
    : { mult: 1, label: null };
}
