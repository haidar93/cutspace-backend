import { mysqlTable, int, text, varchar, timestamp } from "drizzle-orm/mysql-core";
import { users } from "./users";

export const barbers = mysqlTable("barbers", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  bio: text("bio"),
  photoUrl: varchar("photo_url", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});