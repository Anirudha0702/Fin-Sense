import { transactionRepository } from "@/database/repositories/transaction";
import type {
  NewTransaction,
  Transaction,
  TransactionPaginationInput,
} from "@/database/schemas/transaction";
import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
export type AddTransactionInput = Omit<
  NewTransaction,
  "id" | "createdAt" | "updatedAt"
>;
type BackupTransaction = Omit<
  Transaction,
  "createdAt" | "updatedAt"
> & {
  createdAt: string;
  updatedAt: string;
};
type TransactionBackup = {
  app: string;
  version: number;
  exportedAt: string;
  transactions: BackupTransaction[];
};

export const transactionService = {
  async addTransaction(data: AddTransactionInput): Promise<Transaction> {
    if (!data.title.trim()) {
      throw new Error("Transaction title is required");
    }

    if (!Number.isFinite(data.amount) || data.amount <= 0) {
      throw new Error("Invalid transaction amount");
    }

    const amount = Math.round(data.amount * 100);

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      throw new Error("Invalid transaction amount");
    }

    return transactionRepository.addTransaction({
      ...data,
      title: data.title.trim(),
      description: data.description?.trim() || null,
      amount,
    });
  },
  getMonthlySpendingQuery(month: number, year: number, currency = "INR") {
    return transactionRepository.getMonthlySpendingQuery(month, year, currency);
  },
  async getTransactions({
    limit = 20,
    cursor = null,
  }: TransactionPaginationInput = {}) {
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new Error("Invalid pagination limit");
    }

    return transactionRepository.getTransactions({
      limit,
      cursor,
    });
  },
  async deleteTransaction(id: number) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error("Invalid transaction ID");
    }

    const deletedTransaction =
      await transactionRepository.deleteTransaction(id);

    if (!deletedTransaction) {
      throw new Error(
        "Transaction does not exist or its deletion period has expired.",
      );
    }

    return deletedTransaction;
  },

  async exportTransactions() {
    const records = await transactionRepository.getAllTransactions();

    const backup = {
      app: "fin-sense",
      version: 1,
      exportedAt: new Date().toISOString(),
      transactions: records,
    };

    const file = new File(Paths.cache, `fin-sense-backup-${Date.now()}.json`);

    file.create();

    await file.write(JSON.stringify(backup, null, 2));

    if (!(await Sharing.isAvailableAsync())) {
      throw new Error("File sharing is unavailable");
    }

    await Sharing.shareAsync(file.uri, {
      mimeType: "application/json",
      dialogTitle: "Export Transactions",
      UTI: "public.json",
    });

    return records.length;
  },

  async importTransactions() {
    const result = await DocumentPicker.getDocumentAsync({
      type: "application/json",
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (result.canceled) return null;

    const file = new File(result.assets[0].uri);

    const content = await file.text();

    const backup: TransactionBackup = JSON.parse(content);

    if (
      !backup ||
      backup.app !== "fin-sense" ||
      backup.version !== 1 ||
      !Array.isArray(backup.transactions)
    ) {
      throw new Error("Invalid Fin Sense backup file");
    }

    const records = backup.transactions.map((record) => {
      const createdAt = new Date(record.createdAt);
      const updatedAt = new Date(record.updatedAt);

      if (
        !Number.isSafeInteger(record.id) ||
        record.id <= 0 ||
        typeof record.title !== "string" ||
        !Number.isSafeInteger(record.amount) ||
        record.amount <= 0 ||
        Number.isNaN(createdAt.getTime()) ||
        Number.isNaN(updatedAt.getTime())
      ) {
        throw new Error("Invalid transaction in backup");
      }

      return {
        id: record.id,
        title: record.title,
        description: record.description,
        amount: record.amount,
        currency: record.currency,
        paymentMethod: record.paymentMethod,
        category: record.category,
        createdAt,
        updatedAt,
      };
    });

    await transactionRepository.importTransactions(records);

    return records.length;
  },
};
