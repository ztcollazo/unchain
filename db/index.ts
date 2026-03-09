import "dotenv/config";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

/**
 * **Database**
 *
 * This is the SQLite database connector following the schema outlined in schema.ts
 */
export const db = drizzle(process.env.DB_FILE_NAME ?? "", { schema });
