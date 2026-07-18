import { differenceInDays, formatDistanceToNow, subDays } from "date-fns";
import { getDb } from "@/lib/db";
import {
  RAW_IMPORT_RECORDS,
  SEED_CITIES,
  SEED_REVIEWS,
  SEED_SHOPS,
  SEED_SOURCES,
  SEED_USERS,
} from "@/lib/seed";
import { clamp, createId, normalizePhone, normalizeWebsite, nowIso, slugify } from "@/lib/utils";

type SortBy = "best" | "rating" | "most-reviewed" | "trending" | "newest";

export type ShopFilter = {
  q?: string;
  minRating?: number;
  priceRange?: string;
  openNow?: boolean;
  delivery?: boolean;
  takeout?: boolean;
  featured?: boolean;
  bagelStyle?: string;
  specialty?: string;
  sortBy?: SortBy;
};

let initialized = false;

function parseJson<T>(value: string | null, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function normalizeNeighborhood(raw?: string) {
  if (!raw) return null;
  return raw
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((piece) => piece.charAt(0).toUpperCase() + piece.slice(1).toLowerCase())
    .join(" ");
}

function normalizeCitySlug(raw: string) {
  const token = raw.toLowerCase().replace(/[^a-z]/g, "");
  const map: Record<string, string> = {
    nyc: "new-york-city",
    newyork: "new-york-city",
    newyorkcity: "new-york-city",
    chicago: "chicago",
    losangeles: "los-angeles",
    la: "los-angeles",
    sanfrancisco: "san-francisco",
    sf: "san-francisco",
    boston: "boston",
    philly: "philadelphia",
    philadelphia: "philadelphia",
  };
  return map[token] ?? raw.toLowerCase().replace(/\s+/g, "-");
}

function makeShopSlug(name: string, citySlug: string, address: string) {
  return `${slugify(name)}-${citySlug}-${slugify(address).slice(0, 12)}`.slice(0, 90);
}

function createCoordinates(cityIndex: number, shopIndex: number) {
  const centers = [
    { lat: 40.7128, lng: -74.006 },
    { lat: 41.8781, lng: -87.6298 },
    { lat: 34.0522, lng: -118.2437 },
    { lat: 37.7749, lng: -122.4194 },
    { lat: 42.3601, lng: -71.0589 },
    { lat: 39.9526, lng: -75.1652 },
  ];
  const center = centers[cityIndex % centers.length];
  return {
    lat: Number((center.lat + ((shopIndex % 5) - 2) * 0.009).toFixed(6)),
    lng: Number((center.lng + ((shopIndex % 7) - 3) * 0.01).toFixed(6)),
  };
}

export function ensureAppData() {
  if (initialized) return;
  const db = getDb();
  const cityCount = (db.prepare("SELECT COUNT(*) AS count FROM cities").get() as { count: number }).count;
  if (cityCount === 0) {
    seedDatabase();
    refreshDuplicateCandidates();
    recalculateRankings("seed bootstrap");
  }
  initialized = true;
}

function seedDatabase() {
  const db = getDb();
  const now = nowIso();

  const tx = db.transaction(() => {
    for (const seedUser of SEED_USERS) {
      const role = seedUser.role === "admin" ? "ADMIN" : "USER";
      db.prepare(
        `INSERT INTO users (id, name, email, password_hash, role, created_at, updated_at)
         VALUES (@id, @name, @email, @passwordHash, @role, @createdAt, @updatedAt)`
      ).run({
        id: createId("usr"),
        name: seedUser.name,
        email: seedUser.email.toLowerCase(),
        passwordHash: "$2b$10$HoP65aQdIDyT9UUV5.lOS.Nd/u9xY8v9npf4Jf7EfEawqJ8hfQq4C",
        role,
        createdAt: now,
        updatedAt: now,
      });
    }

    const cityIds = new Map<string, string>();
    SEED_CITIES.forEach((city) => {
      const id = createId("city");
      cityIds.set(city.slug, id);
      db.prepare(
        `INSERT INTO cities (id, name, slug, state, description, created_at, updated_at)
         VALUES (@id, @name, @slug, @state, @description, @createdAt, @updatedAt)`
      ).run({
        id,
        name: city.name,
        slug: city.slug,
        state: city.state,
        description: city.description,
        createdAt: now,
        updatedAt: now,
      });
    });

    SEED_SHOPS.forEach((shop, index) => {
      const cityIndex = SEED_CITIES.findIndex((city) => city.slug === shop.citySlug);
      const coords = createCoordinates(cityIndex, index);
      const cityName = SEED_CITIES[cityIndex]?.name ?? "Unknown City";
      db.prepare(
        `INSERT INTO shops (
           id, slug, name, description_short, description_long, city_id, neighborhood, address_line1,
           state, zip, latitude, longitude, phone, website, instagram_url, price_range, dine_in, takeout,
           delivery, open_now, bagel_styles_json, specialties_json, photos_json, source_confidence,
           source_count, duplicate_flag, last_verified_at, editorial_featured, admin_notes, created_at, updated_at
         ) VALUES (
           @id, @slug, @name, @descriptionShort, @descriptionLong, @cityId, @neighborhood, @address,
           @state, @zip, @latitude, @longitude, @phone, @website, @instagramUrl, @priceRange, @dineIn, @takeout,
           @delivery, @openNow, @bagelStyles, @specialties, '[]', @sourceConfidence,
           @sourceCount, @duplicateFlag, @lastVerifiedAt, @editorialFeatured, @adminNotes, @createdAt, @updatedAt
         )`
      ).run({
        id: createId("shop"),
        slug: makeShopSlug(shop.name, shop.citySlug, shop.address),
        name: shop.name,
        descriptionShort: `${shop.name} in ${shop.neighborhood}`,
        descriptionLong: `${shop.name} is a neighborhood staple in ${shop.neighborhood}, ${cityName}.`,
        cityId: cityIds.get(shop.citySlug),
        neighborhood: normalizeNeighborhood(shop.neighborhood),
        address: shop.address,
        state: shop.state,
        zip: shop.zip,
        latitude: coords.lat,
        longitude: coords.lng,
        phone: normalizePhone(shop.phone),
        website: normalizeWebsite(shop.website),
        instagramUrl: shop.instagramUrl,
        priceRange: shop.priceRange,
        dineIn: shop.dineIn ? 1 : 0,
        takeout: shop.takeout ? 1 : 0,
        delivery: shop.delivery ? 1 : 0,
        openNow: shop.openNow ? 1 : 0,
        bagelStyles: JSON.stringify(shop.bagelStyles),
        specialties: JSON.stringify(shop.specialties),
        sourceConfidence: shop.sourceConfidence,
        sourceCount: shop.sourceCount,
        duplicateFlag: shop.duplicateFlag ? 1 : 0,
        lastVerifiedAt: subDays(new Date(), shop.staleDays).toISOString(),
        editorialFeatured: shop.editorialFeatured ? 1 : 0,
        adminNotes: shop.adminNotes,
        createdAt: subDays(new Date(), Math.floor(index / 2)).toISOString(),
        updatedAt: now,
      });
    });

    const users = db.prepare("SELECT id, email FROM users").all() as Array<{ id: string; email: string }>;
    const userByEmail = new Map(users.map((row) => [row.email, row.id]));
    const shops = db
      .prepare(
        `SELECT shops.id, shops.name, cities.slug AS city_slug
         FROM shops
         JOIN cities ON cities.id = shops.city_id`
      )
      .all() as Array<{ id: string; name: string; city_slug: string }>;
    const shopByKey = new Map(shops.map((row) => [`${row.city_slug}::${row.name.toLowerCase()}`, row.id]));

    for (const review of SEED_REVIEWS) {
      const userId = userByEmail.get(review.userEmail.toLowerCase());
      const shopId = shopByKey.get(`${review.citySlug}::${review.shopName.toLowerCase()}`);
      if (!userId || !shopId) continue;

      const reviewId = createId("rev");
      const createdAt = subDays(new Date(), review.visitDateOffsetDays).toISOString();
      db.prepare(
        `INSERT OR IGNORE INTO reviews (
          id, user_id, shop_id, rating, title, body, visit_date, is_hidden, helpful_count, created_at, updated_at
         ) VALUES (
          @id, @userId, @shopId, @rating, @title, @body, @visitDate, 0, @helpfulCount, @createdAt, @updatedAt
         )`
      ).run({
        id: reviewId,
        userId,
        shopId,
        rating: review.rating,
        title: review.title,
        body: review.body,
        visitDate: subDays(new Date(), review.visitDateOffsetDays + 5).toISOString(),
        helpfulCount: review.helpfulCount,
        createdAt,
        updatedAt: createdAt,
      });

      if (review.flagged) {
        const flager = users[(review.title.length + review.body.length) % users.length];
        if (flager.id !== userId) {
          db.prepare(
            `INSERT OR IGNORE INTO review_flags (id, review_id, user_id, reason, resolved, created_at)
             VALUES (@id, @reviewId, @userId, @reason, 0, @createdAt)`
          ).run({
            id: createId("flag"),
            reviewId,
            userId: flager.id,
            reason: "Potential spam or abusive tone.",
            createdAt,
          });
        }
      }
    }

    for (const source of SEED_SOURCES) {
      const cityId = cityIds.get(source.citySlug);
      if (!cityId) continue;
      const sourceId = createId("src");
      db.prepare(
        `INSERT INTO editorial_sources (
          id, title, publication, url, city_id, credibility_weight, published_at, notes, created_at, updated_at
         ) VALUES (
          @id, @title, @publication, @url, @cityId, @credibilityWeight, @publishedAt, @notes, @createdAt, @updatedAt
         )`
      ).run({
        id: sourceId,
        title: source.title,
        publication: source.publication,
        url: source.url,
        cityId,
        credibilityWeight: source.credibilityWeight,
        publishedAt: subDays(new Date(), source.publishedOffsetDays).toISOString(),
        notes: source.notes ?? null,
        createdAt: now,
        updatedAt: now,
      });

      for (const mention of source.mentions) {
        const matchedShopId =
          mention.matchedShopName ? shopByKey.get(`${source.citySlug}::${mention.matchedShopName.toLowerCase()}`) : null;
        db.prepare(
          `INSERT INTO source_mentions (
             id, source_id, shop_id, extracted_name, confidence_score, mention_context, matched, created_at
           ) VALUES (
             @id, @sourceId, @shopId, @extractedName, @confidenceScore, @mentionContext, @matched, @createdAt
           )`
        ).run({
          id: createId("mention"),
          sourceId,
          shopId: matchedShopId ?? null,
          extractedName: mention.extractedName,
          confidenceScore: mention.confidenceScore,
          mentionContext: mention.mentionContext,
          matched: matchedShopId ? 1 : 0,
          createdAt: now,
        });
      }
    }
  });

  tx();
}

export function getCities() {
  ensureAppData();
  const db = getDb();
  return db.prepare("SELECT id, name, slug, state, description FROM cities ORDER BY name").all() as Array<{
    id: string;
    name: string;
    slug: string;
    state: string;
    description: string;
  }>;
}

export function getCityBySlug(slug: string) {
  ensureAppData();
  const db = getDb();
  return db.prepare("SELECT id, name, slug, state, description FROM cities WHERE slug = ?").get(slug) as
    | { id: string; name: string; slug: string; state: string; description: string }
    | undefined;
}

function sortClause(sortBy: SortBy = "best") {
  if (sortBy === "rating") return "shops.avg_rating DESC, shops.review_count DESC";
  if (sortBy === "most-reviewed") return "shops.review_count DESC, shops.avg_rating DESC";
  if (sortBy === "trending") return "shops.trending_score DESC, shops.overall_score DESC";
  if (sortBy === "newest") return "shops.created_at DESC";
  return "shops.overall_score DESC, shops.avg_rating DESC";
}

export function getTopShops(limit = 12) {
  ensureAppData();
  const db = getDb();
  return db
    .prepare(
      `SELECT shops.id, shops.slug, shops.name, shops.overall_score, shops.avg_rating, shops.review_count,
              shops.price_range, shops.neighborhood, cities.name AS city_name, cities.slug AS city_slug
       FROM shops
       JOIN cities ON cities.id = shops.city_id
       ORDER BY shops.overall_score DESC
       LIMIT ?`
    )
    .all(limit) as Array<{
    id: string;
    slug: string;
    name: string;
    overall_score: number;
    avg_rating: number;
    review_count: number;
    price_range: string | null;
    neighborhood: string | null;
    city_name: string;
    city_slug: string;
  }>;
}

export function getCityShopResults(citySlug: string, filter: ShopFilter) {
  ensureAppData();
  const db = getDb();
  const city = getCityBySlug(citySlug);
  if (!city) return null;

  const where: string[] = ["shops.city_id = @cityId"];
  const params: Record<string, string | number> = { cityId: city.id };

  if (filter.q) {
    where.push(`(
      lower(shops.name) LIKE @q OR
      lower(COALESCE(shops.neighborhood, '')) LIKE @q OR
      lower(COALESCE(shops.bagel_styles_json, '')) LIKE @q OR
      lower(COALESCE(shops.specialties_json, '')) LIKE @q
    )`);
    params.q = `%${filter.q.toLowerCase()}%`;
  }
  if (filter.minRating !== undefined) {
    where.push("shops.avg_rating >= @minRating");
    params.minRating = filter.minRating;
  }
  if (filter.priceRange) {
    where.push("shops.price_range = @priceRange");
    params.priceRange = filter.priceRange;
  }
  if (filter.openNow) where.push("shops.open_now = 1");
  if (filter.delivery) where.push("shops.delivery = 1");
  if (filter.takeout) where.push("shops.takeout = 1");
  if (filter.featured) where.push("shops.editorial_featured = 1");
  if (filter.bagelStyle) {
    where.push("lower(COALESCE(shops.bagel_styles_json, '')) LIKE @bagelStyle");
    params.bagelStyle = `%${filter.bagelStyle.toLowerCase()}%`;
  }
  if (filter.specialty) {
    where.push("lower(COALESCE(shops.specialties_json, '')) LIKE @specialty");
    params.specialty = `%${filter.specialty.toLowerCase()}%`;
  }

  const shops = db
    .prepare(
      `SELECT shops.id, shops.slug, shops.name, shops.neighborhood, shops.address_line1, shops.price_range,
              shops.avg_rating, shops.review_count, shops.overall_score, shops.trending_score, shops.open_now,
              shops.delivery, shops.takeout, shops.bagel_styles_json, shops.specialties_json, shops.editorial_featured,
              shops.latitude, shops.longitude
       FROM shops
       WHERE ${where.join(" AND ")}
       ORDER BY ${sortClause(filter.sortBy)}
       LIMIT 120`
    )
    .all(params) as Array<{
    id: string;
    slug: string;
    name: string;
    neighborhood: string | null;
    address_line1: string;
    price_range: string | null;
    avg_rating: number;
    review_count: number;
    overall_score: number;
    trending_score: number;
    open_now: number;
    delivery: number;
    takeout: number;
    bagel_styles_json: string | null;
    specialties_json: string | null;
    editorial_featured: number;
    latitude: number | null;
    longitude: number | null;
  }>;

  return {
    city,
    shops: shops.map((shop) => ({
      ...shop,
      open_now: Boolean(shop.open_now),
      delivery: Boolean(shop.delivery),
      takeout: Boolean(shop.takeout),
      editorial_featured: Boolean(shop.editorial_featured),
      bagel_styles: parseJson<string[]>(shop.bagel_styles_json, []),
      specialties: parseJson<string[]>(shop.specialties_json, []),
    })),
  };
}

export function getShopBySlug(slug: string) {
  ensureAppData();
  const db = getDb();
  const shop = db
    .prepare(
      `SELECT shops.*, cities.name AS city_name, cities.slug AS city_slug
       FROM shops
       JOIN cities ON cities.id = shops.city_id
       WHERE shops.slug = ?`
    )
    .get(slug) as
    | {
        id: string;
        slug: string;
        city_id: string;
        name: string;
        neighborhood: string | null;
        address_line1: string;
        phone: string | null;
        website: string | null;
        instagram_url: string | null;
        price_range: string | null;
        open_now: number;
        takeout: number;
        delivery: number;
        avg_rating: number;
        review_count: number;
        overall_score: number;
        editorial_score: number;
        popularity_score: number;
        recency_score: number;
        source_confidence: number;
        editorial_featured: number;
        duplicate_flag: number;
        description_short: string | null;
        description_long: string | null;
        bagel_styles_json: string | null;
        specialties_json: string | null;
        city_name: string;
        city_slug: string;
      }
    | undefined;
  if (!shop) return null;

  const ranking = db
    .prepare(
      `SELECT score_breakdown_json, captured_at
       FROM ranking_snapshots
       WHERE shop_id = ?
       ORDER BY captured_at DESC
       LIMIT 1`
    )
    .get(shop.id) as { score_breakdown_json: string; captured_at: string } | undefined;

  const reviews = db
    .prepare(
      `SELECT reviews.id, reviews.rating, reviews.title, reviews.body, reviews.visit_date,
              reviews.helpful_count, reviews.created_at, users.name AS user_name,
              (SELECT COUNT(*) FROM review_flags WHERE review_flags.review_id = reviews.id AND review_flags.resolved = 0) AS active_flags
       FROM reviews
       JOIN users ON users.id = reviews.user_id
       WHERE reviews.shop_id = ? AND reviews.is_hidden = 0
       ORDER BY reviews.created_at DESC
       LIMIT 50`
    )
    .all(shop.id) as Array<{
    id: string;
    rating: number;
    title: string;
    body: string;
    visit_date: string | null;
    helpful_count: number;
    created_at: string;
    user_name: string;
    active_flags: number;
  }>;

  const related = db
    .prepare(
      `SELECT id, slug, name, overall_score, avg_rating, review_count
       FROM shops
       WHERE city_id = ? AND neighborhood = ? AND id <> ?
       ORDER BY overall_score DESC
       LIMIT 4`
    )
    .all(shop.city_id, shop.neighborhood, shop.id) as Array<{
    id: string;
    slug: string;
    name: string;
    overall_score: number;
    avg_rating: number;
    review_count: number;
  }>;

  return {
    ...shop,
    open_now: Boolean(shop.open_now),
    takeout: Boolean(shop.takeout),
    delivery: Boolean(shop.delivery),
    editorial_featured: Boolean(shop.editorial_featured),
    duplicate_flag: Boolean(shop.duplicate_flag),
    bagel_styles: parseJson<string[]>(shop.bagel_styles_json, []),
    specialties: parseJson<string[]>(shop.specialties_json, []),
    ranking_breakdown: ranking ? parseJson<Record<string, number | string>>(ranking.score_breakdown_json, {}) : null,
    ranking_captured_at: ranking?.captured_at ?? null,
    reviews,
    related,
  };
}

export function getMyReview(shopId: string, userId: string) {
  ensureAppData();
  const db = getDb();
  return db
    .prepare("SELECT id, rating, title, body, visit_date FROM reviews WHERE shop_id = ? AND user_id = ?")
    .get(shopId, userId) as { id: string; rating: number; title: string; body: string; visit_date: string | null } | undefined;
}

export function upsertReview(input: { userId: string; shopId: string; rating: number; title: string; body: string; visitDate?: string }) {
  ensureAppData();
  const db = getDb();
  const existing = db.prepare("SELECT id FROM reviews WHERE user_id = ? AND shop_id = ?").get(input.userId, input.shopId) as
    | { id: string }
    | undefined;
  if (existing) {
    db.prepare(
      `UPDATE reviews
       SET rating = @rating, title = @title, body = @body, visit_date = @visitDate, updated_at = @updatedAt, is_hidden = 0
       WHERE id = @id`
    ).run({
      id: existing.id,
      rating: input.rating,
      title: input.title,
      body: input.body,
      visitDate: input.visitDate ?? null,
      updatedAt: nowIso(),
    });
  } else {
    db.prepare(
      `INSERT INTO reviews (id, user_id, shop_id, rating, title, body, visit_date, is_hidden, helpful_count, created_at, updated_at)
       VALUES (@id, @userId, @shopId, @rating, @title, @body, @visitDate, 0, 0, @createdAt, @updatedAt)`
    ).run({
      id: createId("rev"),
      userId: input.userId,
      shopId: input.shopId,
      rating: input.rating,
      title: input.title,
      body: input.body,
      visitDate: input.visitDate ?? null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });
  }
  recalculateRankings("review upsert");
}

export function flagReview(input: { reviewId: string; userId: string; reason: string }) {
  ensureAppData();
  const db = getDb();
  db.prepare(
    `INSERT OR IGNORE INTO review_flags (id, review_id, user_id, reason, resolved, created_at)
     VALUES (@id, @reviewId, @userId, @reason, 0, @createdAt)`
  ).run({
    id: createId("flag"),
    reviewId: input.reviewId,
    userId: input.userId,
    reason: input.reason,
    createdAt: nowIso(),
  });
}

export function getUserFavorites(userId: string) {
  ensureAppData();
  const db = getDb();
  return db
    .prepare(
      `SELECT favorites.type, shops.id, shops.slug, shops.name, shops.overall_score, shops.avg_rating, shops.review_count, cities.name AS city_name
       FROM favorites
       JOIN shops ON shops.id = favorites.shop_id
       JOIN cities ON cities.id = shops.city_id
       WHERE favorites.user_id = ?
       ORDER BY favorites.created_at DESC`
    )
    .all(userId) as Array<{
    type: "FAVORITE" | "WANT_TO_TRY";
    id: string;
    slug: string;
    name: string;
    overall_score: number;
    avg_rating: number;
    review_count: number;
    city_name: string;
  }>;
}

export function toggleFavorite(userId: string, shopId: string, type: "FAVORITE" | "WANT_TO_TRY") {
  ensureAppData();
  const db = getDb();
  const existing = db.prepare("SELECT id, type FROM favorites WHERE user_id = ? AND shop_id = ?").get(userId, shopId) as
    | { id: string; type: "FAVORITE" | "WANT_TO_TRY" }
    | undefined;
  if (!existing) {
    db.prepare("INSERT INTO favorites (id, user_id, shop_id, type, created_at) VALUES (?, ?, ?, ?, ?)").run(
      createId("fav"),
      userId,
      shopId,
      type,
      nowIso()
    );
    return;
  }
  if (existing.type === type) {
    db.prepare("DELETE FROM favorites WHERE id = ?").run(existing.id);
  } else {
    db.prepare("UPDATE favorites SET type = ? WHERE id = ?").run(type, existing.id);
  }
}

function computeScores(shopId: string) {
  const db = getDb();
  const ratingStats = db
    .prepare(
      `SELECT AVG(rating) AS avg_rating, COUNT(*) AS review_count, MAX(created_at) AS latest_review,
              SUM(CASE WHEN created_at >= @recentCutoff THEN 1 ELSE 0 END) AS recent_count
       FROM reviews
       WHERE shop_id = @shopId AND is_hidden = 0`
    )
    .get({
      shopId,
      recentCutoff: subDays(new Date(), 30).toISOString(),
    }) as { avg_rating: number | null; review_count: number; latest_review: string | null; recent_count: number | null };

  const favorites = (db.prepare("SELECT COUNT(*) AS count FROM favorites WHERE shop_id = ?").get(shopId) as { count: number }).count;
  const mentions = db
    .prepare(
      `SELECT COALESCE(SUM(editorial_sources.credibility_weight * source_mentions.confidence_score), 0) AS weighted_mentions
       FROM source_mentions
       JOIN editorial_sources ON editorial_sources.id = source_mentions.source_id
       WHERE source_mentions.shop_id = ? AND source_mentions.matched = 1`
    )
    .get(shopId) as { weighted_mentions: number };
  const meta = db
    .prepare("SELECT source_confidence, duplicate_flag, last_verified_at, editorial_featured FROM shops WHERE id = ?")
    .get(shopId) as { source_confidence: number; duplicate_flag: number; last_verified_at: string | null; editorial_featured: number };

  const avg = ratingStats.avg_rating ?? 3.8;
  const count = ratingStats.review_count;
  const m = 8;
  const globalAvg = 4.1;
  const bayesian = ((avg * count) + globalAvg * m) / (count + m);
  const reviewQuality = (bayesian / 5) * 100;
  const volume = clamp(count / 40) * 100;
  const editorial = clamp(mentions.weighted_mentions / 10) * 100;
  const popularity = clamp((count * 2 + favorites * 2.8) / 120) * 100;
  const latestAge = ratingStats.latest_review ? differenceInDays(new Date(), new Date(ratingStats.latest_review)) : 999;
  const recency = latestAge < 999 ? Math.max(0, 100 - latestAge * 1.8) : 20;
  const stalenessPenalty = meta.last_verified_at && differenceInDays(new Date(), new Date(meta.last_verified_at)) > 180 ? 0.1 : 0;
  const duplicatePenalty = meta.duplicate_flag ? 0.08 : 0;
  const featuredBonus = meta.editorial_featured ? 0.04 : 0;
  const trust = clamp(meta.source_confidence - stalenessPenalty - duplicatePenalty + featuredBonus) * 100;
  const trending = clamp(((ratingStats.recent_count ?? 0) * 8 + recency * 0.45) / 100) * 100;
  const overall = reviewQuality * 0.4 + volume * 0.2 + editorial * 0.2 + recency * 0.1 + trust * 0.1;

  return {
    avgRating: Number(avg.toFixed(2)),
    reviewCount: count,
    editorialScore: Number(editorial.toFixed(2)),
    popularityScore: Number(popularity.toFixed(2)),
    recencyScore: Number(recency.toFixed(2)),
    overallScore: Number(Math.max(0, overall).toFixed(2)),
    trendingScore: Number(trending.toFixed(2)),
    breakdown: {
      reviewQuality: Number(reviewQuality.toFixed(2)),
      volumeConfidence: Number(volume.toFixed(2)),
      editorialScore: Number(editorial.toFixed(2)),
      recencyScore: Number(recency.toFixed(2)),
      trustScore: Number(trust.toFixed(2)),
      overallScore: Number(Math.max(0, overall).toFixed(2)),
    },
  };
}

export function recalculateRankings(reason: string) {
  ensureAppData();
  const db = getDb();
  const shops = db.prepare("SELECT id FROM shops").all() as Array<{ id: string }>;
  const tx = db.transaction(() => {
    for (const shop of shops) {
      const score = computeScores(shop.id);
      db.prepare(
        `UPDATE shops
         SET avg_rating = @avgRating, review_count = @reviewCount, editorial_score = @editorialScore,
             popularity_score = @popularityScore, recency_score = @recencyScore, overall_score = @overallScore,
             trending_score = @trendingScore, updated_at = @updatedAt
         WHERE id = @id`
      ).run({
        id: shop.id,
        avgRating: score.avgRating,
        reviewCount: score.reviewCount,
        editorialScore: score.editorialScore,
        popularityScore: score.popularityScore,
        recencyScore: score.recencyScore,
        overallScore: score.overallScore,
        trendingScore: score.trendingScore,
        updatedAt: nowIso(),
      });
      db.prepare(
        `INSERT INTO ranking_snapshots (id, shop_id, score_breakdown_json, overall_score, captured_at)
         VALUES (@id, @shopId, @scoreBreakdown, @overallScore, @capturedAt)`
      ).run({
        id: createId("rank"),
        shopId: shop.id,
        scoreBreakdown: JSON.stringify({ ...score.breakdown, reason }),
        overallScore: score.overallScore,
        capturedAt: nowIso(),
      });
    }
  });
  tx();
}

function similarity(a: string, b: string) {
  const aa = slugify(a);
  const bb = slugify(b);
  if (aa === bb) return 1;
  if (aa.startsWith(bb) || bb.startsWith(aa)) return 0.9;
  const aSet = new Set(aa.split("-"));
  const bSet = new Set(bb.split("-"));
  const intersection = [...aSet].filter((token) => bSet.has(token)).length;
  const union = new Set([...aSet, ...bSet]).size;
  return union === 0 ? 0 : intersection / union;
}

export function refreshDuplicateCandidates() {
  ensureAppData();
  const db = getDb();
  const shops = db
    .prepare("SELECT id, city_id, name, address_line1, phone, website, latitude, longitude FROM shops")
    .all() as Array<{
    id: string;
    city_id: string;
    name: string;
    address_line1: string;
    phone: string | null;
    website: string | null;
    latitude: number | null;
    longitude: number | null;
  }>;

  const candidates: Array<{ a: string; b: string; score: number; reason: string }> = [];
  for (let i = 0; i < shops.length; i += 1) {
    for (let j = i + 1; j < shops.length; j += 1) {
      const a = shops[i];
      const b = shops[j];
      if (a.city_id !== b.city_id) continue;
      let score = 0;
      const reasons: string[] = [];
      if (similarity(a.name, b.name) > 0.8) {
        score += 0.55;
        reasons.push("similar names");
      }
      if (slugify(a.address_line1) === slugify(b.address_line1)) {
        score += 0.35;
        reasons.push("same address");
      }
      if (a.phone && b.phone && normalizePhone(a.phone) === normalizePhone(b.phone)) {
        score += 0.25;
        reasons.push("same phone");
      }
      if (a.website && b.website && normalizeWebsite(a.website) === normalizeWebsite(b.website)) {
        score += 0.25;
        reasons.push("same website");
      }
      if (a.latitude && b.latitude && a.longitude && b.longitude) {
        if (Math.abs(a.latitude - b.latitude) < 0.004 && Math.abs(a.longitude - b.longitude) < 0.004) {
          score += 0.2;
          reasons.push("close geolocation");
        }
      }
      if (score >= 0.75) {
        candidates.push({
          a: a.id,
          b: b.id,
          score: Number(clamp(score, 0, 0.99).toFixed(2)),
          reason: reasons.join(", "),
        });
      }
    }
  }

  const tx = db.transaction(() => {
    db.prepare("DELETE FROM duplicate_candidates WHERE status = 'OPEN'").run();
    candidates.slice(0, 150).forEach((candidate) => {
      db.prepare(
        `INSERT OR IGNORE INTO duplicate_candidates (id, shop_a_id, shop_b_id, confidence_score, reason_summary, status, created_at, updated_at)
         VALUES (@id, @shopAId, @shopBId, @confidenceScore, @reasonSummary, 'OPEN', @createdAt, @updatedAt)`
      ).run({
        id: createId("dup"),
        shopAId: candidate.a,
        shopBId: candidate.b,
        confidenceScore: candidate.score,
        reasonSummary: candidate.reason,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      });
    });
  });
  tx();
}

export function runMockImport() {
  ensureAppData();
  const db = getDb();
  const jobId = createId("job");
  const now = nowIso();
  db.prepare(
    `INSERT INTO import_jobs (id, type, source_name, status, started_at, total_records, created_at)
     VALUES (@id, 'SCRAPER', @sourceName, 'RUNNING', @startedAt, @totalRecords, @createdAt)`
  ).run({
    id: jobId,
    sourceName: "Mock blog/review scraper",
    startedAt: now,
    totalRecords: RAW_IMPORT_RECORDS.length,
    createdAt: now,
  });

  const cities = db.prepare("SELECT id, slug FROM cities").all() as Array<{ id: string; slug: string }>;
  const cityBySlug = new Map(cities.map((city) => [city.slug, city.id]));
  let processed = 0;
  let failed = 0;

  const tx = db.transaction(() => {
    for (const raw of RAW_IMPORT_RECORDS) {
      const citySlug = normalizeCitySlug(raw.rawCity);
      const cityId = cityBySlug.get(citySlug);
      if (!cityId) {
        failed += 1;
        db.prepare(
          `INSERT INTO import_records (id, job_id, status, raw_data_json, normalized_data_json, error_message, potential_shop_id, created_at)
           VALUES (@id, @jobId, 'FAILED', @rawData, NULL, @error, NULL, @createdAt)`
        ).run({
          id: createId("rec"),
          jobId,
          rawData: JSON.stringify(raw),
          error: `Unknown city '${raw.rawCity}'`,
          createdAt: nowIso(),
        });
        continue;
      }

      const normalizedName = raw.rawName
        .trim()
        .split(" ")
        .filter(Boolean)
        .map((t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase())
        .join(" ");
      const normalized = {
        name: normalizedName,
        citySlug,
        neighborhood: normalizeNeighborhood(raw.rawNeighborhood),
        address: raw.rawAddress ?? "Address unavailable",
        phone: normalizePhone(raw.rawPhone ?? null),
        website: normalizeWebsite(raw.rawWebsite ?? null),
        bagelStyles: raw.rawBagelStyle?.split(/[|/]/).map((x) => x.trim()).filter(Boolean) ?? [],
        specialties: raw.rawSpecialties?.split(/[|/]/).map((x) => x.trim()).filter(Boolean) ?? [],
      };

      const existing = db
        .prepare(
          `SELECT id, source_count, source_confidence
           FROM shops
           WHERE city_id = @cityId
             AND (lower(name) = lower(@name) OR lower(address_line1) = lower(@address) OR lower(slug) LIKE @slugLike)
           LIMIT 1`
        )
        .get({
          cityId,
          name: normalized.name,
          address: normalized.address,
          slugLike: `%${slugify(normalized.name).slice(0, 12)}%`,
        }) as { id: string; source_count: number; source_confidence: number } | undefined;

      if (existing) {
        const hint = raw.confidenceHint ?? 0.5;
        const confidence = clamp((existing.source_confidence * existing.source_count + hint) / (existing.source_count + 1));
        db.prepare(
          `UPDATE shops
           SET source_count = source_count + 1,
               source_confidence = @confidence,
               neighborhood = COALESCE(neighborhood, @neighborhood),
               phone = COALESCE(phone, @phone),
               website = COALESCE(website, @website),
               updated_at = @updatedAt
           WHERE id = @id`
        ).run({
          id: existing.id,
          confidence: Number(confidence.toFixed(2)),
          neighborhood: normalized.neighborhood,
          phone: normalized.phone,
          website: normalized.website,
          updatedAt: nowIso(),
        });
      } else {
        db.prepare(
          `INSERT INTO shops (
             id, slug, name, description_short, description_long, city_id, neighborhood, address_line1, state, zip,
             latitude, longitude, phone, website, instagram_url, price_range, dine_in, takeout, delivery, open_now,
             bagel_styles_json, specialties_json, photos_json, source_confidence, source_count, duplicate_flag,
             last_verified_at, editorial_featured, admin_notes, created_at, updated_at
           ) VALUES (
             @id, @slug, @name, @short, @long, @cityId, @neighborhood, @address, 'Unknown', NULL,
             NULL, NULL, @phone, @website, NULL, '$$', 1, 1, 0, 0,
             @styles, @specialties, '[]', @confidence, 1, 0, @lastVerifiedAt, 0, 'Created by import normalization', @createdAt, @updatedAt
           )`
        ).run({
          id: createId("shop"),
          slug: makeShopSlug(normalized.name, citySlug, normalized.address),
          name: normalized.name,
          short: `${normalized.name} imported from external feed`,
          long: `${normalized.name} was created from imported records and needs manual verification.`,
          cityId,
          neighborhood: normalized.neighborhood,
          address: normalized.address,
          phone: normalized.phone,
          website: normalized.website,
          styles: JSON.stringify(normalized.bagelStyles),
          specialties: JSON.stringify(normalized.specialties),
          confidence: raw.confidenceHint ?? 0.45,
          lastVerifiedAt: nowIso(),
          createdAt: nowIso(),
          updatedAt: nowIso(),
        });
      }

      db.prepare(
        `INSERT INTO import_records (id, job_id, status, raw_data_json, normalized_data_json, error_message, potential_shop_id, created_at)
         VALUES (@id, @jobId, 'PROCESSED', @rawData, @normalizedData, NULL, NULL, @createdAt)`
      ).run({
        id: createId("rec"),
        jobId,
        rawData: JSON.stringify(raw),
        normalizedData: JSON.stringify(normalized),
        createdAt: nowIso(),
      });
      processed += 1;
    }
  });
  tx();

  db.prepare(
    `UPDATE import_jobs
     SET status = @status, processed_records = @processed, failed_records = @failed, finished_at = @finishedAt
     WHERE id = @id`
  ).run({
    id: jobId,
    status: failed > 0 ? (processed > 0 ? "PARTIAL_FAILURE" : "FAILED") : "SUCCESS",
    processed,
    failed,
    finishedAt: nowIso(),
  });

  refreshDuplicateCandidates();
  recalculateRankings("import run");
  return jobId;
}

export function getImportJobsWithErrors() {
  ensureAppData();
  const db = getDb();
  return {
    jobs: db
      .prepare(
        `SELECT id, type, source_name, status, started_at, finished_at, total_records, processed_records, failed_records, error_summary
         FROM import_jobs
         ORDER BY started_at DESC
         LIMIT 20`
      )
      .all(),
    failedRecords: db
      .prepare(
        `SELECT job_id, status, error_message, raw_data_json
         FROM import_records
         WHERE status = 'FAILED'
         ORDER BY created_at DESC
         LIMIT 30`
      )
      .all(),
  };
}

export function getAdminDashboard() {
  ensureAppData();
  const db = getDb();
  const totalShops = (db.prepare("SELECT COUNT(*) AS count FROM shops").get() as { count: number }).count;
  const unresolvedDuplicates = (db
    .prepare("SELECT COUNT(*) AS count FROM duplicate_candidates WHERE status = 'OPEN'")
    .get() as { count: number }).count;
  const flaggedReviews = (db.prepare("SELECT COUNT(*) AS count FROM review_flags WHERE resolved = 0").get() as { count: number }).count;
  const staleShops = (db
    .prepare("SELECT COUNT(*) AS count FROM shops WHERE last_verified_at IS NULL OR last_verified_at < ?")
    .get(subDays(new Date(), 120).toISOString()) as { count: number }).count;
  const lowConfidence = (db.prepare("SELECT COUNT(*) AS count FROM shops WHERE source_confidence < 0.5").get() as {
    count: number;
  }).count;

  const cityMetrics = db
    .prepare(
      `SELECT cities.name, cities.slug, COUNT(shops.id) AS shop_count, ROUND(AVG(shops.avg_rating), 2) AS avg_rating,
              SUM(shops.review_count) AS total_reviews
       FROM cities
       LEFT JOIN shops ON shops.city_id = cities.id
       GROUP BY cities.id
       ORDER BY cities.name`
    )
    .all();

  const topTrending = db
    .prepare(
      `SELECT shops.id, shops.slug, shops.name, shops.trending_score, cities.name AS city_name
       FROM shops
       JOIN cities ON cities.id = shops.city_id
       ORDER BY shops.trending_score DESC
       LIMIT 10`
    )
    .all();

  const importJobs = db
    .prepare(
      `SELECT id, type, source_name, status, total_records, processed_records, failed_records, started_at
       FROM import_jobs
       ORDER BY started_at DESC
       LIMIT 8`
    )
    .all();

  return {
    totals: { totalShops, unresolvedDuplicates, flaggedReviews, staleShops, lowConfidence },
    cityMetrics,
    topTrending,
    importJobs,
  };
}

export function getAdminShops() {
  ensureAppData();
  const db = getDb();
  return db
    .prepare(
      `SELECT shops.id, shops.slug, shops.name, cities.name AS city_name, shops.neighborhood, shops.avg_rating,
              shops.review_count, shops.overall_score, shops.source_confidence, shops.editorial_featured,
              shops.duplicate_flag, shops.last_verified_at
       FROM shops
       JOIN cities ON cities.id = shops.city_id
       ORDER BY shops.overall_score DESC
       LIMIT 300`
    )
    .all();
}

export function toggleFeatured(shopId: string) {
  ensureAppData();
  const db = getDb();
  db.prepare(
    `UPDATE shops
     SET editorial_featured = CASE WHEN editorial_featured = 1 THEN 0 ELSE 1 END,
         updated_at = @updatedAt
     WHERE id = @id`
  ).run({ id: shopId, updatedAt: nowIso() });
  recalculateRankings("featured toggle");
}

export function getAdminReviewQueue() {
  ensureAppData();
  const db = getDb();
  return db
    .prepare(
      `SELECT reviews.id, reviews.title, reviews.body, reviews.rating, reviews.is_hidden, reviews.created_at,
              users.name AS user_name, shops.name AS shop_name, cities.name AS city_name,
              (SELECT COUNT(*) FROM review_flags WHERE review_flags.review_id = reviews.id AND review_flags.resolved = 0) AS active_flags
       FROM reviews
       JOIN users ON users.id = reviews.user_id
       JOIN shops ON shops.id = reviews.shop_id
       JOIN cities ON cities.id = shops.city_id
       ORDER BY active_flags DESC, reviews.created_at DESC
       LIMIT 200`
    )
    .all();
}

export function moderateReview(reviewId: string, hide: boolean) {
  ensureAppData();
  const db = getDb();
  db.prepare("UPDATE reviews SET is_hidden = ?, updated_at = ? WHERE id = ?").run(hide ? 1 : 0, nowIso(), reviewId);
  db.prepare("UPDATE review_flags SET resolved = 1 WHERE review_id = ?").run(reviewId);
  recalculateRankings("review moderation");
}

export function getAdminSources() {
  ensureAppData();
  const db = getDb();
  return db
    .prepare(
      `SELECT editorial_sources.id, editorial_sources.title, editorial_sources.publication, editorial_sources.url,
              editorial_sources.credibility_weight, editorial_sources.published_at, cities.name AS city_name,
              COUNT(source_mentions.id) AS mention_count
       FROM editorial_sources
       JOIN cities ON cities.id = editorial_sources.city_id
       LEFT JOIN source_mentions ON source_mentions.source_id = editorial_sources.id
       GROUP BY editorial_sources.id
       ORDER BY editorial_sources.published_at DESC`
    )
    .all();
}

export function getAdminDuplicates() {
  ensureAppData();
  const db = getDb();
  return db
    .prepare(
      `SELECT duplicate_candidates.id, duplicate_candidates.confidence_score, duplicate_candidates.reason_summary,
              duplicate_candidates.status, a.id AS shop_a_id, a.name AS shop_a_name, a.address_line1 AS shop_a_address,
              a.review_count AS shop_a_reviews, a.overall_score AS shop_a_score, b.id AS shop_b_id,
              b.name AS shop_b_name, b.address_line1 AS shop_b_address, b.review_count AS shop_b_reviews,
              b.overall_score AS shop_b_score, c.name AS city_name
       FROM duplicate_candidates
       JOIN shops a ON a.id = duplicate_candidates.shop_a_id
       JOIN shops b ON b.id = duplicate_candidates.shop_b_id
       JOIN cities c ON c.id = a.city_id
       ORDER BY duplicate_candidates.status = 'OPEN' DESC, duplicate_candidates.confidence_score DESC
       LIMIT 200`
    )
    .all();
}

export function dismissDuplicate(candidateId: string) {
  ensureAppData();
  const db = getDb();
  db.prepare("UPDATE duplicate_candidates SET status = 'DISMISSED', updated_at = ? WHERE id = ?").run(nowIso(), candidateId);
}

function moveEdges(fromShopId: string, toShopId: string) {
  const db = getDb();
  const reviews = db.prepare("SELECT id, user_id FROM reviews WHERE shop_id = ?").all(fromShopId) as Array<{ id: string; user_id: string }>;
  for (const review of reviews) {
    const existing = db.prepare("SELECT id FROM reviews WHERE shop_id = ? AND user_id = ?").get(toShopId, review.user_id) as
      | { id: string }
      | undefined;
    if (existing) {
      db.prepare("DELETE FROM review_flags WHERE review_id = ?").run(review.id);
      db.prepare("DELETE FROM reviews WHERE id = ?").run(review.id);
    } else {
      db.prepare("UPDATE reviews SET shop_id = ? WHERE id = ?").run(toShopId, review.id);
    }
  }

  const favorites = db.prepare("SELECT id, user_id FROM favorites WHERE shop_id = ?").all(fromShopId) as Array<{ id: string; user_id: string }>;
  for (const favorite of favorites) {
    const existing = db.prepare("SELECT id FROM favorites WHERE shop_id = ? AND user_id = ?").get(toShopId, favorite.user_id) as
      | { id: string }
      | undefined;
    if (existing) db.prepare("DELETE FROM favorites WHERE id = ?").run(favorite.id);
    else db.prepare("UPDATE favorites SET shop_id = ? WHERE id = ?").run(toShopId, favorite.id);
  }

  db.prepare("DELETE FROM user_list_items WHERE shop_id = ? AND list_id IN (SELECT list_id FROM user_list_items WHERE shop_id = ?)").run(toShopId, fromShopId);
  db.prepare("UPDATE user_list_items SET shop_id = ? WHERE shop_id = ?").run(toShopId, fromShopId);
  db.prepare("UPDATE source_mentions SET shop_id = ?, matched = 1 WHERE shop_id = ?").run(toShopId, fromShopId);
}

export function mergeDuplicate(candidateId: string, performedById: string | null) {
  ensureAppData();
  const db = getDb();
  const candidate = db
    .prepare("SELECT id, shop_a_id, shop_b_id, status FROM duplicate_candidates WHERE id = ?")
    .get(candidateId) as { id: string; shop_a_id: string; shop_b_id: string; status: string } | undefined;
  if (!candidate || candidate.status !== "OPEN") return;

  const a = db.prepare("SELECT id, review_count, overall_score FROM shops WHERE id = ?").get(candidate.shop_a_id) as {
    id: string;
    review_count: number;
    overall_score: number;
  };
  const b = db.prepare("SELECT id, review_count, overall_score FROM shops WHERE id = ?").get(candidate.shop_b_id) as {
    id: string;
    review_count: number;
    overall_score: number;
  };
  const canonical = a.review_count + a.overall_score >= b.review_count + b.overall_score ? a.id : b.id;
  const merged = canonical === a.id ? b.id : a.id;

  const tx = db.transaction(() => {
    moveEdges(merged, canonical);
    db.prepare(
      `INSERT INTO merge_history (id, canonical_shop_id, merged_shop_id, notes, performed_by_id, created_at)
       VALUES (@id, @canonicalShopId, @mergedShopId, @notes, @performedById, @createdAt)`
    ).run({
      id: createId("merge"),
      canonicalShopId: canonical,
      mergedShopId: merged,
      notes: "Merged via duplicate queue",
      performedById,
      createdAt: nowIso(),
    });
    db.prepare("UPDATE duplicate_candidates SET status = 'MERGED', updated_at = ? WHERE id = ?").run(nowIso(), candidateId);
    db.prepare(
      `UPDATE duplicate_candidates
       SET status = 'DISMISSED', updated_at = @updatedAt
       WHERE status = 'OPEN' AND (shop_a_id = @merged OR shop_b_id = @merged)`
    ).run({ updatedAt: nowIso(), merged });
    db.prepare("DELETE FROM shops WHERE id = ?").run(merged);
  });
  tx();
  refreshDuplicateCandidates();
  recalculateRankings("duplicate merge");
}

export function getRankingInsights() {
  ensureAppData();
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT shops.id, shops.name, cities.name AS city_name, shops.overall_score, shops.avg_rating, shops.review_count,
              shops.editorial_score, shops.popularity_score, shops.recency_score, shops.source_confidence
       FROM shops
       JOIN cities ON cities.id = shops.city_id
       ORDER BY shops.overall_score DESC
       LIMIT 120`
    )
    .all();
  const snapshots = db
    .prepare(
      `SELECT ranking_snapshots.shop_id, ranking_snapshots.score_breakdown_json, ranking_snapshots.captured_at, shops.name AS shop_name
       FROM ranking_snapshots
       JOIN shops ON shops.id = ranking_snapshots.shop_id
       ORDER BY ranking_snapshots.captured_at DESC
       LIMIT 12`
    )
    .all() as Array<{ shop_id: string; score_breakdown_json: string; captured_at: string; shop_name: string }>;
  return {
    rows,
    snapshots: snapshots.map((snapshot) => ({
      ...snapshot,
      score_breakdown: parseJson<Record<string, number | string>>(snapshot.score_breakdown_json, {}),
    })),
  };
}

export function getRecentActivity() {
  ensureAppData();
  const db = getDb();
  const imports = db
    .prepare(
      `SELECT 'import' AS kind, source_name AS label, status AS detail, started_at AS at
       FROM import_jobs
       ORDER BY started_at DESC
       LIMIT 5`
    )
    .all() as Array<{ kind: string; label: string; detail: string; at: string }>;
  const merges = db
    .prepare(
      `SELECT 'merge' AS kind, shops.name AS label, 'duplicate merge completed' AS detail, merge_history.created_at AS at
       FROM merge_history
       JOIN shops ON shops.id = merge_history.canonical_shop_id
       ORDER BY merge_history.created_at DESC
       LIMIT 5`
    )
    .all() as Array<{ kind: string; label: string; detail: string; at: string }>;
  const rankings = db
    .prepare(
      `SELECT 'ranking' AS kind, shops.name AS label, 'rank snapshot updated' AS detail, ranking_snapshots.captured_at AS at
       FROM ranking_snapshots
       JOIN shops ON shops.id = ranking_snapshots.shop_id
       ORDER BY ranking_snapshots.captured_at DESC
       LIMIT 5`
    )
    .all() as Array<{ kind: string; label: string; detail: string; at: string }>;

  return [...imports, ...merges, ...rankings]
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, 10)
    .map((item) => ({ ...item, ago: formatDistanceToNow(new Date(item.at), { addSuffix: true }) }));
}

