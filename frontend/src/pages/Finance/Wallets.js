import { useEffect, useState } from "react";
import axios from "axios";
import { API } from "../../App";
import {
  Plus,
  X,
  Bank,
  Wallet as WalletIcon,
  CreditCard,
  DeviceMobile,
  Eye,
  PencilSimple,
  Trash,
  Star,
} from "@phosphor-icons/react";

import { ArrowCircleDown, ArrowCircleUp } from "@phosphor-icons/react";
import { Button } from "../../components/ui/button";
import { Label } from "../../components/ui/label";
import { toast } from "sonner";

const Wallets = () => {
  const [wallets, setWallets] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [walletName, setWalletName] = useState("");
  const [walletType, setWalletType] = useState("Bank");
  const [balance, setBalance] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [isDefault, setIsDefault] = useState(false);

  const [selectedWallet, setSelectedWallet] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [walletTransactions, setWalletTransactions] = useState([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);

  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [selectedWalletId, setSelectedWalletId] = useState("");
  const [incomeSource, setIncomeSource] = useState("Salary");
  const [incomeAmount, setIncomeAmount] = useState("");
  const [incomeDate, setIncomeDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [incomeDescription, setIncomeDescription] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState("Monthly");
  const [creditDay, setCreditDay] = useState(new Date().getDate());
  const [incomeList, setIncomeList] = useState([]);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [fromWalletId, setFromWalletId] = useState("");
  const [toWalletId, setToWalletId] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [transferNotes, setTransferNotes] = useState("");

  useEffect(() => {
    fetchWallets();
    fetchIncome();
  }, []);

  const fetchWallets = async () => {
    try {
      const response = await axios.get(`${API}/wallets`);
      setWallets(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchWalletTransactions = async (wallet) => {
    try {
      setLoadingTransactions(true);

      const response = await axios.get(
        `${API}/wallets/${wallet.id}/transactions`,
      );

      setSelectedWallet(wallet);

      setWalletTransactions(response.data);

      setShowViewModal(true);
    } catch (error) {
      console.error(error);

      toast.error("Failed to load wallet history");
    } finally {
      setLoadingTransactions(false);
    }
  };

  const totalIncome = walletTransactions
    .filter((t) => t.type === "Income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpense = walletTransactions
    .filter((t) => t.type === "Expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const cashFlow = totalIncome - totalExpense;

  const fetchIncome = async () => {
    try {
      const response = await axios.get(`${API}/income`);

      setIncomeList(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const totalBalance = wallets.reduce((sum, wallet) => sum + wallet.balance, 0);
  const handleCreateWallet = async () => {
    try {
      await axios.post(`${API}/wallets`, {
        name: walletName,
        type: walletType,
        balance: Number(balance),
        currency,
        is_default: isDefault,
      });

      setShowModal(false);

      setWalletName("");
      setWalletType("Bank");
      setBalance("");
      setCurrency("INR");
      setIsDefault(false);

      fetchWallets();
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteWallet = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this wallet?",
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`${API}/wallets/${id}`);

      fetchWallets();
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddIncome = async () => {
    try {
      await axios.post(`${API}/income`, {
        wallet_id: selectedWalletId,
        source: incomeSource,
        amount: Number(incomeAmount),
        description: incomeDescription,
        date: incomeDate,
        isRecurring,
        frequency,
        creditDay,
      });

      setShowIncomeModal(false);

      setSelectedWalletId("");
      setIncomeAmount("");
      setIncomeDescription("");
      setIncomeSource("Salary");
      setIsRecurring(false);

      fetchWallets();
      fetchIncome();
    } catch (error) {
      console.error(error);
    }
  };

  const handleTransfer = async () => {
    if (!fromWalletId || !toWalletId || !transferAmount) {
      toast.error("Please fill all required fields");
      return;
    }

    try {
      await axios.post(`${API}/transfers`, {
        from_wallet_id: fromWalletId,
        to_wallet_id: toWalletId,
        amount: Number(transferAmount),
        notes: transferNotes,
      });

      toast.success("Transfer completed");

      fetchWallets();

      // Reset
      setFromWalletId("");
      setToWalletId("");
      setTransferAmount("");
      setTransferNotes("");

      setShowTransferModal(false);
    } catch (error) {
      console.error(error);

      toast.error(error.response?.data?.detail || "Transfer failed");
    }
  };

  const handleDeleteIncome = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this income?",
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`${API}/income/${id}`);

      fetchWallets();
      fetchIncome();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        {/* <div>
          <h1 className="text-3xl font-bold text-[#1A1D1A]">Finance</h1>

          <p className="text-[#5C665D] mt-1">
            Manage your wallets, investments and liabilities
          </p>
        </div> */}
        {showModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center overflow-y-auto p-4 z-50">
            <div className="bg-white rounded-3xl w-full max-w-lg p-8">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold">Add Wallet</h2>

                <button onClick={() => setShowModal(false)}>
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="text-sm font-medium">Wallet Name</label>

                  <input
                    className="w-full mt-1.5 border rounded-lg px-3 py-2.5"
                    value={walletName}
                    onChange={(e) => setWalletName(e.target.value)}
                    placeholder="SBI Savings"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Wallet Type</label>

                  <select
                    className="w-full mt-1.5 border rounded-lg px-3 py-2.5"
                    value={walletType}
                    onChange={(e) => setWalletType(e.target.value)}
                  >
                    <option>Bank</option>
                    <option>Cash</option>
                    <option>UPI</option>
                    <option>Credit Card</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium">Opening Balance</label>

                  <input
                    type="number"
                    className="w-full mt-1.5 border rounded-lg px-3 py-2.5"
                    value={balance}
                    onChange={(e) => setBalance(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Currency</label>

                  <select
                    className="w-full mt-1.5 border rounded-lg px-3 py-2.5"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    <option>INR</option>
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isDefault}
                    onChange={(e) => setIsDefault(e.target.checked)}
                  />

                  <span>Set as Default Wallet</span>
                </div>

                <button
                  onClick={handleCreateWallet}
                  className="w-full bg-[#2B5A41] text-white py-3 rounded-xl font-semibold"
                >
                  Save Wallet
                </button>
              </div>
            </div>
          </div>
        )}

        {showIncomeModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl w-full max-w-sm p-5">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold">Add Income</h2>

                <button onClick={() => setShowIncomeModal(false)}>
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium">Wallet *</label>

                  <select
                    className="w-full mt-1.5 border rounded-lg px-3 py-2.5"
                    value={selectedWalletId}
                    onChange={(e) => setSelectedWalletId(e.target.value)}
                  >
                    <option value="">Select Wallet</option>

                    {wallets.map((wallet) => (
                      <option key={wallet.id} value={wallet.id}>
                        {wallet.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium">Income Source</label>

                  <select
                    className="w-full mt-1.5 border rounded-lg px-3 py-2.5"
                    value={incomeSource}
                    onChange={(e) => setIncomeSource(e.target.value)}
                  >
                    <option>Salary</option>
                    <option>Business</option>
                    <option>Freelancing</option>
                    <option>Bonus</option>
                    <option>Gift</option>
                    <option>Interest</option>
                    <option>Cashback</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium">Amount</label>

                  <input
                    type="number"
                    className="w-full mt-1.5 border rounded-lg px-3 py-2.5"
                    value={incomeAmount}
                    onChange={(e) => setIncomeAmount(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Salary Date</label>

                  <input
                    type="date"
                    className="w-full mt-1.5 border rounded-lg px-3 py-2.5"
                    value={incomeDate}
                    onChange={(e) => setIncomeDate(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">
                    Notes (optional)
                  </label>

                  <textarea
                    rows={2}
                    className="w-full mt-1.5 border rounded-lg px-3 py-2.5"
                    value={incomeDescription}
                    onChange={(e) => setIncomeDescription(e.target.value)}
                  />
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isRecurring}
                    onChange={(e) => setIsRecurring(e.target.checked)}
                  />

                  <span>Repeat every month</span>
                </div>

                {isRecurring && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-medium">Frequency</label>

                      <select
                        className="w-full mt-1.5 border rounded-lg px-3 py-2.5"
                        value={frequency}
                        onChange={(e) => setFrequency(e.target.value)}
                      >
                        <option>Monthly</option>
                        <option>Weekly</option>
                        <option>Yearly</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Salary Day</label>

                      <input
                        type="number"
                        min="1"
                        max="31"
                        placeholder="28"
                        className="w-full mt-1.5 border rounded-lg px-3 py-2.5"
                        value={creditDay}
                        onChange={(e) => setCreditDay(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                <button
                  onClick={handleAddIncome}
                  className="w-full bg-[#2B5A41] text-white py-2.5 rounded-lg font-medium"
                >
                  Save Income
                </button>
              </div>
            </div>
          </div>
        )}

        {showViewModal && selectedWallet && (
          <div className="fixed inset-0 bg-black/40 overflow-y-auto flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-3xl w-full max-w-3xl p-6 shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Wallet Details</h2>

                <button onClick={() => setShowViewModal(false)}>
                  <X size={22} />
                </button>
              </div>

              <div className="space-y-8">
                {/* Wallet Summary */}

                <div className="bg-[#F7F8F6] rounded-2xl py-6 px-6">
                  <h3 className="text-4xl font-bold text-[#1A1D1A]">
                    ₹{selectedWallet.balance.toLocaleString()}
                  </h3>
                  <h2 className="text-xl font-semibold text-[#1A1D1A] mb-2">
                    {selectedWallet.name}
                  </h2>
                  <p className="text-sm text-[#5C665D] mt-1">Current Balance</p>

                  <div className="mt-4 flex gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#E8ECE9] text-sm">
                      {selectedWallet.type}
                    </span>

                    <span className="px-3 py-1 rounded-full bg-[#E8ECE9] text-sm">
                      {selectedWallet.currency}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-green-50 rounded-2xl py-5 text-center shadow-sm">
                    <p className="text-sm text-green-700">Income</p>
                    <h3 className="text-xl font-bold text-green-700">
                      ₹{totalIncome.toLocaleString()}
                    </h3>
                  </div>

                  <div className="bg-red-50 rounded-xl p-4 text-center">
                    <p className="text-sm text-red-700">Expense</p>
                    <h3 className="text-xl font-bold text-red-700">
                      ₹{totalExpense.toLocaleString()}
                    </h3>
                  </div>

                  <div className="bg-blue-50 rounded-xl p-4 text-center">
                    <p className="text-sm text-blue-700">Cash Flow</p>
                    <h3 className="text-xl font-bold text-blue-700">
                      ₹{cashFlow.toLocaleString()}
                    </h3>
                  </div>
                </div>

                {/* Transaction History */}

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-lg">
                      Recent Transactions
                    </h3>

                    <span className="text-sm text-[#5C665D]">
                      {walletTransactions.length} Transactions
                    </span>
                  </div>

                  {loadingTransactions ? (
                    <div className="text-center py-8">Loading...</div>
                  ) : walletTransactions.length === 0 ? (
                    <div className="text-center py-8 text-[#5C665D]">
                      No transactions found
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-60 overflow-y-auto">
                      {walletTransactions.map((transaction) => (
                        <div
                          key={transaction.id}
                          className="flex justify-between items-center bg-white border border-[#E8EAE6] rounded-2xl px-5 py-4 hover:bg-[#F7F8F6] transition"
                        >
                          <div>
                            <div>
                              <p className="font-medium">{transaction.title}</p>

                              {transaction.description && (
                                <p className="text-sm text-[#5C665D]">
                                  {transaction.description}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-2 mt-1">
                              <p className="text-sm text-[#5C665D]">
                                {new Date(
                                  transaction.date,
                                ).toLocaleDateString()}
                              </p>

                              <span
                                className={`text-xs px-2 py-1 rounded-full ${
                                  transaction.type === "Income"
                                    ? "bg-green-100 text-green-700"
                                    : transaction.type === "Expense"
                                      ? "bg-red-100 text-red-700"
                                      : transaction.type === "Transfer In"
                                        ? "bg-blue-100 text-blue-700"
                                        : transaction.type === "Transfer Out"
                                          ? "bg-orange-100 text-orange-700"
                                          : transaction.type ===
                                              "Receivable Out"
                                            ? "bg-purple-100 text-purple-700"
                                            : "bg-gray-100 text-gray-700"
                                }`}
                              >
                                {transaction.type}
                              </span>
                            </div>
                          </div>

                          <div
                            className={`font-bold ${
                              transaction.type === "Income" ||
                              transaction.type === "Transfer In" ||
                              transaction.type === "Receivable In"
                                ? "text-green-600"
                                : "text-red-600"
                            }`}
                          >
                            {transaction.type === "Income" ||
                            transaction.type === "Transfer In" ||
                            transaction.type === "Receivable In"
                              ? "+"
                              : "-"}
                            ₹{transaction.amount.toLocaleString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={() => setShowViewModal(false)}
                className="mt-6 w-full bg-[#2B5A41] hover:bg-[#224A35] text-white py-2.5 rounded-xl transition"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {showTransferModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white rounded-3xl w-full max-w-md p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Transfer Money</h2>

                <button onClick={() => setShowTransferModal(false)}>
                  <X size={22} />
                </button>
              </div>

              <div className="space-y-5">
                {/* From Wallet */}

                <div>
                  <label className="font-medium">From Wallet</label>

                  <select
                    className="w-full mt-2 border rounded-xl p-3"
                    value={fromWalletId}
                    onChange={(e) => setFromWalletId(e.target.value)}
                  >
                    <option value="">Select Wallet</option>

                    {wallets.map((wallet) => (
                      <option key={wallet.id} value={wallet.id}>
                        {wallet.name} • ₹{wallet.balance.toLocaleString()}
                      </option>
                    ))}
                  </select>
                </div>

                {/* To Wallet */}

                <div>
                  <label className="font-medium">To Wallet</label>

                  <select
                    className="w-full mt-2 border rounded-xl p-3"
                    value={toWalletId}
                    onChange={(e) => setToWalletId(e.target.value)}
                  >
                    <option value="">Select Wallet</option>

                    {wallets.map((wallet) => (
                      <option key={wallet.id} value={wallet.id}>
                        {wallet.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Amount */}

                <div>
                  <label className="font-medium">Amount</label>

                  <input
                    type="number"
                    className="w-full mt-2 border rounded-xl p-3"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                  />
                </div>

                {/* Notes */}

                <div>
                  <label className="font-medium">Notes</label>

                  <textarea
                    rows={3}
                    className="w-full mt-2 border rounded-xl p-3"
                    value={transferNotes}
                    onChange={(e) => setTransferNotes(e.target.value)}
                  />
                </div>

                <button
                  onClick={handleTransfer}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold"
                >
                  Transfer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Wallet List */}

      <div className="bg-white rounded-2xl shadow">
        {/* Header */}
        <div className="border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Wallets</h2>

          <div className="flex gap-3">
            {/* Add Wallet */}
            <button
              onClick={() => setShowModal(true)}
              className="bg-slate-700 hover:bg-slate-800 text-white px-5 py-3 rounded-xl flex items-center gap-2 transition-all duration-200 shadow-sm"
            >
              <Plus size={20} />
              Add Wallet
            </button>

            {/* Add Income */}
            <button
              onClick={() => setShowIncomeModal(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl flex items-center gap-2 transition-all duration-200 shadow-sm"
            >
              <Plus size={20} />
              Add Income
            </button>

            {/* Transfer */}
            <button
              onClick={() => setShowTransferModal(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl flex items-center gap-2 transition-all duration-200 shadow-sm"
            >
              ⇄ Transfer
            </button>
          </div>
        </div>{" "}
        {/* <-- Close the header here */}
        {/* Wallet List */}
        <div className="divide-y">
          {wallets.length === 0 ? (
            <div className="p-10 text-center text-[#5C665D]">
              No wallets added yet.
            </div>
          ) : (
            wallets.map((wallet) => (
              <div
                key={wallet.id}
                className="flex items-center justify-between px-6 py-5 hover:bg-[#F7F8F6] transition"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#E8ECE9] flex items-center justify-center">
                    {wallet.type === "Bank" && <Bank size={24} />}

                    {wallet.type === "Cash" && <WalletIcon size={24} />}

                    {wallet.type === "UPI" && <DeviceMobile size={24} />}

                    {wallet.type === "Credit Card" && <CreditCard size={24} />}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{wallet.name}</h3>

                      {wallet.is_default && (
                        <Star
                          size={16}
                          weight="fill"
                          className="text-yellow-500"
                        />
                      )}
                    </div>

                    <p className="text-sm text-[#5C665D]">{wallet.type}</p>
                  </div>
                </div>

                <div className="flex items-center gap-10">
                  <div className="text-right">
                    <h3 className="font-bold text-lg">
                      ₹{wallet.balance.toLocaleString()}
                    </h3>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => fetchWalletTransactions(wallet)}
                      className="text-[#2B5A41] hover:text-[#224A35]"
                    >
                      <Eye size={18} />
                    </button>
                    <button className="text-[#2B5A41] hover:text-[#224A35]">
                      <PencilSimple size={20} />
                    </button>

                    <button
                      onClick={() => handleDeleteWallet(wallet.id)}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash size={20} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        {/* Recent Income */}
        <div className="bg-white rounded-2xl shadow mt-8">
          <div className="border-b px-6 py-4">
            <h2 className="text-xl font-semibold">Recent Income</h2>
          </div>

          {incomeList.length === 0 ? (
            <div className="p-8 text-center text-[#5C665D]">
              No income added yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm text-[#5C665D]">
                    <th className="px-6 py-4">Date</th>
                    <th>Source</th>
                    <th>Notes</th>
                    <th>Wallet</th>
                    <th>Amount</th>
                    <th>Recurring</th>

                    <th className="text-center">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {incomeList.map((income) => {
                    const wallet = wallets.find(
                      (w) => w.id === income.wallet_id,
                    );

                    return (
                      <tr
                        key={income.id}
                        className="border-b hover:bg-[#F7F8F6]"
                      >
                        <td className="px-6 py-4">
                          {new Date(income.date).toLocaleDateString()}
                        </td>

                        <td>{income.source}</td>

                        <td className="max-w-[220px]">
                          {income.description ? (
                            <span className="text-[#5C665D]">
                              {income.description}
                            </span>
                          ) : (
                            <span className="text-gray-400 italic">—</span>
                          )}
                        </td>

                        <td>{wallet?.name || "-"}</td>

                        <td className="font-semibold text-green-600">
                          +₹{income.amount.toLocaleString()}
                        </td>

                        <td>{income.isRecurring ? "Yes" : "No"}</td>

                        <td className="text-center">
                          <button
                            onClick={() => handleDeleteIncome(income.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash size={18} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Wallets;
