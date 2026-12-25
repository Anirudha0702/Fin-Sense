import { payeeRepository } from "@/database/repositories/payee";
import { NewPayee, Payee } from "@/database/schemas/payee";

export type CreatePayeeInput = Omit<NewPayee, "id" | "created_at" | "updated_at">;

export const payeeService = {
  async createPayee(_payee: CreatePayeeInput): Promise<Payee> {
    
    return await payeeRepository.createPayee(_payee);
  },
  async updateDisplayName(id: number, displayName: string): Promise<Payee> {
    const trimmedName = displayName.trim();
    if (!trimmedName) throw new Error("Display name cannot be empty");
    return payeeRepository.updateDisplayName(id, trimmedName);
  },
  async deletePayee(id: number): Promise<void> {
    if (!Number.isInteger(id) || id <= 0) throw new Error("Invalid payee ID");
    await payeeRepository.deletePayee(id);
  },
  getAllPayeesQuery(){
    return payeeRepository.getAllPayeesQuery()
  }
};
