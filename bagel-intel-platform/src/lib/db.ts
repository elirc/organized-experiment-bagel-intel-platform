import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const dataDir = path.join(process.cwd(), "data");
const dbPath = path.join(dataDir, "bagel.db");

type GlobalDb = typeof globalThis & {
  __bagelDb?: Database.Database;
  __bagelSchemaReady?: boolean;
};

const globalDb = globalThis as GlobalDb;

function createSchema(db: Database.Database) {
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('USER', 'ADMIN')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS cities (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      state TEXT NOT NULL,
      description TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS shops (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description_short TEXT,
      description_long TEXT,
      city_id TEXT NOT NULL,
      neighborhood TEXT,
      address_line1 TEXT NOT NULL,
      address_line2 TEXT,
      state TEXT NOT NULL,
      zip TEXT,
      latitude REAL,
      longitude REAL,
      phone TEXT,
      website TEXT,
      instagram_url TEXT,
      price_range TEXT,
      dine_in INTEGER NOT NULL DEFAULT 1,
      takeout INTEGER NOT NULL DEFAULT 1,
      delivery INTEGER NOT NULL DEFAULT 0,
      open_now INTEGER NOT NULL DEFAULT 0,
      bagel_styles_json TEXT,
      specialties_json TEXT,
      photos_json TEXT,
      source_confidence REAL NOT NULL DEFAULT 0.5,
      source_count INTEGER NOT NULL DEFAULT 1,
      duplicate_flag INTEGER NOT NULL DEFAULT 0,
      last_verified_at TEXT,
      editorial_featured INTEGER NOT NULL DEFAULT 0,
      admin_notes TEXT,
      avg_rating REAL NOT NULL DEFAULT 0,
      review_count INTEGER NOT NULL DEFAULT 0,
      editorial_score REAL NOT NULL DEFAULT 0,
      popularity_score REAL NOT NULL DEFAULT 0,
      recency_score REAL NOT NULL DEFAULT 0,
      overall_score REAL NOT NULL DEFAULT 0,
      trending_score REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      shop_id TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      visit_date TEXT,
      is_hidden INTEGER NOT NULL DEFAULT 0,
      helpful_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
      UNIQUE(user_id, shop_id)
    );

    CREATE TABLE IF NOT EXISTS review_flags (
      id TEXT PRIMARY KEY,
      review_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      reason TEXT NOT NULL,
      resolved INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(review_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS favorites (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      shop_id TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('FAVORITE', 'WANT_TO_TRY')),
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
      UNIQUE(user_id, shop_id)
    );

    CREATE TABLE IF NOT EXISTS user_lists (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_list_items (
      id TEXT PRIMARY KEY,
      list_id TEXT NOT NULL,
      shop_id TEXT NOT NULL,
      notes TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (list_id) REFERENCES user_lists(id) ON DELETE CASCADE,
      FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
      UNIQUE(list_id, shop_id)
    );

    CREATE TABLE IF NOT EXISTS editorial_sources (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      publication TEXT NOT NULL,
      url TEXT NOT NULL,
      city_id TEXT NOT NULL,
      credibility_weight REAL NOT NULL,
      published_at TEXT NOT NULL,
      notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS source_mentions (
      id TEXT PRIMARY KEY,
      source_id TEXT NOT NULL,
      shop_id TEXT,
      extracted_name TEXT NOT NULL,
      confidence_score REAL NOT NULL,
      mention_context TEXT,
      matched INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (source_id) REFERENCES editorial_sources(id) ON DELETE CASCADE,
      FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS import_jobs (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      source_name TEXT NOT NULL,
      status TEXT NOT NULL,
      started_at TEXT NOT NULL,
      finished_at TEXT,
      total_records INTEGER NOT NULL DEFAULT 0,
      processed_records INTEGER NOT NULL DEFAULT 0,
      failed_records INTEGER NOT NULL DEFAULT 0,
      error_summary TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS import_records (
      id TEXT PRIMARY KEY,
      job_id TEXT NOT NULL,
      status TEXT NOT NULL,
      raw_data_json TEXT NOT NULL,
      normalized_data_json TEXT,
      error_message TEXT,
      potential_shop_id TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (job_id) REFERENCES import_jobs(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS duplicate_candidates (
      id TEXT PRIMARY KEY,
      shop_a_id TEXT NOT NULL,
      shop_b_id TEXT NOT NULL,
      confidence_score REAL NOT NULL,
      reason_summary TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'OPEN',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (shop_a_id) REFERENCES shops(id) ON DELETE CASCADE,
      FOREIGN KEY (shop_b_id) REFERENCES shops(id) ON DELETE CASCADE,
      UNIQUE(shop_a_id, shop_b_id)
    );

    CREATE TABLE IF NOT EXISTS merge_history (
      id TEXT PRIMARY KEY,
      canonical_shop_id TEXT NOT NULL,
      merged_shop_id TEXT NOT NULL,
      notes TEXT,
      performed_by_id TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (canonical_shop_id) REFERENCES shops(id) ON DELETE CASCADE,
      FOREIGN KEY (merged_shop_id) REFERENCES shops(id) ON DELETE CASCADE,
      FOREIGN KEY (performed_by_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS ranking_snapshots (
      id TEXT PRIMARY KEY,
      shop_id TEXT NOT NULL,
      score_breakdown_json TEXT NOT NULL,
      overall_score REAL NOT NULL,
      captured_at TEXT NOT NULL,
      FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_shops_city_score ON shops(city_id, overall_score DESC);
    CREATE INDEX IF NOT EXISTS idx_shops_city_rating ON shops(city_id, avg_rating DESC);
    CREATE INDEX IF NOT EXISTS idx_shops_name ON shops(name);
    CREATE INDEX IF NOT EXISTS idx_reviews_shop_created ON reviews(shop_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_duplicate_status ON duplicate_candidates(status, confidence_score DESC);
    CREATE INDEX IF NOT EXISTS idx_import_jobs_status ON import_jobs(status, started_at DESC);
    CREATE INDEX IF NOT EXISTS idx_review_flags_resolved ON review_flags(resolved, created_at DESC);
  `);
}

export function getDb() {
  if (!globalDb.__bagelDb) {
    fs.mkdirSync(dataDir, { recursive: true });
    globalDb.__bagelDb = new Database(dbPath);
  }

  if (!globalDb.__bagelSchemaReady) {
    createSchema(globalDb.__bagelDb);
    globalDb.__bagelSchemaReady = true;
  }

  return globalDb.__bagelDb;
}

export type DB = ReturnType<typeof getDb>;

