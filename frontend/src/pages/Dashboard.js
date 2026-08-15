import { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { API } from "../App";
import { ArrowUp, ArrowDown, TrendUp, Wallet, ChartPie, CalendarBlank } from "@phosphor-icons/react";
import { PieChart, Pie, Cell, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";

const Dashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [monthlyData, setMonthlyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedYear, setSelectedYear] = useState("");

  useEffect(() => {
    fetchAnalytics();
    fetchMonthlyData();
  }, [selectedMonth, selectedYear]);

  const fetchAnalytics = async () => {
    try {
      const params = {};
      if (selectedMonth && selectedYear) {
        params.month = selectedMonth;
        params.year = selectedYear;
      }
      const response = await axios.get(`${API}/analytics`, { params });
      setAnalytics(response.data);
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMonthlyData = async () => {
    try {
      const response = await axios.get(`${API}/analytics/monthly`);
      setMonthlyData(response.data);
    } catch (error) {
      console.error("Error fetching monthly data:", error);
    }
  };

  const handleMonthChange = (value) => {
    if (value === "all") {
      setSelectedMonth("");
      setSelectedYear("");
    } else {
      const [year, month] = value.split("-");
      setSelectedYear(year);
      setSelectedMonth(month);
    }
  };

  const getMonthOptions = () => {
    const months = [];
    const now = new Date();
    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const monthName = date.toLocaleString('default', { month: 'long', year: 'numeric' });
      months.push({ value: `${year}-${month}`, label: monthName });
    }
    return months;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-[#5C665D]">Loading...</div>
      </div>
    );
  }

  const COLORS = ["#2B5A41", "#4D7C5D", "#88A090", "#C86A58", "#D4A373", "#E2C8A7"];

  const stats = [
    {
      label: "Total Expenses",
      value: analytics?.total_expenses || 0,
      icon: ArrowDown,
      color: "#C86A58",
      testId: "total-expenses-stat"
    },
    {
      label: "Portfolio Value",
      value: analytics?.portfolio_value || 0,
      icon: TrendUp,
      color: "#4D7C5D",
      testId: "portfolio-value-stat"
    },
    {
      label: "Total Investment",
      value: analytics?.total_investment || 0,
      icon: Wallet,
      color: "#2B5A41",
      testId: "total-investment-stat"
    },
    {
      label: "Portfolio Gain",
      value: analytics?.portfolio_gain || 0,
      icon: ArrowUp,
      color: analytics?.portfolio_gain >= 0 ? "#4D7C5D" : "#C86A58",
      testId: "portfolio-gain-stat"
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      data-testid="dashboard"
    >
      <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-4xl sm:text-5xl tracking-tight font-light text-[#1A1D1A] mb-2 font-['Work_Sans']">
            Financial Overview
          </h2>
          <p className="text-base leading-relaxed text-[#5C665D]">
            Track your expenses, investments, and financial goals
          </p>
        </div>
        <div className="flex items-center gap-3">
          <CalendarBlank size={20} className="text-[#5C665D]" />
          <Select value={selectedMonth && selectedYear ? `${selectedYear}-${selectedMonth}` : "all"} onValueChange={handleMonthChange}>
            <SelectTrigger className="w-[200px] border-[#E8EAE6] rounded-xl" data-testid="month-filter">
              <SelectValue placeholder="All Time" />
            </SelectTrigger>
            <SelectContent className="bg-white border-[#E8EAE6] rounded-xl">
              <SelectItem value="all">All Time</SelectItem>
              {getMonthOptions().map(opt => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="stat-card"
              data-testid={stat.testId}
            >
              <div className="flex items-start justify-between mb-3">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${stat.color}20` }}
                >
                  <Icon size={24} weight="bold" style={{ color: stat.color }} />
                </div>
              </div>
              <p className="text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D] mb-2">
                {stat.label}
              </p>
              <p className="text-2xl sm:text-3xl tracking-tight font-medium text-[#1A1D1A]">
                {formatCurrency(stat.value)}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Category Breakdown */}
        <div className="stat-card" data-testid="category-breakdown-chart">
          <h3 className="text-xl sm:text-2xl tracking-tight font-medium text-[#1A1D1A] mb-6 font-['Work_Sans']">
            Expense by Category
          </h3>
          {analytics?.category_breakdown?.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.category_breakdown}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={(entry) => entry.category}
                >
                  {analytics.category_breakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-[#5C665D]">
              No expense data available
            </div>
          )}
        </div>

        {/* Budget Overview */}
        <div className="stat-card" data-testid="budget-overview">
          <h3 className="text-xl sm:text-2xl tracking-tight font-medium text-[#1A1D1A] mb-6 font-['Work_Sans']">
            Budget Status
          </h3>
          <div className="space-y-4">
            {analytics?.budgets?.length > 0 ? (
              analytics.budgets.map((budget, index) => {
                const percentage = (budget.spent / budget.limit) * 100;
                const isOverBudget = percentage > 100;
                return (
                  <div key={index} data-testid={`budget-item-${budget.category.toLowerCase()}`}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-[#1A1D1A]">{budget.category}</span>
                      <span className="text-sm text-[#5C665D]">
                        {formatCurrency(budget.spent)} / {formatCurrency(budget.limit)}
                      </span>
                    </div>
                    <div className="w-full bg-[#E8EAE6] rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(percentage, 100)}%`,
                          backgroundColor: isOverBudget ? "#C86A58" : "#4D7C5D"
                        }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="h-48 flex items-center justify-center text-[#5C665D]">
                No budgets set. Create one to start tracking!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Monthly Trends */}
      {monthlyData.length > 0 && (
        <div className="stat-card mb-8" data-testid="monthly-trends-chart">
          <h3 className="text-xl sm:text-2xl tracking-tight font-medium text-[#1A1D1A] mb-6 font-['Work_Sans']">
            Monthly Spending Trends
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={[...monthlyData].reverse()}>
              <XAxis 
                dataKey="month" 
                tickFormatter={(value) => {
                  const [year, month] = value.split('-');
                  const date = new Date(year, month - 1);
                  return date.toLocaleDateString('default', { month: 'short' });
                }}
              />
              <YAxis tickFormatter={(value) => `₹${(value/1000).toFixed(0)}k`} />
              <Tooltip 
                formatter={(value) => formatCurrency(value)}
                labelFormatter={(value) => {
                  const [year, month] = value.split('-');
                  const date = new Date(year, month - 1);
                  return date.toLocaleDateString('default', { month: 'long', year: 'numeric' });
                }}
              />
              <Bar dataKey="total" fill="#2B5A41" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {monthlyData.slice(0, 4).map((month, idx) => {
              const [year, monthNum] = month.month.split('-');
              const date = new Date(year, monthNum - 1);
              const monthName = date.toLocaleDateString('default', { month: 'short', year: 'numeric' });
              return (
                <div key={idx} className="text-center p-3 bg-[#F7F8F6] rounded-xl">
                  <p className="text-xs text-[#5C665D] mb-1">{monthName}</p>
                  <p className="text-lg font-medium text-[#1A1D1A]">{formatCurrency(month.total)}</p>
                  <p className="text-xs text-[#5C665D]">{month.count} expenses</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Expenses */}
      <div className="stat-card" data-testid="recent-expenses-table">
        <h3 className="text-xl sm:text-2xl tracking-tight font-medium text-[#1A1D1A] mb-6 font-['Work_Sans']">
          Recent Expenses
        </h3>
        {analytics?.recent_expenses?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#E8EAE6]">
                  <th className="text-left py-3 px-4 text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
                    Description
                  </th>
                  <th className="text-left py-3 px-4 text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
                    Category
                  </th>
                  <th className="text-right py-3 px-4 text-xs tracking-[0.2em] uppercase font-semibold text-[#5C665D]">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {analytics.recent_expenses.map((expense, index) => (
                  <tr key={index} className="border-b border-[#E8EAE6] hover:bg-[#F7F8F6] transition-colors">
                    <td className="py-3 px-4 text-[#1A1D1A]">{expense.description}</td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-[#E8ECE9] text-[#2B5A41]">
                        {expense.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-[#1A1D1A] font-medium">
                      {formatCurrency(expense.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="h-48 flex items-center justify-center text-[#5C665D]">
            No expenses recorded yet
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Dashboard;