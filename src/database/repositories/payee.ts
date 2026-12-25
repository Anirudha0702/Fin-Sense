import { db } from "..";
import { NewPayee, Payee, payees } from "../schemas/payee";
import { desc, eq } from "drizzle-orm";

export const payeeRepository = {
  async createPayee(newPayee: NewPayee): Promise<Payee> {
    const [res] = await db
      .insert(payees)
      .values(newPayee)
      .onConflictDoUpdate({
        target: payees.upiId,
        set: {
          name: newPayee.name,
        },
      })
      .returning();

    if (!res) {
      throw new Error("Failed to reate payee");
    }
    return res;
  },

  async updateDisplayName(id: number, displayName: string): Promise<Payee> {
    const [payee] = await db
      .update(payees)
      .set({ displayName })
      .where(eq(payees.id, id))
      .returning();

    if (!payee) throw new Error("Payee not found");
    return payee;
  },

  async deletePayee(id: number): Promise<void> {
    const [deleted] = await db.delete(payees).where(eq(payees.id, id)).returning({ id: payees.id });
    if (!deleted) throw new Error("Payee not found");
  },

  getAllPayeesQuery(){
    return db.select().from(payees).orderBy(desc(payees.updatedAt))
  }
};
