import { mysqlTable, int, timestamp, mysqlEnum, varchar } from "drizzle-orm/mysql-core";
import { bookings } from "./bookings";

export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  bookingId: int("booking_id").notNull().unique().references(() => bookings.id, { onDelete: "cascade" }),
  amount: int("amount").notNull(),
  method: mysqlEnum("method", ["cash", "transfer"]).notNull(),
  status: mysqlEnum("status", ["unpaid", "paid"]).notNull().default("unpaid"),
  proofUrl: varchar("proof_url", { length: 255 }),
  paidAt: timestamp("paid_at"), 
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});