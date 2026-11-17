import { mysqlTable, varchar, int, timestamp, mysqlEnum} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
    id: int("id").autoincrement().primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    password: varchar("password", { length: 255 }).notNull(),
    role: mysqlEnum("role", ["admin", "barber", "customer"]).notNull().default("customer"),
    phone: varchar("phone", { length: 20 }),
    createAt: timestamp("created_at").defaultNow().notNull(),
    updateAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});