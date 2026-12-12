import { budgetRepository } from "@/database/repositories/budget";
import { Budget } from "@/database/schemas";
import { useEffect, useState } from "react";

export const useBudget = () => {
  const [budget, setBudget] = useState<Budget | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchBudget = async () => {
    setLoading(true);
    try {
      const res = await budgetRepository.getMostRecentBudget();
      setBudget(res);
    } catch (error) {
      console.error("Failed to fetch budget:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudget();
  }, []);

  return { budget, loading, refetch: fetchBudget };
}