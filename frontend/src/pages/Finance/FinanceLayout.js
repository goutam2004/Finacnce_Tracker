import { useEffect, useState } from "react";
import axios from "axios";
import { API } from "../../App";

import Wallets from "./Wallets";
import Investments from "./Investments";
import Receivables from "./Receivables";
import Liabilities from "./Liabilities";

import { Bank, TrendUp, HandCoins, CreditCard } from "@phosphor-icons/react";

const FinanceLayout = () => {
  const [activeTab, setActiveTab] = useState("wallets");
  const [wallets, setWallets] = useState([]);

  const fetchWallets = async () => {
    try {
      const response = await axios.get(`${API}/wallets`);
      setWallets(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchWallets();
  }, []);

  const totalBalance = wallets.reduce(
    (sum, wallet) => sum + Number(wallet.balance),
    0,
  );

  const totalWallets = wallets.length;

  const totalInvestments = 0;
  const totalAssets = 0;

  const totalReceivables = 0;
  const pendingReceivables = 0;

  const totalLiabilities = 0;
  const activeLiabilities = 0;

  const SummaryCard = ({ icon, title, amount, subtitle }) => (
    <div className="bg-white rounded-2xl shadow-sm border border-[#E8EAE6] p-6 hover:shadow-md transition">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-[#F7F8F6] flex items-center justify-center">
          {icon}
        </div>

        <h3 className="font-medium text-[#5C665D]">{title}</h3>
      </div>

      <h2 className="text-3xl font-bold text-[#1A1D1A]">
        ₹{amount.toLocaleString()}
      </h2>

      <p className="text-sm text-[#8A938B] mt-2">{subtitle}</p>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#1A1D1A]">Finance</h1>

        <p className="text-[#5C665D] mt-1">
          Manage your wallets, investments and liabilities
        </p>
      </div>

      {/* Navigation */}
      <div className="bg-white rounded-2xl shadow-sm border p-2">
        <div className="grid grid-cols-4 gap-2">
          <button
            onClick={() => setActiveTab("wallets")}
            className={`flex items-center justify-center gap-2 px-5 py-2 rounded-xl font-medium transition ${
              activeTab === "wallets"
                ? "bg-[#2B5A41] text-white"
                : "text-[#5C665D] hover:bg-[#F7F8F6]"
            }`}
          >
            <Bank size={20} weight="fill" />
            Wallets
          </button>

          <button
            onClick={() => setActiveTab("investments")}
            className={`flex items-center justify-center gap-2 px-5 py-2 rounded-xl font-medium transition ${
              activeTab === "investments"
                ? "bg-[#2B5A41] text-white"
                : "text-[#5C665D] hover:bg-[#F7F8F6]"
            }`}
          >
            <TrendUp size={20} weight="fill" />
            Investments
          </button>

          <button
            onClick={() => setActiveTab("receivables")}
            className={`flex items-center justify-center gap-2 px-5 py-2 rounded-xl font-medium transition ${
              activeTab === "receivables"
                ? "bg-[#2B5A41] text-white"
                : "text-[#5C665D] hover:bg-[#F7F8F6]"
            }`}
          >
            <HandCoins size={20} weight="fill" />
            Receivables
          </button>

          <button
            onClick={() => setActiveTab("liabilities")}
            className={`flex items-center justify-center gap-2 px-5 py-2 rounded-xl font-medium transition ${
              activeTab === "liabilities"
                ? "bg-[#2B5A41] text-white"
                : "text-[#5C665D] hover:bg-[#F7F8F6]"
            }`}
          >
            <CreditCard size={20} weight="fill" />
            Liabilities
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <SummaryCard
          icon={<Bank size={22} className="text-[#2B5A41]" weight="fill" />}
          title="Wallet Balance"
          amount={totalBalance}
          subtitle={`${totalWallets} Wallet${totalWallets !== 1 ? "s" : ""}`}
        />

        <SummaryCard
          icon={<TrendUp size={22} className="text-blue-600" weight="fill" />}
          title="Investments"
          amount={totalInvestments}
          subtitle={`${totalAssets} Asset${totalAssets !== 1 ? "s" : ""}`}
        />

        <SummaryCard
          icon={
            <HandCoins size={22} className="text-amber-600" weight="fill" />
          }
          title="Receivables"
          amount={totalReceivables}
          subtitle={`${pendingReceivables} Pending`}
        />

        <SummaryCard
          icon={<CreditCard size={22} className="text-red-600" weight="fill" />}
          title="Liabilities"
          amount={totalLiabilities}
          subtitle={`${activeLiabilities} Active`}
        />
      </div>
      {/* Page Content */}
      <div>
        {activeTab === "wallets" && <Wallets />}

        {activeTab === "investments" && <Investments />}

        {activeTab === "receivables" && <Receivables />}

        {activeTab === "liabilities" && <Liabilities />}
      </div>
    </div>
  );
};

export default FinanceLayout;
