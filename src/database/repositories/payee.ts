import { db } from "..";
import { NewPayee, Payee, payees } from "../schemas/payee";
import {desc}  from "drizzle-orm"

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

  getAllPayeesQuery(){
    return db.select().from(payees).orderBy(desc(payees.updatedAt))
  }
};
