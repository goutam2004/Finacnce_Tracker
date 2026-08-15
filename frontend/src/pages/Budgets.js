import { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { API } from "../App";
import { Plus, Target, WarningCircle, CheckCircle } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState("");

  const categories = ["Food", "Transport", "Shopping", "Bills", "Entertainment", "Health", "Education", "Investment", "Other"];

  useEffect(() => {
    fetchBudgets();
  }, []);

  const fetchBudgets = async () => {
    try {
      const response = await axios.get(`${API}/budgets`);
      setBudgets(response.data);
    } catch (error) {
      console.error("Error fetching budgets:", error);
      toast.error("Failed to fetch budgets");
    } finally {
      setLoading(false);
    }
  };

  const handleAddBudget = async (e) => {
    e.preventDefault();
    if (!category || !limit) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      await axios.post(`${API}/budgets`, {
        category,
        limit: parseFloat(limit),
      });
      toast.success("Budget created successfully!");
      setCategory("");
      setLimit("");
      setIsAddOpen(false);
      fetchBudgets();
    } catch (error) {
      console.error("Error creating budget:", error);
      toast.error("Failed to create budget");
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  const getBudgetStatus = (spent, limit) => {
    const percentage = (spent / limit) * 100;
    if (percentage >= 100) return { label: "Over Budget", color: "#C86A58", icon: WarningCircle };
    if (percentage >= 80) return { label: "Warning", color: "#D4A373", icon: WarningCircle };
    return { label: "On Track", color: "#4D7C5D", icon: CheckCircle };
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} data-testid="budgets-page">
      <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-4xl sm:text-5xl tracking-tight font-light text-[#1A1D1A] mb-2 font-['Work_Sans']">Budget Management</h2>
          <p className="text-base leading-relaxed text-[#5C665D]">Set spending limits for categories</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button data-testid="add-budget-button" className="bg-[#2B5A41] hover:bg-[#224A35] text-white rounded-xl px-4 py-2 flex items-center gap-2">
              <Plus size={20} weight="bold" />
              Set Budget
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-white border-[#E8EAE6] rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-medium text-[#1A1D1A] font-['Work_Sans']">Set Budget</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddBudget} className="space-y-4" data-testid="add-budget-form">
              <div>
                <Label htmlFor="budget-category" className="text-sm font-medium text-[#1A1D1A] mb-2 block">Category *</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="border-[#E8EAE6] rounded-xl" data-testid="budget-category-select">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-[#E8EAE6] rounded-xl">
                    {categories.map((cat) => (<SelectItem key={cat} value={cat}>{cat}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="budget-limit" className="text-sm font-medium text-[#1A1D1A] mb-2 block">Monthly Limit (₹) *</Label>
                <Input id="budget-limit" data-testid="budget-limit-input" type="number" step="0.01" placeholder="0.00" value={limit} onChange={(e) => setLimit(e.target.value)} className="border-[#E8EAE6] rounded-xl" required />
              </div>
              <Button type="submit" data-testid="submit-budget-button" className="w-full bg-[#2B5A41] hover:bg-[#224A35] text-white rounded-xl py-2">Set Budget</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-96"><div className="text-[#5C665D]">Loading...</div></div>
      ) : budgets.length === 0 ? (
        <div className="stat-card h-96 flex flex-col items-center justify-center" data-testid="empty-budgets-state">
          <Target size={96} className="text-[#E8EAE6] mb-6" />
          <p className="text-lg text-[#1A1D1A] font-medium mb-2">No budgets set</p>
          <p className="text-[#5C665D] mb-6">Set your first budget to track spending limits</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {budgets.map((budget) => {
            const percentage = (budget.spent / budget.limit) * 100;
            const status = getBudgetStatus(budget.spent, budget.limit);
            const StatusIcon = status.icon;
            return (
              <div key={budget.id} className="stat-card" data-testid={`budget-card-${budget.category.toLowerCase()}`}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-medium text-[#1A1D1A] mb-1">{budget.category}</h3>
                    <div className="flex items-center gap-2">
                      <StatusIcon size={16} weight="fill" style={{ color: status.color }} />
                      <span className="text-sm font-medium" style={{ color: status.color }}>{status.label}</span>
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-[#E8ECE9] flex items-center justify-center">
                    <Target size={24} className="text-[#2B5A41]" />
                  </div>
                </div>
                <div className="mb-4">
                  <div className="flex justify-between items-baseline mb-2">
                    <span className="text-2xl font-medium text-[#1A1D1A]">{formatCurrency(budget.spent)}</span>
                    <span className="text-sm text-[#5C665D]">of {formatCurrency(budget.limit)}</span>
                  </div>
                  <div className="w-full bg-[#E8EAE6] rounded-full h-3">
                    <div className="h-3 rounded-full transition-all duration-300" style={{ width: `${Math.min(percentage, 100)}%`, backgroundColor: status.color }} />
                  </div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#5C665D]">{percentage.toFixed(1)}% used</span>
                  <span className="text-[#5C665D]">{formatCurrency(budget.limit - budget.spent)} remaining</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default Budgets;
