import { authenticate } from "./middleware/auth.middleware.js";
import { generateId } from "./helpers/id.helper.js";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import { connectDatabase } from "./config/database.js";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import { GoogleGenerativeAI } from "@google/generative-ai";
import nodemailer from "nodemailer";
import {
    createWalletTransaction,
    updateWalletTransaction,
    creditWallet,
    debitWallet,
} from "./helpers/wallet.helper.js";

import {
    categorizeExpense,
    scanBill,
} from "./helpers/ai.helper.js";


import expenseRoutes from "./routes/expense.routes.js";
import incomeRoutes from "./routes/income.routes.js";


dotenv.config();
console.log("JWT_SECRET_KEY =", process.env.JWT_SECRET_KEY);


const app = express();
const PORT = 8001;

// Middleware of the project
app.use(cors({ origin: "*", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// File upload configuration
const upload = multer({ storage: multer.memoryStorage() });


// Constants
const createToken = (userId) => {
  const SECRET_KEY =
    process.env.JWT_SECRET_KEY || "your-secret-key-change-in-production";

  return jwt.sign(
    { sub: userId },
    SECRET_KEY,
    {
      expiresIn: "7d",
    }
  );
};

const EMERGENT_LLM_KEY = process.env.EMERGENT_LLM_KEY;
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(EMERGENT_LLM_KEY);

// Email transporter (using Gmail SMTP - free)
let emailTransporter = null;
if (EMAIL_USER && EMAIL_PASS) {
  emailTransporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASS,
    },
  });
  emailTransporter.verify(function (error, success) {
    if (error) {
      console.log("SMTP ERROR:", error);
    } else {
      console.log("SMTP READY");
    }
  });
  console.log("Email service configured");
} else {
  console.log(
    "Email service not configured - set EMAIL_USER and EMAIL_PASS in .env",
  );
}

// Mongoose user Schemas

import User from "./models/User.js";
import Expense from "./models/Expense.js";
import Budget from "./models/Budget.js";
import Investment from "./models/Investment.js";
import Wallet from "./models/Wallet.js";
import WalletTransaction from "./models/WalletTransaction.js";
import Income from "./models/Income.js";
import Receivable from "./models/Receivable.js";
import Transfer from "./models/Transfer.js";

const hashPassword = async (password) => {
  return await bcrypt.hash(password, 10);
};

const verifyPassword = async (password, hash) => {
  return await bcrypt.compare(password, hash);
};

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// AI Helper Functions

// Email helper function
const sendBudgetWarningEmail = async (
  userEmail,
  userName,
  category,
  spent,
  limit,
  overage,
) => {
  if (!emailTransporter) {
    console.log("Email not sent - service not configured");
    return;
  }

  try {
    const mailOptions = {
      from: EMAIL_USER,
      to: userEmail,
      subject: `⚠️ Budget Alert: ${category} Budget Exceeded!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #C86A58; color: white; padding: 20px; border-radius: 10px 10px 0 0;">
            <h1 style="margin: 0;">⚠️ Budget Alert</h1>
          </div>
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
            <p>Hello <strong>${userName}</strong>,</p>
            <p>Your <strong>${category}</strong> budget has been exceeded!</p>
            
            <div style="background: white; padding: 20px; border-left: 4px solid #C86A58; margin: 20px 0;">
              <p style="margin: 5px 0;"><strong>Budget Limit:</strong> ₹${limit.toLocaleString("en-IN")}</p>
              <p style="margin: 5px 0;"><strong>Current Spent:</strong> ₹${spent.toLocaleString("en-IN")}</p>
              <p style="margin: 5px 0; color: #C86A58;"><strong>Over Budget:</strong> ₹${overage.toLocaleString("en-IN")}</p>
            </div>
            
            <p>Consider reviewing your expenses in this category to stay within your financial goals.</p>
            
            <a href="${process.env.FRONTEND_URL || "https://rupee-expense-log.preview.emergentagent.com"}" 
               style="display: inline-block; background: #2B5A41; color: white; padding: 12px 24px; 
                      text-decoration: none; border-radius: 8px; margin-top: 20px;">
              View Dashboard
            </a>
            
            <p style="color: #888; font-size: 12px; margin-top: 30px;">
              This is an automated message from Smart Expense Tracker
            </p>
          </div>
        </div>
      `,
    };

    await emailTransporter.sendMail(mailOptions);
    console.log(`Budget warning email sent to ${userEmail} for ${category}`);
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

// Routes

// Auth Routes

app.post("/api/auth/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        detail: "User not found",
      });
    }

    const otp = generateOTP();

    user.otp = otp;
    user.otp_expiry = new Date(Date.now() + 5 * 60 * 1000);

    await user.save();

    await sendForgotPasswordEmail(
    emailTransporter,
    email,
    otp
);


    res.json({
      message: "OTP sent successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      detail: "Failed to send OTP",
    });
  }
});

app.post("/api/auth/send-otp", async (req, res) => {
  // console.log("REQ BODY:", req.body);

  try {
    const { email } = req.body;

    // console.log("STEP 1");

    const existingUser = await User.findOne({
      email,
      email_verified: true,
    });

    // console.log("STEP 2", existingUser);

    if (existingUser) {
      return res.status(400).json({
        detail: "Email already registered",
      });
    }

    const otp = generateOTP();
    // console.log("STEP 3 OTP:", otp);

    let user = await User.findOne({ email });

    // console.log("STEP 4 USER:", user);

    if (!user) {
      // console.log("STEP 5 CREATE USER");

      user = new User({
        id: generateId(),
        email,
        password: "TEMP",
        name: "TEMP",
      });
    }

    user.otp = otp;
    user.otp_expiry = new Date(Date.now() + 5 * 60 * 1000);

    // console.log("STEP 6 SAVE");

    await user.save();

    // console.log("STEP 7 EMAIL");

    await sendOTPEmail(
    emailTransporter,
    email,
    otp
);

    // console.log("STEP 8 DONE");

    res.json({
      message: "OTP sent successfully",
    });
  } catch (error) {
    console.error("SEND OTP ERROR:", error);

    res.status(500).json({
      detail: error.message,
    });
  }
});

app.post("/api/auth/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        detail: "User not found",
      });
    }

    if (!user.otp) {
      return res.status(400).json({
        detail: "OTP not generated",
      });
    }

    if (user.otp !== otp) {
      return res.status(400).json({
        detail: "Invalid OTP",
      });
    }

    if (new Date() > user.otp_expiry) {
      return res.status(400).json({
        detail: "OTP expired",
      });
    }

    user.email_verified = true;
    user.otp = null;
    user.otp_expiry = null;

    await user.save();

    res.json({
      message: "Email verified successfully",
    });
  } catch (error) {
    console.error("VERIFY OTP ERROR:", error);

    res.status(500).json({
      detail: "Failed to verify OTP",
    });
  }
});

app.post("/api/auth/verify-reset-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });

    if (!user || user.otp !== otp || user.otp_expiry < new Date()) {
      return res.status(400).json({
        detail: "Invalid or expired OTP",
      });
    }

    res.json({
      message: "OTP verified",
    });
  } catch (error) {
    res.status(500).json({
      detail: "Verification failed",
    });
  }
});

app.post("/api/auth/reset-password", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        detail: "User not found",
      });
    }

    user.password = await hashPassword(password);

    user.otp = null;
    user.otp_expiry = null;

    await user.save();

    res.json({
      message: "Password reset successful",
    });
  } catch (error) {
    res.status(500).json({
      detail: "Failed to reset password",
    });
  }
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password, name } = req.body;

    const user = await User.findOne({
      email,
    });

    if (!user) {
      return res.status(400).json({
        detail: "Send OTP first",
      });
    }

    if (!user.email_verified) {
      return res.status(400).json({
        detail: "Verify email first",
      });
    }

    user.password = await hashPassword(password);
    user.name = name;
    user.full_name = name;
    await user.save();

    const token = createToken(user.id);
    const userObj = user.toObject();
    delete userObj.password;
    delete userObj._id;
    delete userObj.__v;

    res.json({ access_token: token, token_type: "bearer", user: userObj });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ detail: "Registration failed" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (user && !user.email_verified) {
      return res.status(401).json({
        detail: "Please verify your email first",
      });
    }
    if (!user || !(await verifyPassword(password, user.password))) {
      return res.status(401).json({ detail: "Incorrect email or password" });
    }

    const token = createToken(user.id);
    const userObj = user.toObject();
    delete userObj.password;
    delete userObj._id;
    delete userObj.__v;

    res.json({ access_token: token, token_type: "bearer", user: userObj });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ detail: "Login failed" });
  }
});

app.get("/api/auth/me", authenticate, async (req, res) => {
  const userObj = req.user.toObject();
  delete userObj._id;
  delete userObj.__v;
  res.json(userObj);
});

app.use("/api/expenses", expenseRoutes);  // for expenses 

app.post(
  "/api/expenses/scan",
  authenticate,
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ detail: "No file uploaded" });
      }

      const result = await scanBill(req.file.buffer);
      res.json(result);
    } catch (error) {
      console.error("Scan bill error:", error);
      res.status(500).json({ detail: error.message });
    }
  },
);

app.use("/api/expenses", expenseRoutes);

app.delete("/api/expenses/:expense_id", authenticate, async (req, res) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // Find Expense
    const expense = await Expense.findOne({
      id: req.params.expense_id,
      user_id: req.user.id,
    }).session(session);

    if (!expense) {
      await session.abortTransaction();
      session.endSession();

      return res.status(404).json({
        detail: "Expense not found",
      });
    }

    // Refund Wallet + Create Wallet Transaction
    await creditWallet({
      user_id: req.user.id,
      wallet_id: expense.wallet_id,
      amount: expense.amount,
      type: "Expense Reversal",
      title: `Deleted: ${expense.description}`,
      description: expense.notes,
      session,
    });

    // Update Budget
    const budget = await Budget.findOne({
      user_id: req.user.id,
      category: expense.category,
    }).session(session);

    if (budget) {
      budget.spent = Math.max(0, budget.spent - Number(expense.amount));

      await budget.save({ session });
    }

    // Delete Expense
    await expense.deleteOne({ session });

    // (Optional - Enable after adding reference_id to WalletTransaction)
    /*
    await WalletTransaction.deleteOne(
      {
        user_id: req.user.id,
        reference_type: "Expense",
        reference_id: expense.id,
      },
      { session }
    );
    */

    await session.commitTransaction();
    session.endSession();

    res.json({
      success: true,
      message: "Expense deleted successfully",
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error("Delete expense error:", error);

    if (error.message === "Wallet not found") {
      return res.status(404).json({
        detail: error.message,
      });
    }

    res.status(500).json({
      detail: "Failed to delete expense",
    });
  }
});

app.put("/api/expenses/:id", authenticate, async (req, res) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const { description, amount, category, payment_mode, wallet_id, notes } =
      req.body;

    // Find old expense
    const expense = await Expense.findOne({
      id: req.params.id,
      user_id: req.user.id,
    }).session(session);

    if (!expense) {
      await session.abortTransaction();
      session.endSession();

      return res.status(404).json({
        detail: "Expense not found",
      });
    }

    // Refund old wallet
    await creditWallet({
      user_id: req.user.id,
      wallet_id: expense.wallet_id,
      amount: Number(expense.amount),
      type: "Expense Edit Refund",
      title: `Edit: ${expense.description}`,
      description: expense.notes,

      reference_type: "Expense",
      reference_id: expense.id,

      session,
    });

    // Deduct from new wallet
    await debitWallet({
      user_id: req.user.id,
      wallet_id,
      amount: Number(amount),
      type: "Expense",
      title: description,
      description: notes,

      reference_type: "Expense",
      reference_id: expense.id,

      session,
    });

    // Update Budget (only if category changed or amount changed)
    if (
      expense.category !== category ||
      Number(expense.amount) !== Number(amount)
    ) {
      // Remove old amount
      const oldBudget = await Budget.findOne({
        user_id: req.user.id,
        category: expense.category,
      }).session(session);

      if (oldBudget) {
        oldBudget.spent = Math.max(0, oldBudget.spent - Number(expense.amount));
        await oldBudget.save({ session });
      }

      // Add new amount
      const newBudget = await Budget.findOne({
        user_id: req.user.id,
        category,
      }).session(session);

      if (newBudget) {
        newBudget.spent += Number(amount);
        await newBudget.save({ session });
      }
    }

    // Update Expense
    expense.description = description;
    expense.amount = Number(amount);
    expense.category = category;
    expense.payment_mode = payment_mode;
    expense.wallet_id = wallet_id;
    expense.notes = notes;

    await expense.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.json(expense);
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error(error);

    if (
      error.message === "Wallet not found" ||
      error.message === "Insufficient wallet balance"
    ) {
      return res.status(400).json({
        detail: error.message,
      });
    }

    res.status(500).json({
      detail: "Failed to update expense",
    });
  }
});

// Budget Routes
app.post("/api/budgets", authenticate, async (req, res) => {
  try {
    const { category, limit } = req.body;

    const expenses = await Expense.find({ user_id: req.user.id, category })
      .select("amount")
      .limit(10000);
    const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    const budget = new Budget({
      id: generateId(),
      user_id: req.user.id,
      category,
      limit: parseFloat(limit),
      spent: totalSpent,
    });

    await budget.save();

    const budgetObj = budget.toObject();
    delete budgetObj._id;
    delete budgetObj.__v;

    res.json(budgetObj);
  } catch (error) {
    console.error("Create budget error:", error);
    res.status(500).json({ detail: "Failed to create budget" });
  }
});

app.get("/api/budgets", authenticate, async (req, res) => {
  try {
    const budgets = await Budget.find({ user_id: req.user.id })
      .select("-_id -__v")
      .limit(100);
    res.json(budgets);
  } catch (error) {
    console.error("Get budgets error:", error);
    res.status(500).json({ detail: "Failed to fetch budgets" });
  }
});

// Investment Routes
app.post("/api/investments", authenticate, async (req, res) => {
  // changed for quantity

  try {
    console.log("REQ BODY:", req.body);

    const { name, type, quantity, buy_price, current_price } = req.body;

    const investment = new Investment({
      // changed for quantity
      id: generateId(),
      user_id: req.user.id,
      name,
      type,
      quantity: parseFloat(quantity || 0),
      buy_price: parseFloat(buy_price),
      current_price: parseFloat(current_price),
    });

    await investment.save();
    console.log("SAVED:", investment);

    const investmentObj = investment.toObject();
    delete investmentObj._id;
    delete investmentObj.__v;

    res.json(investmentObj);
  } catch (error) {
    console.error("Create investment error:", error);
    res.status(500).json({ detail: "Failed to create investment" });
  }
});

app.get("/api/investments", authenticate, async (req, res) => {
  try {
    const investments = await Investment.find({ user_id: req.user.id })
      .select("-_id -__v")
      .limit(500);
    res.json(investments);
  } catch (error) {
    console.error("Get investments error:", error);
    res.status(500).json({ detail: "Failed to fetch investments" });
  }
});

app.delete(
  "/api/investments/:investment_id",
  authenticate,
  async (req, res) => {
    try {
      const result = await Investment.deleteOne({
        id: req.params.investment_id,
        user_id: req.user.id,
      });
      if (result.deletedCount === 0) {
        return res.status(404).json({ detail: "Investment not found" });
      }
      res.json({ message: "Investment deleted" });
    } catch (error) {
      console.error("Delete investment error:", error);
      res.status(500).json({ detail: "Failed to delete investment" });
    }
  },
);

// edit button
app.put("/api/investments/:id", authenticate, async (req, res) => {
  try {
    const { quantity, current_price } = req.body;

    const investment = await Investment.findOneAndUpdate(
      {
        id: req.params.id,
        user_id: req.user.id,
      },
      {
        quantity,
        current_price,
      },
      {
        new: true,
      },
    );
    if (!investment) {
      return res.status(404).json({
        detail: "Investment not found",
      });
    }
    res.json(investment);
  } catch (error) {
    res.status(500).json({
      detail: "Failed to update investment",
    });
  }
});

// Analytics Route
app.get("/api/analytics", authenticate, async (req, res) => {
  try {
    const { month, year } = req.query;
    let dateFilter = {};

    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59);
      dateFilter = { date: { $gte: startDate, $lte: endDate } };
    }

    const query = { user_id: req.user.id, ...dateFilter };

    const expenses = await Expense.find(query).select("-_id -__v").limit(10000);
    const investments = await Investment.find({ user_id: req.user.id })
      .select("-_id -__v")
      .limit(500);
    const budgets = await Budget.find({ user_id: req.user.id })
      .select("-_id -__v")
      .limit(100);

    const categoryTotals = {};
    expenses.forEach((exp) => {
      categoryTotals[exp.category] =
        (categoryTotals[exp.category] || 0) + exp.amount;
    });

    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const totalInvestment = investments.reduce(
      (sum, inv) => sum + (inv.quantity || 0) * (inv.buy_price || 0),
      0,
    );

    const totalPortfolioValue = investments.reduce(
      (sum, inv) => sum + (inv.quantity || 0) * (inv.current_price || 0),
      0,
    );

    const portfolioGain = totalPortfolioValue - totalInvestment;

    const categoryData = Object.entries(categoryTotals).map(
      ([category, amount]) => ({
        category,
        amount,
      }),
    );

    const recentExpenses = expenses
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 10);

    res.json({
      total_expenses: totalExpenses,
      total_investment: totalInvestment,
      portfolio_value: totalPortfolioValue,
      portfolio_gain: portfolioGain,
      category_breakdown: categoryData,
      budgets,
      recent_expenses: recentExpenses,
      filter:
        month && year
          ? {
              month: parseInt(month),
              year: parseInt(year),
            }
          : null,
    });
  } catch (error) {
    console.error("Analytics error:", error);
    res.status(500).json({ detail: "Failed to fetch analytics" });
  }
});

// Monthly Summary Route
app.get("/api/analytics/monthly", authenticate, async (req, res) => {
  try {
    const expenses = await Expense.find({ user_id: req.user.id })
      .select("amount date category")
      .limit(10000);

    const monthlyData = {};

    expenses.forEach((exp) => {
      const date = new Date(exp.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          month: monthKey,
          year: date.getFullYear(),
          monthNum: date.getMonth() + 1,
          total: 0,
          count: 0,
          categories: {},
        };
      }

      monthlyData[monthKey].total += exp.amount;
      monthlyData[monthKey].count += 1;
      monthlyData[monthKey].categories[exp.category] =
        (monthlyData[monthKey].categories[exp.category] || 0) + exp.amount;
    });

    const sortedMonths = Object.values(monthlyData)
      .sort((a, b) => b.month.localeCompare(a.month))
      .slice(0, 12);

    res.json(sortedMonths);
  } catch (error) {
    console.error("Monthly analytics error:", error);
    res.status(500).json({ detail: "Failed to fetch monthly analytics" });
  }
});

// for profile update
app.post("/api/profile/send-delete-otp", authenticate, async (req, res) => {
  try {
    const otp = generateOTP();

    req.user.otp = otp;
    req.user.otp_expiry = new Date(Date.now() + 5 * 60 * 1000);

    await req.user.save();

   await sendDeleteAccountOTPEmail(
    emailTransporter,
    email,
    otp
);

    res.json({
      message: "OTP sent successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      detail: "Failed to send OTP",
    });
  }
});

app.get("/api/profile", authenticate, async (req, res) => {
  try {
    const user = await User.findOne({
      id: req.user.id,
    });

    res.json({
      full_name: user.full_name || user.name,
      email: user.email,
      phone_number: user.phone_number,
      date_of_birth: user.date_of_birth,
      gender: user.gender,
      income_source: user.income_source,
      monthly_income: user.monthly_income,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      detail: "Failed to fetch profile",
    });
  }
});

app.put("/api/profile", authenticate, async (req, res) => {
  try {
    const {
      full_name,
      phone_number,
      date_of_birth,
      gender,
      income_source,
      monthly_income,
    } = req.body;

    const user = await User.findOneAndUpdate(
      {
        id: req.user.id,
      },
      {
        full_name,
        phone_number,
        date_of_birth,
        gender,
        income_source,
        monthly_income,
      },
      {
        new: true,
      },
    );

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      detail: "Failed to update profile",
    });
  }
});

app.delete("/api/profile/delete-account", authenticate, async (req, res) => {
  try {
    const { otp } = req.body;

    if (!req.user.otp) {
      return res.status(400).json({
        detail: "OTP not generated",
      });
    }

    if (req.user.otp !== otp) {
      return res.status(400).json({
        detail: "Invalid OTP",
      });
    }

    if (new Date() > req.user.otp_expiry) {
      return res.status(400).json({
        detail: "OTP expired",
      });
    }

    // Delete all user data
    await Expense.deleteMany({
      user_id: req.user.id,
    });

    await Budget.deleteMany({
      user_id: req.user.id,
    });

    await Investment.deleteMany({
      user_id: req.user.id,
    });

    await User.deleteOne({
      id: req.user.id,
    });

    res.json({
      message: "Account deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      detail: "Failed to delete account",
    });
  }
});

app.post("/api/wallets", authenticate, async (req, res) => {
  try {
    const { name, type, balance, currency, is_default } = req.body;

    // If this wallet is default, remove default from others
    if (is_default) {
      await Wallet.updateMany({ user_id: req.user.id }, { is_default: false });
    }

    const wallet = new Wallet({
      id: generateId(),
      user_id: req.user.id,
      name,
      type,
      balance,
      currency: currency || "INR",
      is_default: is_default || false,
    });

    await wallet.save();

    res.json(wallet);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      detail: "Failed to create wallet",
    });
  }
});

app.get("/api/wallets", authenticate, async (req, res) => {
  try {
    const wallets = await Wallet.find({
      user_id: req.user.id,
    }).sort({
      created_at: -1,
    });

    res.json(wallets);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      detail: "Failed to fetch wallets",
    });
  }
});

app.put("/api/wallets/:id", authenticate, async (req, res) => {
  try {
    const { name, type, balance, currency, is_default } = req.body;

    if (is_default) {
      await Wallet.updateMany({ user_id: req.user.id }, { is_default: false });
    }

    const wallet = await Wallet.findOneAndUpdate(
      {
        id: req.params.id,
        user_id: req.user.id,
      },
      {
        name,
        type,
        balance,
        currency,
        is_default,
      },
      {
        new: true,
      },
    );

    res.json(wallet);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      detail: "Failed to update wallet",
    });
  }
});

app.delete("/api/wallets/:id", authenticate, async (req, res) => {
  try {
    await Wallet.findOneAndDelete({
      id: req.params.id,
      user_id: req.user.id,
    });

    res.json({
      message: "Wallet deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      detail: "Failed to delete wallet",
    });
  }
});

app.get("/api/wallets/:id/transactions", authenticate, async (req, res) => {
  try {
    const walletId = req.params.id;

    // Check wallet exists
    const wallet = await Wallet.findOne({
      id: walletId,
      user_id: req.user.id,
    });

    if (!wallet) {
      return res.status(404).json({
        detail: "Wallet not found",
      });
    }

    // Fetch wallet transactions only
    const transactions = await WalletTransaction.find({
      wallet_id: walletId,
      user_id: req.user.id,
    }).sort({
      created_at: -1,
    });

    res.json(transactions);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      detail: "Failed to fetch transactions",
    });
  }
});

app.post("/api/transfers", authenticate, async (req, res) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();
    const { from_wallet_id, to_wallet_id, amount, notes } = req.body;

    // Validation
    if (!from_wallet_id || !to_wallet_id || !amount) {
      return res.status(400).json({
        detail: "Please fill all required fields",
      });
    }

    if (from_wallet_id === to_wallet_id) {
      return res.status(400).json({
        detail: "Source and destination wallets must be different",
      });
    }

    // Save Transfer

    const transfer = new Transfer({
      id: generateId(),
      user_id: req.user.id,
      from_wallet_id,
      to_wallet_id,
      amount: Number(amount),
      notes,
    });

    await transfer.save({ session });

    // Debit Source Wallet

    await debitWallet({
      user_id: req.user.id,
      wallet_id: from_wallet_id,
      amount: Number(amount),
      type: "Transfer Out",
      title: "Transfer Sent",
      description: notes,
      session,
    });

    // Credit Destination Wallet

    await creditWallet({
      user_id: req.user.id,
      wallet_id: to_wallet_id,
      amount: Number(amount),
      type: "Transfer In",
      title: "Transfer Received",
      description: notes,
      session,
    });

    await session.commitTransaction();
    session.endSession();
    res.json({
      message: "Transfer completed successfully",
      transfer,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error(error);

    if (
      error.message === "Wallet not found" ||
      error.message === "Insufficient wallet balance"
    ) {
      return res.status(400).json({
        detail: error.message,
      });
    }

    res.status(500).json({
      detail: "Transfer failed",
    });
  }
});

app.use("/api/income", incomeRoutes);

app.post("/api/income", authenticate, async (req, res) => {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();
    const {
      wallet_id,
      source,
      amount,
      description,
      date,
      isRecurring,
      frequency,
      creditDay,
    } = req.body;

    const income = new Income({
      id: generateId(),
      user_id: req.user.id,
      wallet_id,
      source,
      amount: Number(amount),
      description,
      date,
      isRecurring,
      frequency,
      creditDay,
    });

    await income.save({ session });

    // Credit wallet + create wallet transaction
    await creditWallet({
      user_id: req.user.id,
      wallet_id,
      amount: Number(amount),
      type: "Income",
      title: source,
      description,
      date,
      session,
    });

    await session.commitTransaction();
    session.endSession();
    res.json(income);
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error(error);

    if (error.message === "Wallet not found") {
      return res.status(404).json({
        detail: error.message,
      });
    }

    res.status(500).json({
      detail: "Failed to add income",
    });
  }
});

app.post("/api/receivables", authenticate, async (req, res) => {
  const {
    person_name,
    phone,
    description,
    total_amount,
    wallet_id,
    due_date,
    notes,
  } = req.body;

  // ==========================
  // Validate Input
  // ==========================
  const amount = Number(total_amount);

  if (!person_name || !wallet_id || !amount || amount <= 0) {
    return res.status(400).json({
      detail: "Invalid input data",
    });
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // ==========================
    // Create Receivable
    // ==========================
    const receivable = new Receivable({
      id: generateId(),
      user_id: req.user.id,
      person_name,
      phone,
      description,
      total_amount: amount,
      received_amount: 0,
      remaining_amount: amount,
      wallet_id,
      due_date,
      notes,
      status: "Pending",
    });

    await receivable.save({ session });

    // ==========================
    // Debit Wallet + Ledger
    // ==========================
    await debitWallet({
      user_id: req.user.id,
      wallet_id,
      amount,
      type: "Receivable Out",
      title: `Loan to ${person_name}`,
      description: description || notes || "",
      date: receivable.created_at || new Date(),
      session,
    });

    // ==========================
    // Commit Transaction
    // ==========================
    await session.commitTransaction();
    session.endSession();

    // ==========================
    // Clean Response
    // ==========================
    const receivableObj = receivable.toObject();

    delete receivableObj._id;
    delete receivableObj.__v;

    res.status(201).json(receivableObj);
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error("Create receivable error:", error);

    if (
      error.message === "Wallet not found" ||
      error.message === "Insufficient wallet balance"
    ) {
      return res.status(400).json({
        detail: error.message,
      });
    }

    res.status(500).json({
      detail: "Failed to create receivable",
    });
  }
});

app.get("/api/receivables", authenticate, async (req, res) => {
  try {
    const receivables = await Receivable.find({
      user_id: req.user.id,
    }).sort({ created_at: -1 });

    res.json(receivables);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      detail: "Failed to fetch receivables",
    });
  }
});

app.put("/api/receivables/:id", authenticate, async (req, res) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const {
      person_name,
      phone,
      description,
      total_amount,
      wallet_id,
      due_date,
      notes,
    } = req.body;

    const receivable = await Receivable.findOne({
      id: req.params.id,
      user_id: req.user.id,
    }).session(session);

    if (!receivable) {
      await session.abortTransaction();
      session.endSession();

      return res.status(404).json({
        detail: "Receivable not found",
      });
    }

    // Don't allow editing if fully paid
    if (receivable.status === "Paid") {
      await session.abortTransaction();
      session.endSession();

      return res.status(400).json({
        detail: "Paid receivable cannot be edited",
      });
    }

    const oldTotal = Number(receivable.total_amount);
    const newTotal = Number(total_amount);

    // If amount increased, deduct the difference
    if (newTotal > oldTotal) {
      await debitWallet({
        user_id: req.user.id,
        wallet_id,
        amount: newTotal - oldTotal,
        type: "Receivable Edit",
        title: `Updated Loan to ${person_name}`,
        description: notes,

        reference_type: "Receivable",
        reference_id: receivable.id,

        session,
      });
    }

    // If amount decreased, refund the difference
    else if (newTotal < oldTotal) {
      await creditWallet({
        user_id: req.user.id,
        wallet_id,
        amount: oldTotal - newTotal,
        type: "Receivable Edit Refund",
        title: `Updated Loan to ${person_name}`,
        description: notes,

        reference_type: "Receivable",
        reference_id: receivable.id,

        session,
      });
    }

    receivable.person_name = person_name;
    receivable.phone = phone;
    receivable.description = description;
    receivable.wallet_id = wallet_id;
    receivable.due_date = due_date;
    receivable.notes = notes;
    receivable.total_amount = newTotal;

    receivable.remaining_amount = newTotal - receivable.received_amount;

    if (receivable.remaining_amount <= 0) {
      receivable.remaining_amount = 0;
      receivable.status = "Paid";
    } else if (receivable.received_amount > 0) {
      receivable.status = "Partial";
    } else {
      receivable.status = "Pending";
    }

    await receivable.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.json(receivable);
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error(error);

    if (
      error.message === "Wallet not found" ||
      error.message === "Insufficient wallet balance"
    ) {
      return res.status(400).json({
        detail: error.message,
      });
    }

    res.status(500).json({
      detail: "Failed to update receivable",
    });
  }
});

app.delete("/api/receivables/:id", authenticate, async (req, res) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // Find Receivable
    const receivable = await Receivable.findOne({
      id: req.params.id,
      user_id: req.user.id,
    }).session(session);

    if (!receivable) {
      await session.abortTransaction();
      session.endSession();

      return res.status(404).json({
        detail: "Receivable not found",
      });
    }

    if (receivable.received_amount > 0) {
      await session.abortTransaction();
      session.endSession();

      return res.status(400).json({
        detail: "Cannot delete a receivable after payments have been received",
      });
    }

    // Refund money to wallet
    await creditWallet({
      user_id: req.user.id,
      wallet_id: receivable.wallet_id,
      amount: Number(receivable.total_amount),
      type: "Receivable Reversal",
      title: `Deleted Loan to ${receivable.person_name}`,
      description: receivable.notes,

      reference_type: "Receivable",
      reference_id: receivable.id,

      session,
    });

    // Delete Receivable
    await receivable.deleteOne({ session });

    // Optional (after implementing reference_id cleanup)
    /*
    await WalletTransaction.deleteOne(
      {
        user_id: req.user.id,
        reference_type: "Receivable",
        reference_id: receivable.id,
      },
      { session }
    );
    */

    await session.commitTransaction();
    session.endSession();

    res.json({
      success: true,
      message: "Receivable deleted successfully",
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error("Delete receivable error:", error);

    if (error.message === "Wallet not found") {
      return res.status(404).json({
        detail: error.message,
      });
    }

    res.status(500).json({
      detail: "Failed to delete receivable",
    });
  }
});

app.get("/api/income", authenticate, async (req, res) => {
  try {
    const income = await Income.find({
      user_id: req.user.id,
    }).sort({
      date: -1,
    });

    res.json(income);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      detail: "Failed to fetch income",
    });
  }
});

app.post("/api/receivables/:id/receive", authenticate, async (req, res) => {
  const { amount } = req.body;
  const payment = Number(amount);

  if (!payment || payment <= 0) {
    return res.status(400).json({
      detail: "Invalid payment amount",
    });
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // ==========================
    // Find Receivable
    // ==========================
    const receivable = await Receivable.findOne({
      id: req.params.id,
      user_id: req.user.id,
    }).session(session);

    if (!receivable) {
      await session.abortTransaction();
      session.endSession();

      return res.status(404).json({
        detail: "Receivable not found",
      });
    }

    if (receivable.status === "Paid") {
      await session.abortTransaction();
      session.endSession();

      return res.status(400).json({
        detail: "This receivable is already fully paid",
      });
    }

    if (payment > receivable.remaining_amount) {
      await session.abortTransaction();
      session.endSession();

      return res.status(400).json({
        detail: "Payment exceeds remaining amount",
      });
    }

    // ==========================
    // Update Receivable
    // ==========================
    receivable.received_amount += payment;
    receivable.remaining_amount -= payment;

    if (receivable.remaining_amount === 0) {
      receivable.status = "Paid";
    } else {
      receivable.status = "Partial";
    }

    await receivable.save({ session });

    // ==========================
    // Credit Wallet + Ledger
    // ==========================
    const wallet = await creditWallet({
      user_id: req.user.id,
      wallet_id: receivable.wallet_id,
      amount: payment,
      type: "Receivable In",
      title: `${receivable.person_name} Repayment`,
      description: receivable.notes,
      session,
    });

    // ==========================
    // Commit Transaction
    // ==========================
    await session.commitTransaction();
    session.endSession();

    res.json({
      success: true,
      message: "Payment received successfully",
      receivable,
      wallet_balance: wallet.balance,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error("Receive payment error:", error);

    if (error.message === "Wallet not found") {
      return res.status(404).json({
        detail: error.message,
      });
    }

    res.status(500).json({
      detail: "Failed to receive payment",
    });
  }
});

app.delete("/api/income/:id", authenticate, async (req, res) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // Find Income
    const income = await Income.findOne({
      id: req.params.id,
      user_id: req.user.id,
    }).session(session);

    if (!income) {
      await session.abortTransaction();
      session.endSession();

      return res.status(404).json({
        detail: "Income not found",
      });
    }

    // Reverse Wallet Balance + Create Wallet Transaction
    await debitWallet({
      user_id: req.user.id,
      wallet_id: income.wallet_id,
      amount: Number(income.amount),
      type: "Income Reversal",
      title: `Deleted: ${income.source}`,
      description: income.description,
      date: income.date,
      session,
    });

    // Delete Income
    await income.deleteOne({ session });

    // Optional (Enable after adding reference_id & reference_type)
    /*
    await WalletTransaction.deleteOne(
      {
        user_id: req.user.id,
        reference_type: "Income",
        reference_id: income.id,
      },
      { session }
    );
    */

    await session.commitTransaction();
    session.endSession();

    res.json({
      success: true,
      message: "Income deleted successfully",
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error("Delete income error:", error);

    if (
      error.message === "Wallet not found" ||
      error.message === "Insufficient wallet balance"
    ) {
      return res.status(400).json({
        detail: error.message,
      });
    }

    res.status(500).json({
      detail: "Failed to delete income",
    });
  }
});

// Start Server
const startServer = async () => {
  await connectDatabase();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();

process.on("SIGTERM", () => {
  console.log("SIGTERM signal received: closing HTTP server");
  process.exit(0);
});
