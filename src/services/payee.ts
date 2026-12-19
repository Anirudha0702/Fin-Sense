import { payeeRepository } from "@/database/repositories/payee";
import { NewPayee, Payee } from "@/database/schemas/payee";

export type CreatePayeeInput = Omit<NewPayee, "id" | "created_at" | "updated_at">;

export const payeeService = {
  async createPayee(_payee: CreatePayeeInput): Promise<Payee> {
    
    return await payeeRepository.createPayee(_payee);
  },
  getAllPayeesQuery(){
    return payeeRepository.getAllPayeesQuery()
  }
};
