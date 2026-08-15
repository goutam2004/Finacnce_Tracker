import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { API } from "../App";
import {
  Plus,
  Upload,
  Trash,
  Scan,
  CalendarBlank,
  Eye,
  PencilSimple,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredExpenses, setFilteredExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isScanOpen, setIsScanOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [paymentMode, setPaymentMode] = useState("UPI");
  const [wallets, setWallets] = useState([]);
  const [walletId, setWalletId] = useState("");
  const [notes, setNotes] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [editDescription, setEditDescription] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editPaymentMode, setEditPaymentMode] = useState("");
  const [editWalletId, setEditWalletId] = useState("");
  const [scanning, setScanning] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("all");
  const fileInputRef = useRef(null);

  const categories = [
    "Food",
    "Transport",
    "Shopping",
    "Bills",
    "Entertainment",
    "Health",
    "Education",
    "Investment",
    "Other",
  ];

  useEffect(() => {
    fetchExpenses();
    fetchWallets();
  }, []);

  useEffect(() => {
    if (selectedMonth === "all") {
      setFilteredExpenses(expenses);
    } else {
      const [year, month] = selectedMonth.split("-");

      const filtered = expenses.filter((exp) => {
        const expDate = new Date(exp.date);

        return (
          expDate.getFullYear() === Number(year) &&
          expDate.getMonth() + 1 === Number(month)
        );
      });

      setFilteredExpenses(filtered);
    }
  }, [selectedMonth, expenses]);

  const getMonthOptions = () => {
    const months = [];
    const now = new Date();
    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const monthName = date.toLocaleString("default", {
        month: "long",
        year: "numeric",
      });
      months.push({ value: `${year}-${month}`, label: monthName });
    }
    return months;
  };

  const fetchExpenses = async () => {
    try {
      const response = await axios.get(`${API}/expenses`);
      setExpenses(response.data);
    } catch (error) {
      console.error("Error fetching expenses:", error);
      toast.error("Failed to fetch expenses");
    } finally {
      setLoading(false);
    }
  };

  const fetchWallets = async () => {
    try {
      const response = await axios.get(`${API}/wallets`);
      setWallets(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const getPaymentModeFromWallet = (type) => {
    switch (type) {
      case "Cash":
        return "Cash";

      case "UPI":
        return "UPI";

      case "Credit Card":
        return "Card";

      case "Bank":
      default:
        return "Bank";
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();

    if (!description || !amount || !walletId) {
      toast.error("Please fill all required fields");
      return;
    }

    try {
      await axios.post(`${API}/expenses`, {
        description,
        amount: parseFloat(amount),
        category: category || null,
        payment_mode: paymentMode,
        wallet_id: walletId,
        notes,
      });

      toast.success("Expense added successfully!");

      fetchExpenses();

      // Reset form
      setDescription("");
      setAmount("");
      setCategory("");
      setPaymentMode("UPI");
      setWalletId("");
      setNotes("");

      setIsAddOpen(false);
    } catch (error) {
      console.error(error);

      toast.error(error.response?.data?.detail || "Failed to add expense");
    }
  };
  const handleScanBill = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setScanning(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(`${API}/expenses/scan`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setDescription(response.data.description || "");
      setAmount(response.data.amount?.toString() || "");
      setCategory(response.data.category || "");

      toast.success("Bill scanned successfully!");
      setIsScanOpen(false);
      setNotes("");
      setIsAddOpen(true);
    } catch (error) {
      console.error("Error scanning bill:", error);
      toast.error("Failed to scan bill. Please try again.");
    } finally {
      setScanning(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };
  const handleEditClick = (expense) => {
    setEditingExpense(expense);

    setEditDescription(expense.description || "");
    setEditAmount(expense.amount || "");
    setEditCategory(expense.category || "");
    setEditPaymentMode(expense.payment_mode || "UPI");
    setEditNotes(expense.notes || "");
    setEditWalletId(expense.wallet_id || "");

    setIsEditOpen(true);
  };

  const handleViewExpense = (expense) => {
    setSelectedExpense(expense);
    setIsDetailsOpen(true);
  };

  const handleUpdateExpense = async () => {
    try {
      await axios.put(`${API}/expenses/${editingExpense.id}`, {
        description: editDescription,
        amount: parseFloat(editAmount),
        category: editCategory,
        payment_mode: editPaymentMode,
        wallet_id: editWalletId,
        notes: editNotes,
      });

      toast.success("Expense Updated");

      setIsEditOpen(false);

      fetchExpenses();
      fetchWallets();
    } catch (error) {
      console.error(error);

      toast.error("Update Failed");
    }
  };
  const handleDeleteExpense = async (id) => {
    try {
      await axios.delete(`${API}/expenses/${id}`);
      toast.success("Expense deleted");
      fetchExpenses();
    } catch (error) {
      console.error("Error deleting expense:", error);
      toast.error("Failed to delete expense");
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  const totalTransactions = expenses.length;

  const averageExpense =
    totalTransactions > 0 ? totalSpent / totalTransactions : 0;

  // Top Category
  const categoryTotals = {};

  expenses.forEach((expense) => {
    categoryTotals[expense.category] =
      (categoryTotals[expense.category] || 0) + expense.amount;
  });

  const topCategory =
    Object.keys(categoryTotals).length > 0
      ? Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0][0]
      : "-";

  // const totalExpenses = filteredExpenses.reduce(
  //   (sum, exp) => sum + exp.amount,
  //   0,
  // );

  const getCategoryColor = (category) => {
    switch (category?.toLowerCase()) {
      case "food":
        return "bg-green-100 text-green-700";

      case "shopping":
        return "bg-blue-100 text-blue-700";

      case "travel":
        return "bg-orange-100 text-orange-700";

      case "bills":
        return "bg-red-100 text-red-700";

      case "health":
        return "bg-purple-100 text-purple-700";

      case "education":
        return "bg-indigo-100 text-indigo-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      data-testid="expenses-page"
    >
      <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-4xl sm:text-5xl tracking-tight font-light text-[#1A1D1A] mb-2 font-['Work_Sans']">
            Expenses
          </h2>
          <p className="text-base leading-relaxed text-[#5C665D]">
            Total: {formatCurrency(totalSpent)}
          </p>
        </div>
        <div className="flex gap-3 flex-wrap items-center">
          <div className="flex items-center gap-2">
            <CalendarBlank size={20} className="text-[#5C665D]" />
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger
                className="w-[180px] border-[#E8EAE6] rounded-xl"
                data-testid="expense-month-filter"
              >
                <SelectValue placeholder="All Time" />
              </SelectTrigger>
              <SelectContent className="bg-white border-[#E8EAE6] rounded-xl">
                <SelectItem value="all">All Time</SelectItem>
                {getMonthOptions().map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Dialog open={isScanOpen} onOpenChange={setIsScanOpen}>
            <DialogTrigger asChild>
              <Button
                data-testid="scan-bill-button"
                className="bg-[#D4A373] hover:bg-[#C89363] text-white rounded-xl px-4 py-2 flex items-center gap-2"
              >
                <Upload size={20} weight="bold" />
                Scan Bill
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white border-[#E8EAE6] rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-medium text-[#1A1D1A] font-['Work_Sans']">
                  Scan Bill
                </DialogTitle>
              </DialogHeader>
              <div className="py-8">
                <div className="border-2 border-dashed border-[#E8EAE6] rounded-2xl p-8 text-center hover:border-[#2B5A41] transition-colors">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleScanBill}
                    className="hidden"
                    id="bill-upload"
                    data-testid="bill-upload-input"
                  />
                  <label htmlFor="bill-upload" className="cursor-pointer">
                    <Scan size={48} className="mx-auto mb-4 text-[#2B5A41]" />
                    <p className="text-[#1A1D1A] font-medium mb-2">
                      {scanning ? "Scanning..." : "Click to upload bill image"}
                    </p>
                    <p className="text-sm text-[#5C665D]">
                      PNG, JPG, WEBP up to 10MB
                    </p>
                  </label>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog
            open={isAddOpen}
            onOpenChange={(open) => {
              setIsAddOpen(open);

              if (open) {
                setDescription("");
                setAmount("");
                setCategory("");
                setPaymentMode("UPI");
                setNotes("");
              }
            }}
          >
            <DialogTrigger asChild>
              <Button
                data-testid="add-expense-button"
                className="bg-[#2B5A41] hover:bg-[#224A35] text-white rounded-xl px-4 py-2 flex items-center gap-2"
              >
                <Plus size={20} weight="bold" />
                Add Expense
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white border-[#E8EAE6] rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-medium text-[#1A1D1A] font-['Work_Sans']">
                  Add Expense
                </DialogTitle>
              </DialogHeader>
              <form
                onSubmit={handleAddExpense}
                className="space-y-4"
                data-testid="add-expense-form"
              >
                <div>
                  <Label
                    htmlFor="description"
                    className="text-sm font-medium text-[#1A1D1A] mb-2 block"
                  >
                    Description *
                  </Label>
                  <Input
                    id="description"
                    data-testid="expense-description-input"
                    placeholder="e.g., 500 - Zomato"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="border-[#E8EAE6] rounded-xl"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Notes
                  </label>

                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Additional details..."
                    rows={3}
                    className="w-full border border-[#E8EAE6] rounded-xl p-3"
                  />
                </div>
                <div>
                  <Label
                    htmlFor="amount"
                    className="text-sm font-medium text-[#1A1D1A] mb-2 block"
                  >
                    Amount (₹) *
                  </Label>
                  <Input
                    id="amount"
                    data-testid="expense-amount-input"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="border-[#E8EAE6] rounded-xl"
                    required
                  />
                </div>
                <div>
                  <Label
                    htmlFor="category"
                    className="text-sm font-medium text-[#1A1D1A] mb-2 block"
                  >
                    Category (Auto-detected if not selected)
                  </Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger
                      className="border-[#E8EAE6] rounded-xl"
                      data-testid="expense-category-select"
                    >
                      <SelectValue placeholder="Auto-categorize" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-[#E8EAE6] rounded-xl">
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {/* <div>
                  <label className="block mb-2 font-medium">
                    Payment Mode *
                  </label>

                  <div>
                    <Label>Notes</Label>

                  </div>

                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="w-full h-12 px-4 border border-[#E8EAE6] rounded-xl"
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="Net Banking">Net Banking</option>
                    <option value="Wallet">Wallet</option>
                  </select>
                </div> */}

                <div className="space-y-2">
                  <Label>Pay From *</Label>

                  <Select
                    value={walletId}
                    onValueChange={(value) => {
                      setWalletId(value);

                      const wallet = wallets.find((w) => w.id === value);

                      if (wallet) {
                        setPaymentMode(getPaymentModeFromWallet(wallet.type));
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Wallet" />
                    </SelectTrigger>

                    <SelectContent>
                      {wallets.map((wallet) => (
                        <SelectItem key={wallet.id} value={wallet.id}>
                          {wallet.name} ({wallet.type}) • Balance ₹
                          {wallet.balance.toLocaleString()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {walletId && (
                    <p className="text-xs text-green-600">
                      Payment Mode: {paymentMode}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  data-testid="submit-expense-button"
                  className="w-full bg-[#2B5A41] hover:bg-[#224A35] text-white rounded-xl py-2"
                >
                  Add Expense
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="stat-card">
          <p className="text-sm text-[#5C665D]">Total Spent</p>
          <p className="text-2xl font-semibold text-[#1A1D1A]">
            {formatCurrency(totalSpent)}
          </p>
        </div>

        <div className="stat-card">
          <p className="text-sm text-[#5C665D]">Transactions</p>
          <p className="text-2xl font-semibold text-[#1A1D1A]">
            {totalTransactions}
          </p>
        </div>

        <div className="stat-card">
          <p className="text-sm text-[#5C665D]">Avg Expense</p>
          <p className="text-2xl font-semibold text-[#1A1D1A]">
            {formatCurrency(averageExpense)}
          </p>
        </div>

        <div className="stat-card">
          <p className="text-sm text-[#5C665D]">Top Category</p>
          <p className="text-2xl font-semibold text-[#1A1D1A]">{topCategory}</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-96">
          <div className="text-[#5C665D]">Loading...</div>
        </div>
      ) : filteredExpenses.length === 0 ? (
        <div
          className="stat-card h-96 flex flex-col items-center justify-center"
          data-testid="empty-expenses-state"
        >
          <img
            src="https://images.unsplash.com/photo-1654263736203-a289f57c0d82?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NTJ8MHwxfHNlYXJjaHwyfHxyZWNlaXB0JTIwc2Nhbm5pbmd8ZW58MHx8fHwxNzc0OTU4ODAyfDA&ixlib=rb-4.1.0&q=85"
            alt="No expenses"
            className="w-48 h-48 object-cover rounded-2xl mb-6 opacity-50"
          />
          <p className="text-lg text-[#1A1D1A] font-medium mb-2">
            No expenses {selectedMonth !== "all" ? "for this month" : "yet"}
          </p>
          <p className="text-[#5C665D] mb-6">
            Add your first expense or scan a bill to get started
          </p>
        </div>
      ) : (
        <div className="stat-card" data-testid="expenses-table">
          <div className="mb-4">
            <input
              type="text"
              placeholder="🔍 Search expense..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full md:w-80 h-11 px-4 border border-[#E8EAE6] rounded-xl"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#E8EAE6]">
                  <th className="py-3 px-4 text-left text-xs font-semibold tracking-widest text-[#5C665D] uppercase">
                    Date
                  </th>
                  <th className="text-left py-3 px-4 text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
                    Description
                  </th>
                  <th className="text-left py-3 px-4 text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
                    Category
                  </th>
                  <th className="text-left py-3 px-4 text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
                    Wallet
                  </th>
                  <th className="text-right py-3 px-4 text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
                    Mode
                  </th>
                  <th className="text-right py-3 px-4 text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
                    Amount
                  </th>
                  <th className="text-center py-3 px-4 text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
                    Details
                  </th>
                  <th className="text-right py-3 px-4 text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses
                  .filter((expense) =>
                    expense.description
                      ?.toLowerCase()
                      .includes(searchTerm.toLowerCase()),
                  )
                  .map((expense) => {
                    const wallet = wallets.find(
                      (w) => w.id === expense.wallet_id,
                    );

                    return (
                      <tr
                        key={expense.id}
                        className="border-b border-[#E8EAE6] hover:bg-[#F7F8F6] transition-colors"
                        data-testid={`expense-row-${expense.id}`}
                      >
                        <td className="py-3 px-4 whitespace-nowrap text-[#5C665D]">
                          {new Date(expense.date).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "2-digit",
                          })}
                        </td>
                        <td className="py-3 px-4 text-[#1A1D1A]">
                          {expense.description}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(
                              expense.category,
                            )}`}
                          >
                            {expense.category}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {wallet ? (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#E8ECE9] text-[#2B5A41]">
                              {wallet.name}
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="text-center">
                          <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#E8ECE9] text-[#2B5A41]">
                            {expense.payment_mode}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right text-[#1A1D1A] font-medium">
                          {formatCurrency(expense.amount)}
                        </td>
                        <td className="text-center">
                          <button
                            onClick={() => handleViewExpense(expense)}
                            className="text-[#2B5A41] hover:text-[#224A35]"
                          >
                            <Eye size={20} />
                          </button>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex justify-end gap-3">
                            <button
                              onClick={() => handleEditClick(expense)}
                              className="text-[#2B5A41] hover:text-[#224A35]"
                            >
                              <PencilSimple size={18} />
                            </button>

                            <button
                              onClick={() => handleDeleteExpense(expense.id)}
                              className="text-[#C86A58] hover:text-[#B85A48]"
                            >
                              <Trash size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="bg-white border-[#E8EAE6] rounded-2xl max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl font-medium">
              Expense Details
            </DialogTitle>
          </DialogHeader>

          {selectedExpense && (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-[#5C665D]">Description</p>

                <p className="font-medium text-[#1A1D1A]">
                  {selectedExpense.description}
                </p>
                {selectedExpense.notes && (
                  <div className="mt-4 bg-[#F7F8F6] p-4 rounded-xl">
                    <p className="text-sm text-[#5C665D] mb-1">Notes</p>

                    <p className="text-[#1A1D1A]">{selectedExpense.notes}</p>
                  </div>
                )}
              </div>

              <hr />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-[#5C665D]">Category</p>

                  <p>{selectedExpense.category}</p>
                </div>

                <div>
                  <p className="text-sm text-[#5C665D]">Payment Mode</p>

                  <p>{selectedExpense.payment_mode}</p>
                </div>

                <div>
                  <p className="text-sm text-[#5C665D]">Amount</p>

                  <p className="font-semibold">
                    {formatCurrency(selectedExpense.amount)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-[#5C665D]">Date</p>

                  <p>{new Date(selectedExpense.date).toLocaleDateString()}</p>
                </div>
              </div>

              <Button
                onClick={() => setIsDetailsOpen(false)}
                className="w-full bg-[#2B5A41]"
              >
                Close
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="bg-white border-[#E8EAE6] rounded-2xl">
          <DialogHeader>
            <DialogTitle>Edit Expense</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Description</Label>
              <Input
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
              />
            </div>

            <div>
              <Label>Amount</Label>
              <Input
                type="number"
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
              />
            </div>

            <div>
              <Label>Category</Label>

              <Select value={editCategory} onValueChange={setEditCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Pay From *</Label>

              <Select
                value={editWalletId}
                onValueChange={(value) => {
                  setEditWalletId(value);

                  const wallet = wallets.find((w) => w.id === value);

                  if (wallet) {
                    setEditPaymentMode(getPaymentModeFromWallet(wallet.type));
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Wallet" />
                </SelectTrigger>

                <SelectContent>
                  {wallets.map((wallet) => (
                    <SelectItem key={wallet.id} value={wallet.id}>
                      {wallet.name} • ₹{wallet.balance.toLocaleString()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {editWalletId && (
                <p className="text-xs text-green-600">
                  Payment Mode: {editPaymentMode}
                </p>
              )}
            </div>
            <div>
              <Label>Notes</Label>

              <textarea
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                rows={4}
                placeholder="Additional details..."
                className="w-full border border-[#E8EAE6] rounded-xl p-3"
              />
            </div>

            <Button
              onClick={handleUpdateExpense}
              className="w-full bg-[#2B5A41]"
            >
              Update Expense
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};

export default Expenses;
