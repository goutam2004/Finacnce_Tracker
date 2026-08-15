import { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { API } from "../App";
import {
  Plus,
  Trash,
  TrendUp,
  TrendDown,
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

const Portfolio = () => {
  const [investments, setInvestments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [quantity, setQuantity] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [currentPrice, setCurrentPrice] = useState("");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingInvestment, setEditingInvestment] = useState(null);
  const [editQuantity, setEditQuantity] = useState("");
  const [editCurrentValue, setEditCurrentValue] = useState("");
  const [editBuyPrice, setEditBuyPrice] = useState("");

  const investmentTypes = [
    "Stocks",
    "Mutual Funds",
    "Crypto",
    "Fixed Deposit",
    "Bonds",
    "Gold",
    "Real Estate",
  ];

  useEffect(() => {
    fetchInvestments();
  }, []);

  const fetchInvestments = async () => {
    try {
      const response = await axios.get(`${API}/investments`);
      setInvestments(response.data);
    } catch (error) {
      console.error("Error fetching investments:", error);
      toast.error("Failed to fetch investments");
    } finally {
      setLoading(false);
    }
  };

  const handleAddInvestment = async (e) => {
    e.preventDefault();

    if (!name || !type || !buyPrice || !currentPrice) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      console.log({
        name,
        type,
        quantity,
        buyPrice,
        currentPrice,
      });
      await axios.post(`${API}/investments`, {
        name,
        type,
        quantity: parseFloat(quantity || 0),
        buy_price: parseFloat(buyPrice),
        current_price: parseFloat(currentPrice),
      });

      toast.success("Investment added successfully!");

      setName("");
      setType("");
      setQuantity("");
      setBuyPrice("");
      setCurrentPrice("");

      setIsAddOpen(false);
      fetchInvestments();
    } catch (error) {
      console.error("Error adding investment:", error);
      toast.error("Failed to add investment");
    }
  };

  const handleDeleteInvestment = async (id) => {
    try {
      await axios.delete(`${API}/investments/${id}`);
      toast.success("Investment deleted");
      fetchInvestments();
    } catch (error) {
      console.error("Error deleting investment:", error);
      toast.error("Failed to delete investment");
    }
  };

  const handleEditClick = (investment) => {
    setEditingInvestment(investment);
    setEditBuyPrice(investment.buy_price);
    setEditQuantity(investment.quantity || 0);
    setEditCurrentValue(investment.current_price || 0);
    setIsEditOpen(true);
  };

  const handleUpdateInvestment = async () => {
    try {
      await axios.put(`${API}/investments/${editingInvestment.id}`, {
        quantity: parseFloat(editQuantity),
        current_price: parseFloat(editCurrentValue),
      });

      toast.success("Investment updated");

      setIsEditOpen(false);

      fetchInvestments();
    } catch (error) {
      console.error(error);

      toast.error("Update failed");
    }
  };

  const formatCurrency = (buyPrice) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(buyPrice);
  };

  const totalInvestment = investments.reduce(
    (sum, inv) => sum + (inv.quantity || 0) * (inv.buy_price || 0),
    0,
  );

  const totalValue = investments.reduce(
    (sum, inv) => sum + (inv.quantity || 0) * (inv.current_price || 0),
    0,
  );
  const totalGain = totalValue - totalInvestment;
  const gainPercentage =
    totalInvestment > 0 ? ((totalGain / totalInvestment) * 100).toFixed(2) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      data-testid="portfolio-page"
    >
      <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-4xl sm:text-5xl tracking-tight font-light text-[#1A1D1A] mb-2 font-['Work_Sans']">
            Investment Portfolio
          </h2>
          <p className="text-base leading-relaxed text-[#5C665D]">
            Track your investments and returns
          </p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button
              data-testid="add-investment-button"
              className="bg-[#2B5A41] hover:bg-[#224A35] text-white rounded-xl px-4 py-2 flex items-center gap-2"
            >
              <Plus size={20} weight="bold" />
              Add Investment
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-white border-[#E8EAE6] rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-medium text-[#1A1D1A] font-['Work_Sans']">
                Add Investment
              </DialogTitle>
            </DialogHeader>
            <form
              onSubmit={handleAddInvestment}
              className="space-y-4"
              data-testid="add-investment-form"
            >
              <div>
                <Label
                  htmlFor="inv-name"
                  className="text-sm font-medium text-[#1A1D1A] mb-2 block"
                >
                  Investment Name *
                </Label>
                <Input
                  id="inv-name"
                  data-testid="investment-name-input"
                  placeholder="e.g., Reliance Stock"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="border-[#E8EAE6] rounded-xl"
                  required
                />
              </div>
              <div>
                <Label
                  htmlFor="inv-type"
                  className="text-sm font-medium text-[#1A1D1A] mb-2 block"
                >
                  Type *
                </Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger
                    className="border-[#E8EAE6] rounded-xl"
                    data-testid="investment-type-select"
                  >
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-[#E8EAE6] rounded-xl">
                    {investmentTypes.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {/* updated after this line  */}
              <div>
                <Label
                  htmlFor="inv-quantity"
                  className="text-sm font-medium text-[#1A1D1A] mb-2 block"
                >
                  Quantity
                </Label>

                <Input
                  id="inv-quantity"
                  type="number"
                  placeholder="10"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="border-[#E8EAE6] rounded-xl"
                />
              </div>
              {/* updated before this line  */}
              <div>
                <Label
                  htmlFor="inv-amount"
                  className="text-sm font-medium text-[#1A1D1A] mb-2 block"
                >
                  Buy Price (₹) *
                </Label>
                <Input
                  id="inv-amount"
                  data-testid="investment-amount-input"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={buyPrice}
                  onChange={(e) => setBuyPrice(e.target.value)}
                  className="border-[#E8EAE6] rounded-xl"
                  required
                />
              </div>
              <div>
                <Label
                  htmlFor="inv-current"
                  className="text-sm font-medium text-[#1A1D1A] mb-2 block"
                >
                  Current Price (₹) *
                </Label>
                <Input
                  id="inv-current"
                  data-testid="investment-value-input"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={currentPrice}
                  onChange={(e) => setCurrentPrice(e.target.value)}
                  className="border-[#E8EAE6] rounded-xl"
                  required
                />
              </div>
              <Button
                type="submit"
                data-testid="submit-investment-button"
                className="w-full bg-[#2B5A41] hover:bg-[#224A35] text-white rounded-xl py-2"
              >
                Add Investment
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="bg-white border-[#E8EAE6] rounded-2xl">
          <DialogHeader>
            <DialogTitle>Edit Investment</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Investment Name</Label>
              <Input
                value={editingInvestment?.name || ""}
                readOnly
                className="bg-gray-100"
              />
            </div>

            <div>
              <Label>Type</Label>
              <Input
                value={editingInvestment?.type || ""}
                readOnly
                className="bg-gray-100"
              />
            </div>

            <div>
              <Label>Buy Price</Label>
              <Input value={editBuyPrice} readOnly className="bg-gray-100" />
            </div>

            <div>
              <Label>Quantity</Label>
              <Input
                type="number"
                value={editQuantity}
                onChange={(e) => setEditQuantity(e.target.value)}
              />
            </div>

            <div>
              <Label>Current Value</Label>
              <Input
                type="number"
                value={editCurrentValue}
                onChange={(e) => setEditCurrentValue(e.target.value)}
              />
            </div>

            <Button
              onClick={handleUpdateInvestment}
              className="w-full bg-[#2B5A41] hover:bg-[#224A35]"
            >
              Update Investment
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="stat-card" data-testid="total-invested-stat">
          <p className="text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D] mb-2">
            Total Invested
          </p>
          <p className="text-2xl sm:text-3xl tracking-tight font-medium text-[#1A1D1A]">
            {formatCurrency(totalInvestment)}
          </p>
        </div>
        <div className="stat-card" data-testid="current-value-stat">
          <p className="text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D] mb-2">
            Current Value
          </p>
          <p className="text-2xl sm:text-3xl tracking-tight font-medium text-[#1A1D1A]">
            {formatCurrency(totalValue)}
          </p>
        </div>
        <div className="stat-card" data-testid="total-gain-stat">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
              Total Gain/Loss
            </p>
            {totalGain >= 0 ? (
              <TrendUp size={24} className="text-[#4D7C5D]" />
            ) : (
              <TrendDown size={24} className="text-[#C86A58]" />
            )}
          </div>
          <p
            className={`text-2xl sm:text-3xl tracking-tight font-medium ${totalGain >= 0 ? "text-[#4D7C5D]" : "text-[#C86A58]"}`}
          >
            {formatCurrency(Math.abs(totalGain))} ({gainPercentage}%)
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-96">
          <div className="text-[#5C665D]">Loading...</div>
        </div>
      ) : investments.length === 0 ? (
        <div
          className="stat-card h-96 flex flex-col items-center justify-center"
          data-testid="empty-portfolio-state"
        >
          <TrendUp size={96} className="text-[#E8EAE6] mb-6" />
          <p className="text-lg text-[#1A1D1A] font-medium mb-2">
            No investments yet
          </p>
          <p className="text-[#5C665D] mb-6">
            Start tracking your investment portfolio
          </p>
        </div>
      ) : (
        <div className="stat-card" data-testid="investments-table">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#E8EAE6]">
                  <th className="text-left py-3 px-4 text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
                    Name
                  </th>

                  <th className="text-left py-3 px-4 text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
                    Type
                  </th>

                  <th className="text-center py-3 px-4 text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
                    Qty
                  </th>

                  <th className="text-right py-3 px-4 text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
                    Buy Price
                  </th>

                  <th className="text-right py-3 px-4 text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
                    Current Price
                  </th>

                  <th className="text-right py-3 px-4 text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
                    Invested
                  </th>

                  <th className="text-right py-3 px-4 text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
                    Current
                  </th>

                  <th className="text-right py-3 px-4 text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
                    Return
                  </th>

                  <th className="text-right py-3 px-4 text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {investments.map((investment) => {
                  const invested = investment.quantity * investment.buy_price;

                  const current =
                    investment.quantity * investment.current_price;
                  const gainLoss = current - invested;
                  const gainLossPercent =
                    invested > 0 ? (gainLoss / invested) * 100 : 0;
                  return (
                    <tr
                      key={investment.id}
                      className="border-b border-[#E8EAE6] hover:bg-[#F7F8F6] transition-colors"
                      data-testid={`investment-row-${investment.id}`}
                    >
                      <td className="py-3 px-4 text-[#1A1D1A] font-medium">
                        {investment.name}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-[#E8ECE9] text-[#2B5A41]">
                          {investment.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center text-[#1A1D1A]">
                        {investment.quantity}
                      </td>

                      <td className="py-3 px-4 text-right text-[#1A1D1A]">
                        {formatCurrency(investment.buy_price)}
                      </td>

                      <td className="py-3 px-4 text-right text-[#1A1D1A]">
                        {formatCurrency(investment.current_price)}
                      </td>

                      <td className="py-3 px-4 text-right text-[#1A1D1A]">
                        {formatCurrency(invested)}
                      </td>

                      <td className="py-3 px-4 text-right text-[#1A1D1A] font-medium">
                        {formatCurrency(current)}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-medium ${
                          gainLoss >= 0 ? "text-[#4D7C5D]" : "text-[#C86A58]"
                        }`}
                      >
                        {gainLoss >= 0 ? "+" : ""}
                        {formatCurrency(gainLoss)} ({gainLossPercent.toFixed(2)}
                        %)
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex justify-end gap-3">
                          <button
                            onClick={() => handleEditClick(investment)}
                            className="text-[#2B5A41] hover:text-[#224A35] transition-colors"
                            title="Edit"
                          >
                            <PencilSimple size={20} />
                          </button>

                          <button
                            onClick={() =>
                              handleDeleteInvestment(investment.id)
                            }
                            data-testid={`delete-investment-${investment.id}`}
                            className="text-[#C86A58] hover:text-[#B85A48] transition-colors"
                            title="Delete"
                          >
                            <Trash size={20} />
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
    </motion.div>
  );
};

export default Portfolio;
