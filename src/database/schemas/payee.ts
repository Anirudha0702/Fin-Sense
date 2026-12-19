import {
  integer,
  sqliteTable,
  text,
  index,
} from "drizzle-orm/sqlite-core";

export const payees = sqliteTable(
  "payees",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),

    name: text("name").notNull(),

    displayName:text("display_name"),

    type: text("type", {
      enum: ["person", "business"],
    })
      .notNull()
      .default("person"),

    upiId: text("upi_id").notNull().unique(),

    phone: text("phone"),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .$defaultFn(() => new Date())
      .notNull(),

    updatedAt: integer("updated_at", {
      mode: "timestamp_ms",
    })
      .$defaultFn(() => new Date())
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("payee_upi_id_idx").on(table.upiId),
  ]
);

export type Payee = typeof payees.$inferSelect;
export type NewPayee = typeof payees.$inferInsert;