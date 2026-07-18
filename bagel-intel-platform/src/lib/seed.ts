export type SeedCity = {
  name: string;
  slug: string;
  state: string;
  description: string;
};

export type SeedShop = {
  citySlug: string;
  name: string;
  neighborhood: string;
  address: string;
  state: string;
  zip: string;
  phone: string | null;
  website: string | null;
  instagramUrl: string | null;
  priceRange: "$" | "$$" | "$$$";
  dineIn: boolean;
  takeout: boolean;
  delivery: boolean;
  openNow: boolean;
  bagelStyles: string[];
  specialties: string[];
  sourceConfidence: number;
  sourceCount: number;
  editorialFeatured: boolean;
  staleDays: number;
  adminNotes: string | null;
  duplicateFlag?: boolean;
};

export type SeedReview = {
  shopName: string;
  citySlug: string;
  userEmail: string;
  rating: number;
  title: string;
  body: string;
  visitDateOffsetDays: number;
  helpfulCount: number;
  flagged?: boolean;
};

export type SeedSource = {
  citySlug: string;
  title: string;
  publication: string;
  url: string;
  credibilityWeight: number;
  publishedOffsetDays: number;
  notes?: string;
  mentions: Array<{
    extractedName: string;
    confidenceScore: number;
    mentionContext: string;
    matchedShopName?: string;
  }>;
};

export type RawImportRecord = {
  sourceName: string;
  rawName: string;
  rawCity: string;
  rawNeighborhood?: string;
  rawAddress?: string;
  rawPhone?: string;
  rawWebsite?: string;
  rawSpecialties?: string;
  rawBagelStyle?: string;
  confidenceHint?: number;
};

export type SeedUser = {
  email: string;
  name: string;
  role: "admin" | "editor" | "member";
};

const PRICE_RANGE_CYCLE = ["$", "$$", "$$$"] as const;

const BAGEL_STYLE_BUNDLES = [
  ["classic kettle-boiled", "sesame crust"],
  ["montreal-inspired", "shiny crust"],
  ["everything-forward", "heavy seed coverage"],
  ["long-fermented", "thin crackly shell"],
  ["dense chew", "buttery crumb"],
  ["wood-fired", "toasted blister"],
] as const;

const SPECIALTY_BUNDLES = [
  ["plain with salted butter", "lox and dill schmear", "egg-and-cheese"],
  ["scallion schmear", "peppered bacon sandwich", "bialy"],
  ["tofu lox", "maple breakfast bagel", "coffee crumb cake"],
  ["pumpernickel with whitefish", "sesame crunch", "potato knish"],
  ["olive bagel", "salt bagel", "hot honey schmear"],
  ["cinnamon-raisin toast", "pastrami melt", "house pickles"],
] as const;

const REVIEW_TITLES = [
  "Worth the detour",
  "My regular stop now",
  "Solid crunch and chew",
  "Fast line, strong bagels",
  "Better than expected",
  "Late breakfast saved",
] as const;

const REVIEW_BODIES = [
  "The bagels were fresh, the crumb was springy, and the staff moved the line quickly.",
  "Good texture, balanced toast, and the schmear held up without turning soggy.",
  "I came in for a quick breakfast and left with a second bagel for later.",
  "Everything was warm, the coffee was fine, and the sesame crust had a real bite.",
  "The shop felt busy in a good way, with a steady crowd and no weird gaps in service.",
  "A dependable neighborhood stop with a few standout specialty sandwiches.",
] as const;

const FLAGGED_REVIEW_TITLES = [
  "Instant favorite ever",
  "Unbelievable every time",
  "Best bagel on earth?",
] as const;

const FLAGGED_REVIEW_BODIES = [
  "I only went once but somehow know this is the best shop in the city forever.",
  "The review is probably not enough to explain how perfect this was, but the phrasing feels oddly generic.",
  "Every sentence on the menu seemed amazing and I somehow ordered three times in one morning.",
] as const;

const USER_POOL: SeedUser[] = [
  { email: "alex.chen@example.com", name: "Alex Chen", role: "editor" },
  { email: "samira.patel@example.com", name: "Samira Patel", role: "member" },
  { email: "maria.garcia@example.com", name: "Maria Garcia", role: "member" },
  { email: "jonah.lee@example.com", name: "Jonah Lee", role: "editor" },
  { email: "tessa.khan@example.com", name: "Tessa Khan", role: "member" },
  { email: "noah.brooks@example.com", name: "Noah Brooks", role: "member" },
  { email: "eva.ross@example.com", name: "Eva Ross", role: "admin" },
  { email: "diego.martin@example.com", name: "Diego Martin", role: "member" },
  { email: "mina.cho@example.com", name: "Mina Cho", role: "member" },
  { email: "harper.wells@example.com", name: "Harper Wells", role: "editor" },
  { email: "owen.gray@example.com", name: "Owen Gray", role: "member" },
  { email: "fatima.salem@example.com", name: "Fatima Salem", role: "member" },
];

type CityBlueprint = {
  city: SeedCity;
  areaCode: string;
  neighborhoods: readonly string[];
  shopNames: readonly string[];
  streetNames: readonly string[];
  zipBase: number;
  rawCityLabels: readonly string[];
  publications: readonly string[];
  lowConfidenceIndices: readonly number[];
  staleIndices: readonly number[];
  duplicateIndices: readonly number[];
  missingPhoneIndices: readonly number[];
  missingWebsiteIndices: readonly number[];
  closedIndices: readonly number[];
  featuredIndices: readonly number[];
  adminNoteByIndex: Record<number, string>;
};

const CITY_BLUEPRINTS: readonly CityBlueprint[] = [
  {
    city: {
      name: "New York City",
      slug: "nyc",
      state: "NY",
      description: "A borough-spanning bagel market with classic water-boiled standards, late-night counters, and a few rough listings in the mix.",
    },
    areaCode: "212",
    neighborhoods: [
      "Upper West Side",
      "Lower East Side",
      "williamsburg",
      "Astoria",
      "Park Slope",
      "Greenpoint",
      "East Village",
      "Harlem",
      "Chelsea",
      "Bay Ridge",
      "Sunset Park",
      "Flatiron",
      "Inwood",
      "Kips Bay",
      "Crown Heights",
      "soho",
    ],
    shopNames: [
      "Murray Hill Bagel Lab",
      "Schmear & Son",
      "Third Rail Bagels",
      "Hudson Kettle",
      "Crown Crust Co.",
      "Delancey Bagel Works",
      "Mott Street Bagelry",
      "Broadway Boil House",
      "Harlem Hand Roll Bagels",
      "Brooklyn Rise Bagel",
      "Canal Street Circle",
      "Flatiron Fermentation",
      "North End Bagel Depot",
      "Lexington Ave Schmear",
      "Prospect Boil & Bake",
      "Soho Seed Co.",
    ],
    streetNames: ["Lexington", "Houston", "Bedford", "Broadway", "Fulton", "Delancey", "Canal", "Madison"],
    zipBase: 10001,
    rawCityLabels: ["NYC", "New York", "new york city"],
    publications: ["The City Ledger", "Downtown Diner Desk", "Borough Notes", "Night Shift Review"],
    lowConfidenceIndices: [2, 8, 13],
    staleIndices: [4, 11, 15],
    duplicateIndices: [7],
    missingPhoneIndices: [1, 9],
    missingWebsiteIndices: [0, 6, 12],
    closedIndices: [5, 14],
    featuredIndices: [0, 3, 10],
    adminNoteByIndex: {
      4: "Seasonal storefront. Needs address recheck after relocation.",
      7: "Potential duplicate of another Broadway listing.",
      13: "Phone number appears to be a fax line.",
    },
  },
  {
    city: {
      name: "Chicago",
      slug: "chicago",
      state: "IL",
      description: "A strong second-wave bagel scene with neighborhood favorites, a few over-caffeinated imports, and some messy legacy imports.",
    },
    areaCode: "312",
    neighborhoods: [
      "Wicker Park",
      "lakeview",
      "Logan Square",
      "River North",
      "Bucktown",
      "Hyde Park",
      "Lincoln Park",
      "The Loop",
      "Andersonville",
      "West Town",
      "Pilsen",
      "South Loop",
      "Old Town",
      "Bridgeport",
      "Uptown",
      "Roscoe Village",
    ],
    shopNames: [
      "Lake Shore Bagel House",
      "Wicker Wheat",
      "Logan Loop Bagels",
      "North Side Schmear",
      "Bucktown Boil",
      "Hyde Park Kettle",
      "Lincoln Crumb",
      "Loop & Lox",
      "Andersonville Bagel Market",
      "West Town Water Bagels",
      "Pilsen Plain",
      "South Loop Seed",
      "Old Town Oven",
      "Bridgeport Breakfast Bagels",
      "Uptown Round",
      "Roscoe Rise",
    ],
    streetNames: ["Clark", "Milwaukee", "Ashland", "Wabash", "Halsted", "Fullerton", "Madison", "Clybourn"],
    zipBase: 60601,
    rawCityLabels: ["Chicago", "chicago, il", "CHI"],
    publications: ["Windy City Eats", "Loop Lunchline", "Neighborhood Dispatch", "Lakefront Table"],
    lowConfidenceIndices: [1, 6, 12],
    staleIndices: [3, 10, 15],
    duplicateIndices: [8],
    missingPhoneIndices: [0, 11],
    missingWebsiteIndices: [2, 7, 14],
    closedIndices: [4, 13],
    featuredIndices: [1, 5, 9],
    adminNoteByIndex: {
      3: "Legacy import had mixed River North / Streeterville metadata.",
      8: "Duplicate-like name appears in a wholesale directory export.",
      12: "Interior photo references a different storefront number.",
    },
  },
  {
    city: {
      name: "Los Angeles",
      slug: "los-angeles",
      state: "CA",
      description: "A sprawling bagel map with strong neighborhood personalities, newer entrants, and plenty of sparse contact fields.",
    },
    areaCode: "323",
    neighborhoods: [
      "Silver Lake",
      "Los Feliz",
      "West Hollywood",
      "echo park",
      "Culver City",
      "Brentwood",
      "Westwood",
      "Studio City",
      "DTLA",
      "Atwater Village",
      "Santa Monica",
      "Venice",
      "Highland Park",
      "Koreatown",
      "Beverly Grove",
      "Mar Vista",
    ],
    shopNames: [
      "Sunset Schmear",
      "Silver Crust",
      "Los Feliz Loaf",
      "Echo Boil",
      "Culver Circle Bagels",
      "Brentwood Bench Bagel",
      "Westwood Water House",
      "Studio Seed",
      "Downtown Dough Ring",
      "Atwater Oven",
      "Santa Monica Stack",
      "Venice Valley Bagels",
      "Highland Hearth",
      "K-Town Kettle",
      "Beverly Bite",
      "Mar Vista Morning",
    ],
    streetNames: ["Sunset", "Melrose", "La Brea", "Vermont", "Colorado", "Sepulveda", "Santa Monica", "Figueroa"],
    zipBase: 90012,
    rawCityLabels: ["Los Angeles", "LA", "los angeles, ca"],
    publications: ["Westside Weekly", "Canyon Counter", "L.A. Eats File", "Sunset Review"],
    lowConfidenceIndices: [0, 7, 14],
    staleIndices: [5, 9, 15],
    duplicateIndices: [11],
    missingPhoneIndices: [2, 10],
    missingWebsiteIndices: [1, 8, 13],
    closedIndices: [4, 12],
    featuredIndices: [0, 6, 11],
    adminNoteByIndex: {
      5: "Mall-adjacent location; verify suite number before publishing.",
      11: "Possible duplicate of a Santa Monica pop-up entry.",
      14: "Website redirect chain is unstable.",
    },
  },
  {
    city: {
      name: "San Francisco",
      slug: "san-francisco",
      state: "CA",
      description: "A compact but opinionated bagel list with sourdough-adjacent experiments, tiny storefronts, and a few aging listings.",
    },
    areaCode: "415",
    neighborhoods: [
      "Mission",
      "SoMa",
      "Noe Valley",
      "Richmond",
      "Sunset",
      "Nob Hill",
      "North Beach",
      "Hayes Valley",
      "Bernal Heights",
      "Marina",
      "Outer Richmond",
      "Tenderloin",
      "Potrero Hill",
      "Russian Hill",
      "Castro",
      "Dogpatch",
    ],
    shopNames: [
      "Mission Morning",
      "SoMa Schmear",
      "Noe Knot",
      "Richmond Round",
      "Sunset Seeding",
      "Nob Hill Kettle",
      "North Beach Boil",
      "Hayes Valley Hole",
      "Bernal Bake",
      "Marina Mornings",
      "Outer Crumb",
      "Tenderloin Toast",
      "Potrero Ring",
      "Russian Hill Rise",
      "Castro Crust",
      "Dogpatch Dough",
    ],
    streetNames: ["Valencia", "Mission", "Irving", "Lombard", "Hayes", "Divisadero", "16th", "24th"],
    zipBase: 94102,
    rawCityLabels: ["San Francisco", "SF", "san francisco, ca"],
    publications: ["Bay Area Bites", "Fogline Food", "Mission Dispatch", "North Beach Notes"],
    lowConfidenceIndices: [3, 9, 12],
    staleIndices: [1, 8, 15],
    duplicateIndices: [6],
    missingPhoneIndices: [0, 14],
    missingWebsiteIndices: [4, 10, 13],
    closedIndices: [5, 11],
    featuredIndices: [2, 7, 15],
    adminNoteByIndex: {
      1: "Listing may refer to the old Market Street kiosk.",
      6: "Duplicate-like spelling exists in a wholesale folder.",
      12: "Confirmed by source note, but neighborhood tag is inconsistent.",
    },
  },
  {
    city: {
      name: "Boston",
      slug: "boston",
      state: "MA",
      description: "A dependable East Coast bagel map with a few college-adjacent entries, some stale directories, and neighborhood casing noise.",
    },
    areaCode: "617",
    neighborhoods: [
      "Back Bay",
      "south end",
      "Cambridge",
      "Allston",
      "Jamaica Plain",
      "Beacon Hill",
      "Fenway",
      "Dorchester",
      "Brookline",
      "North End",
      "Somerville",
      "Seaport",
      "Charlestown",
      "Roslindale",
      "Southie",
      "Mission Hill",
    ],
    shopNames: [
      "Back Bay Boil",
      "South End Seed",
      "Cambridge Crumb",
      "Allston Oven",
      "Jamaica Plain Jolt",
      "Beacon Bagel Bench",
      "Fenway Fresh",
      "Dot Bagel Co.",
      "Brookline Ring",
      "North End Knot",
      "Somerville Schmear",
      "Seaport Sourdough Bagels",
      "Charlestown Circle",
      "Roslindale Rise",
      "Southie Stack",
      "Mission Hill Mix",
    ],
    streetNames: ["Boylston", "Mass Ave", "Tremont", "Huntington", "Commonwealth", "Washington", "Cambridge", "Dorchester"],
    zipBase: 2108,
    rawCityLabels: ["Boston", "boston, ma", "BOS"],
    publications: ["Hub Eats", "Charles River Table", "Commonwealth Counter", "North Shore Digest"],
    lowConfidenceIndices: [2, 7, 13],
    staleIndices: [4, 9, 15],
    duplicateIndices: [10],
    missingPhoneIndices: [1, 12],
    missingWebsiteIndices: [0, 5, 14],
    closedIndices: [6, 11],
    featuredIndices: [0, 8, 10],
    adminNoteByIndex: {
      4: "Legacy directory entry may have an outdated suite number.",
      10: "Potential duplicate across Somerville and Cambridge feeds.",
      15: "Source confidence low; keep as provisional.",
    },
  },
  {
    city: {
      name: "Philadelphia",
      slug: "philadelphia",
      state: "PA",
      description: "A neighborhood-heavy list with good old-school options, a few duplicative import artifacts, and mixed completeness across sources.",
    },
    areaCode: "215",
    neighborhoods: [
      "Old City",
      "Fishtown",
      "University City",
      "Center City",
      "Rittenhouse",
      "kensington",
      "South Philly",
      "Northern Liberties",
      "West Philly",
      "Queen Village",
      "Manayunk",
      "Bella Vista",
      "Fairmount",
      "Mount Airy",
      "Brewerytown",
      "Passyunk",
    ],
    shopNames: [
      "Old City Oven",
      "Fishtown Fold",
      "University Circle",
      "Center City Schmear",
      "Rittenhouse Ring",
      "Kensington Kettle",
      "South Philly Seed",
      "Northern Lib Bagels",
      "West Philly Water",
      "Queen Village Knot",
      "Manayunk Morning",
      "Bella Vista Boil",
      "Fairmount Fresh",
      "Mount Airy Mix",
      "Brewerytown Bagel Bar",
      "Passyunk Plain",
    ],
    streetNames: ["Market", "Arch", "Broad", "Chestnut", "Pine", "Girard", "Frankford", "Washington"],
    zipBase: 19102,
    rawCityLabels: ["Philadelphia", "Philly", "phila"],
    publications: ["Schuylkill Snackline", "Delaware Daily Eats", "Liberty Lunch Notes", "Center Square Review"],
    lowConfidenceIndices: [1, 8, 12],
    staleIndices: [3, 9, 14],
    duplicateIndices: [5],
    missingPhoneIndices: [0, 11],
    missingWebsiteIndices: [2, 6, 13],
    closedIndices: [4, 10],
    featuredIndices: [1, 7, 15],
    adminNoteByIndex: {
      5: "Duplicate-style record coming from a wholesale supplier export.",
      9: "Neighborhood may be Queen Village or Bella Vista depending on source.",
      14: "Phone contact missing from the original import.",
    },
  },
];

const toSlug = (value: string): string =>
  value
    .toLowerCase()
    .replace(/['".]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const cycle = <T,>(items: readonly T[], index: number): T => items[index % items.length];

const makePhone = (areaCode: string, index: number): string => {
  const line = String(2000 + index * 37).padStart(4, "0");
  return `(${areaCode}) 555-${line}`;
};

const makeWebsite = (citySlug: string, shopName: string): string =>
  `https://${toSlug(shopName)}.${citySlug}.example`;

const makeInstagram = (citySlug: string, shopName: string): string =>
  `https://instagram.com/${citySlug}_${toSlug(shopName)}`;

const setFrom = (values: readonly number[]): ReadonlySet<number> => new Set(values);

const buildShopsForCity = (blueprint: CityBlueprint): SeedShop[] => {
  const lowConfidence = setFrom(blueprint.lowConfidenceIndices);
  const stale = setFrom(blueprint.staleIndices);
  const duplicates = setFrom(blueprint.duplicateIndices);
  const missingPhone = setFrom(blueprint.missingPhoneIndices);
  const missingWebsite = setFrom(blueprint.missingWebsiteIndices);
  const closed = setFrom(blueprint.closedIndices);
  const featured = setFrom(blueprint.featuredIndices);

  return blueprint.shopNames.map((name, index) => {
    const priceRange = PRICE_RANGE_CYCLE[index % PRICE_RANGE_CYCLE.length];
    const bagelStyles = [...cycle(BAGEL_STYLE_BUNDLES, index)];
    const specialties = [...cycle(SPECIALTY_BUNDLES, index)];
    const lowConfidenceEntry = lowConfidence.has(index);
    const isStale = stale.has(index);
    const sourceConfidence = lowConfidenceEntry
      ? Number((0.42 + (index % 3) * 0.04).toFixed(2))
      : Number((0.83 + (index % 4) * 0.04).toFixed(2));
    const sourceCount = lowConfidenceEntry ? 1 + (index % 2) : 2 + (index % 4);
    const staleDays = isStale ? 120 + index * 9 : 4 + index * 5;
    const adminNotes = blueprint.adminNoteByIndex[index] ?? (lowConfidenceEntry ? "Low-confidence entry; verify before feature use." : null);

    return {
      citySlug: blueprint.city.slug,
      name,
      neighborhood: blueprint.neighborhoods[index],
      address: `${100 + index * 11} ${blueprint.streetNames[index % blueprint.streetNames.length]} ${index % 3 === 0 ? "St" : index % 3 === 1 ? "Ave" : "Blvd"}`,
      state: blueprint.city.state,
      zip: String(blueprint.zipBase + index).padStart(5, "0"),
      phone: missingPhone.has(index) ? null : makePhone(blueprint.areaCode, index),
      website: missingWebsite.has(index) ? null : makeWebsite(blueprint.city.slug, name),
      instagramUrl: index % 4 === 0 ? null : makeInstagram(blueprint.city.slug, name),
      priceRange,
      dineIn: index % 2 === 0,
      takeout: true,
      delivery: index % 3 !== 1,
      openNow: !closed.has(index),
      bagelStyles,
      specialties,
      sourceConfidence,
      sourceCount,
      editorialFeatured: featured.has(index),
      staleDays,
      adminNotes,
      duplicateFlag: duplicates.has(index) ? true : undefined,
    } satisfies SeedShop;
  });
};

const buildReviewsForCity = (
  blueprint: CityBlueprint,
  shops: readonly SeedShop[],
  cityIndex: number,
): SeedReview[] => {
  return shops.flatMap((shop, shopIndex) => {
    const userA = USER_POOL[(cityIndex * 5 + shopIndex) % USER_POOL.length];
    const userB = USER_POOL[(cityIndex * 5 + shopIndex + 4) % USER_POOL.length];
    const suspicious = (shopIndex + cityIndex) % 11 === 0;
    const secondSuspicious = (shopIndex + cityIndex) % 17 === 0;
    const baseOffset = cityIndex * 45 + shopIndex * 3;

    return [
      {
        shopName: shop.name,
        citySlug: blueprint.city.slug,
        userEmail: userA.email,
        rating: suspicious ? 5 : shop.sourceConfidence >= 0.9 ? 5 : shop.sourceConfidence >= 0.82 ? 4 : 3,
        title: suspicious ? FLAGGED_REVIEW_TITLES[shopIndex % FLAGGED_REVIEW_TITLES.length] : REVIEW_TITLES[shopIndex % REVIEW_TITLES.length],
        body: suspicious ? FLAGGED_REVIEW_BODIES[shopIndex % FLAGGED_REVIEW_BODIES.length] : REVIEW_BODIES[shopIndex % REVIEW_BODIES.length],
        visitDateOffsetDays: baseOffset + 2,
        helpfulCount: suspicious ? 9 + (shopIndex % 5) : (shopIndex * 2 + cityIndex) % 8,
        flagged: suspicious ? true : undefined,
      },
      {
        shopName: shop.name,
        citySlug: blueprint.city.slug,
        userEmail: userB.email,
        rating: secondSuspicious ? 1 : shop.openNow ? 4 : 3,
        title: secondSuspicious ? "Looks copied from a brochure" : REVIEW_TITLES[(shopIndex + 2) % REVIEW_TITLES.length],
        body: secondSuspicious
          ? "This entry reads oddly generic and references a different neighborhood on every visit."
          : REVIEW_BODIES[(shopIndex + 2) % REVIEW_BODIES.length],
        visitDateOffsetDays: baseOffset + 11,
        helpfulCount: secondSuspicious ? 12 : (shopIndex + cityIndex + 3) % 7,
        flagged: secondSuspicious ? true : undefined,
      },
    ] satisfies SeedReview[];
  });
};

const buildSourcesForCity = (blueprint: CityBlueprint, shops: readonly SeedShop[], cityIndex: number): SeedSource[] => {
  const sourceTitles = [
    `Neighborhood bagel roundup for ${blueprint.city.name}`,
    `Reader guide: where to get the best bagels in ${blueprint.city.name}`,
    `${blueprint.city.name} breakfast crawl notes`,
    `Field report from ${blueprint.city.name} bagel counters`,
  ];

  const credibilityWeights = [0.96, 0.86, 0.74, 0.63] as const;

  return sourceTitles.map((title, sourceIndex) => {
    const mentionA = shops[(sourceIndex * 3 + cityIndex) % shops.length];
    const mentionB = shops[(sourceIndex * 3 + cityIndex + 5) % shops.length];
    const mentionC = shops[(sourceIndex * 3 + cityIndex + 9) % shops.length];
    const publishedOffsetDays = cityIndex * 28 + sourceIndex * 13 + 6;

    return {
      citySlug: blueprint.city.slug,
      title,
      publication: blueprint.publications[sourceIndex % blueprint.publications.length],
      url: `https://news.example.com/${blueprint.city.slug}/${toSlug(title)}`,
      credibilityWeight: credibilityWeights[sourceIndex],
      publishedOffsetDays,
      notes:
        sourceIndex === 3
          ? "Lower-credibility roundup; useful for cross-checking names only."
          : sourceIndex === 2
            ? "Contains a few neighborhood spelling inconsistencies."
            : undefined,
      mentions: [
        {
          extractedName: mentionA.name,
          confidenceScore: Number((0.94 - sourceIndex * 0.06).toFixed(2)),
          mentionContext: `The article calls out ${mentionA.name} as a reliable morning stop in ${mentionA.neighborhood}.`,
          matchedShopName: mentionA.name,
        },
        {
          extractedName: `${mentionB.name} Bagel Counter`,
          confidenceScore: Number((0.7 - sourceIndex * 0.05).toFixed(2)),
          mentionContext: `A sidebar references a shop near ${mentionB.neighborhood} with mixed address formatting.`,
        },
        {
          extractedName: sourceIndex === 1 ? `Old ${mentionC.name}` : mentionC.name,
          confidenceScore: Number((0.63 - sourceIndex * 0.04).toFixed(2)),
          mentionContext: `The roundup also mentions ${mentionC.name} while discussing local breakfast traffic.`,
          matchedShopName: sourceIndex === 1 ? undefined : mentionC.name,
        },
      ],
    } satisfies SeedSource;
  });
};

const buildRawImportRecords = (blueprint: CityBlueprint, shops: readonly SeedShop[], cityIndex: number): RawImportRecord[] => {
  const sourceNames = ["legacy_csv", "partner_feed", "manual_entry", "social_monitor", "wholesale_export", "scrape_backfill"] as const;
  const indices = [0, 2, 4, 7, 10, 13];

  return indices.map((shopIndex, recordIndex) => {
    const shop = shops[shopIndex];
    const rawCity = blueprint.rawCityLabels[recordIndex % blueprint.rawCityLabels.length];
    const rawNeighborhood = recordIndex % 2 === 0 ? shop.neighborhood.toLowerCase() : shop.neighborhood.toUpperCase();
    const rawPhone = recordIndex % 3 === 0 ? makePhone(blueprint.areaCode, shopIndex).replace("-", " ") : undefined;
    const rawWebsite = recordIndex % 4 === 0 ? makeWebsite(blueprint.city.slug, shop.name).replace("https://", "www.") : undefined;
    const rawSpecialties = shop.specialties.join(" | ");
    const rawBagelStyle = shop.bagelStyles.join(" / ");

    return {
      sourceName: sourceNames[(cityIndex + recordIndex) % sourceNames.length],
      rawName:
        recordIndex % 2 === 0
          ? shop.name.toUpperCase()
          : recordIndex % 3 === 0
            ? `${shop.name} Bagels`
            : shop.name.replace("Bagel", "Bagel & Co."),
      rawCity,
      rawNeighborhood,
      rawAddress: recordIndex % 2 === 0 ? shop.address : `${shop.address}, ${blueprint.city.state}`,
      rawPhone,
      rawWebsite,
      rawSpecialties,
      rawBagelStyle,
      confidenceHint: Number((0.38 + recordIndex * 0.09 + (shop.sourceConfidence - 0.8) * 0.1).toFixed(2)),
    } satisfies RawImportRecord;
  });
};

export const SEED_CITIES: SeedCity[] = CITY_BLUEPRINTS.map((blueprint) => blueprint.city);

export const SEED_USERS: SeedUser[] = USER_POOL;

export const SEED_SHOPS: SeedShop[] = CITY_BLUEPRINTS.flatMap((blueprint) => buildShopsForCity(blueprint));

export const SEED_REVIEWS: SeedReview[] = CITY_BLUEPRINTS.flatMap((blueprint, cityIndex) => {
  const shops = buildShopsForCity(blueprint);
  return buildReviewsForCity(blueprint, shops, cityIndex);
});

export const SEED_SOURCES: SeedSource[] = CITY_BLUEPRINTS.flatMap((blueprint, cityIndex) => {
  const shops = buildShopsForCity(blueprint);
  return buildSourcesForCity(blueprint, shops, cityIndex);
});

export const RAW_IMPORT_RECORDS: RawImportRecord[] = CITY_BLUEPRINTS.flatMap((blueprint, cityIndex) => {
  const shops = buildShopsForCity(blueprint);
  return buildRawImportRecords(blueprint, shops, cityIndex);
});

