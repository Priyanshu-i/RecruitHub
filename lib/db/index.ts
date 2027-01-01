import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

const globalForDb = globalThis as unknown as { __rhPool?: Pool }

export const pool =
  globalForDb.__rhPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
  })

globalForDb.__rhPool = pool

export const db = drizzle(pool, { schema })
