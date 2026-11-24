import { mysqlTable, int, varchar, timestamp, mysqlEnum, text } from "drizzle-orm/mysql-core";
import { users } from "./users";
import { services } from "./services";

export const bookings = mysqlTable("bookings", {
  id: int("id").autoincrement().primaryKey(),
  customerId: int("customer_id").notNull().references(() => users.id),
  barberId: int("barber_id").notNull().references(() => users.id),
  serviceId: int("service_id").notNull().references(() => services.id),
  bookingDate: timestamp("booking_date").notNull(),
  totalPrice: int("total_price").notNull(),
  paymentMethod: mysqlEnum("payment_method", ["cash", "transfer"]).notNull(),
  status: mysqlEnum("status", [
    "pending", "confirmed", "rejected", "in_progress", "completed", "cancelled"
  ]).notNull().default("pending"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});