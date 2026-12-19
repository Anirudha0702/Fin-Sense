import { CATEGORY, PAYMENT_METHODS } from "@/constants/enums";
import {
  integer,
  sqliteTable,
  text,
  index,
} from "drizzle-orm/sqlite-core";

export const transactions = sqliteTable(
  "transactions",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),

    title: text("title").notNull(),
    description: text("description"),

    // 100.50 INR = 10050 paise
    amount: integer("amount").notNull(),

    currency: text("currency").notNull().default("INR"),

    paymentMethod: text("payment_method", {
      enum: PAYMENT_METHODS,
    })
      .notNull()
      .default("upi"),

    // Optional: populated for UPI transactions
    upiId: text("upi_id"),

    category: text("category", {
      enum: CATEGORY,
    })
      .notNull()
      .default("bills"),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .$defaultFn(() => new Date())
      .notNull(),

    updatedAt: integer("updated_at", {
      mode: "timestamp_ms",
    })
      .$defaultFn(() => new Date())
      .notNull(),
  },
  (table) => [
    index("transaction_upi_id_idx").on(table.upiId),
  ]
);

export type TransactionCursor = {
  id: number;
  createdAt: Date;
};
export type TransactionPaginationInput = {
  limit?: number;
  cursor?: TransactionCursor | null;
};
export type TransactionPaginationResponse = {
  data: Transaction[];
  nextCursor: TransactionCursor | null;
  hasMore: boolean;
};

export type Transaction = typeof transactions.$inferSelect;
export type NewTransaction = typeof transactions.$inferInsert;