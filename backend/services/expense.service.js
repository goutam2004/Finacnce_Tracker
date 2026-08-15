import mongoose from "mongoose";
import Expense from "../models/Expense.js";
// import Budget from "../models/Budget.js";
import { generateId } from "../helpers/id.helper.js";
import { categorizeExpense } from "../helpers/ai.helper.js";
import { debitWallet, creditWallet } from "../helpers/wallet.helper.js";
import WalletTransaction from "../models/WalletTransaction.js";

import {
    updateWalletTransaction,
    deleteWalletTransaction,
} from "../helpers/walletTransaction.helper.js";

import {
  reconcileExpenseWallet,
  rollbackExpenseWallet,
} from "../helpers/expenseWallet.helper.js";
// import { sendBudgetWarningEmail } from "../helpers/email.helper.js";

export const getExpenses = async (userId, category) => {
  const query = {
    user_id: userId,
  };

  if (category) {
    query.category = category;
  }

  return await Expense.find(query)
    .sort({ date: -1 })
    .select("-_id -__v")
    .limit(1000);
};

export const createExpense = async (user, expenseData) => {
  const { amount, description, wallet_id, payment_mode, notes, date } =
    expenseData;

  let { category } = expenseData;

  // Validation

  if (!description) {
    throw new Error("Description is required");
  }

  if (!amount || amount <= 0) {
    throw new Error("Amount must be greater than 0");
  }

  // AI Category

  if (!category) {
    category = await categorizeExpense(description);
  }

  // Step 2.10.10
  // Start MongoDB Transaction

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Expense creation will be added in Step 2.10.11
    const expenseId = generateId();
    const [expense] = await Expense.create(
      [
        {
          id: expenseId,
          user_id: user.id,
          amount,
          description,
          category,
          wallet_id,
          payment_mode,
          notes,
          date: date || new Date(),
        },
      ],
      { session },
    );

    if (wallet_id) {
      await debitWallet({
        userId: user.id,
        walletId: wallet_id,
        amount,
        session,
        reference_type: "expense",
        reference_id: expense.id,
      });
    }

    await session.commitTransaction();
    return expense.toObject();
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    console.error("Create Expense Error:", error);

    throw error;
  } finally {
    session.endSession();
  }
};

export const updateExpense = async (user, expenseId, expenseData) => {
  const expense = await Expense.findOne({
    id: expenseId,
    user_id: user.id,
  });

  if (!expense) {
    throw new Error("Expense not found");
  }

  const oldExpense = expense.toObject();

  const {
    amount,
    description,
    category,
    wallet_id,
    payment_mode,
    notes,
    date,
  } = expenseData;

  if (amount !== undefined && amount <= 0) {
    throw new Error("Amount must be greater than 0");
  }

  if (description !== undefined && !description.trim()) {
    throw new Error("Description cannot be empty");
  }

  const session = await mongoose.startSession();

  session.startTransaction();

  try {
    const newExpense = {
      amount: amount !== undefined ? amount : oldExpense.amount,

      wallet_id: wallet_id !== undefined ? wallet_id : oldExpense.wallet_id,
    };

    await reconcileExpenseWallet({
      user,
      oldExpense,
      newExpense,
      session,
    });

    const updateFields = {};

    if (amount !== undefined) {
      updateFields.amount = amount;
    }
    if (description !== undefined) {
      updateFields.description = description;
    }
    if (category !== undefined) {
      updateFields.category = category;
    }
    if (wallet_id !== undefined) {
      updateFields.wallet_id = wallet_id;
    }
    if (payment_mode !== undefined) {
      updateFields.payment_mode = payment_mode;
    }
    if (notes !== undefined) {
      updateFields.notes = notes;
    }
    if (date !== undefined) {
      updateFields.date = date;
    }

    const updatedExpense = await Expense.findOneAndUpdate(
      {
        id: expenseId,
        user_id: user.id,
      },
      {
        $set: updateFields,
      },
      {
        new: true,
        session,
        runValidators: true,
      },
    );

    if (newWalletId) {
      await updateWalletTransaction({
        reference_type: "expense",
        reference_id: updatedExpense.id,
        walletId: newWalletId,
        amount: newAmount,
        session,
      });
    }

    await session.commitTransaction();
    return updatedExpense.toObject();
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    throw error;
  } finally {
    session.endSession();
  }
};

export const deleteExpense = async (user, expenseId) => {
  const expense = await Expense.findOne({
    id: expenseId,
    user_id: user.id,
  });

  if (!expense) {
    throw new Error("Expense not found");
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    await rollbackExpenseWallet({
      user,
      expense,
      session,
    });

await deleteWalletTransaction({
    reference_type: "expense",
    reference_id: expense.id,
    session,
});

    await Expense.deleteOne(
      {
        id: expense.id,
        user_id: user.id,
      },
      {
        session,
      },
    );

    await session.commitTransaction();

    return {
      message: "Expense deleted successfully",
    };
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    throw error;
  } finally {
    session.endSession();
  }
};
