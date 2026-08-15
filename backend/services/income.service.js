import mongoose from "mongoose";

import Income from "../models/Income.js";

import { generateId } from "../helpers/id.helper.js";

import { creditWallet } from "../helpers/wallet.helper.js";

import {
  rollbackIncomeWallet,
  reconcileIncomeWallet,
} from "../helpers/incomeWallet.helper.js";

import {
  deleteWalletTransaction,
  updateWalletTransaction,
} from "../helpers/walletTransaction.helper.js";

export const getIncome = async (userId) => {
  return await Income.find({
    user_id: userId,
  })
    .sort({
      date: -1,
    })
    .select("-_id -__v");
};

export const createIncome = async (user, incomeData) => {
  const {
    wallet_id,
    source,
    amount,
    description,
    date,
    isRecurring,
    frequency,
    creditDay,
  } = incomeData;

  // Validation

  if (!wallet_id) {
    throw new Error("Wallet is required");
  }

  if (!source) {
    throw new Error("Income source is required");
  }

  if (!amount || Number(amount) <= 0) {
    throw new Error("Amount must be greater than 0");
  }

  const session = await mongoose.startSession();

  session.startTransaction();

  try {
    const [income] = await Income.create(
      [
        {
          id: generateId(),
          user_id: user.id,
          wallet_id,
          source,
          amount: Number(amount),
          description,
          date: date || new Date(),
          isRecurring,
          frequency,
          creditDay,
        },
      ],
      {
        session,
      },
    );

    await creditWallet({
      userId: user.id,
      walletId: wallet_id,
      amount: Number(amount),
      type: "Income",
      title: source,
      description,
      date,
      session,
      reference_type: "Income",
      reference_id: income.id,
    });

    await session.commitTransaction();

    return income.toObject();
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    throw error;
  } finally {
    session.endSession();
  }
};

export const deleteIncome = async (user, incomeId) => {
  const income = await Income.findOne({
    id: incomeId,
    user_id: user.id,
  });

  if (!income) {
    throw new Error("Income not found");
  }

  const session = await mongoose.startSession();

  session.startTransaction();

  try {
    await rollbackIncomeWallet({
      user,
      income,
      session,
    });

    await deleteWalletTransaction({
      reference_type: "Income",
      reference_id: income.id,
      session,
    });

    await Income.deleteOne(
      {
        id: income.id,
        user_id: user.id,
      },
      {
        session,
      },
    );

    await session.commitTransaction();

    return {
      message: "Income deleted successfully",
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

export const updateIncome = async (
    user,
    incomeId,
    incomeData,
) => {

    const income = await Income.findOne({
        id: incomeId,
        user_id: user.id,
    });

    if (!income) {
        throw new Error("Income not found");
    }

    const {
        wallet_id,
        source,
        amount,
        description,
        date,
        isRecurring,
        frequency,
        creditDay,
    } = incomeData;

    if (!wallet_id) {
        throw new Error("Wallet is required");
    }

    if (!source) {
        throw new Error("Income source is required");
    }

    if (!amount || Number(amount) <= 0) {
        throw new Error("Amount must be greater than 0");
    }

    const session = await mongoose.startSession();

    session.startTransaction();

    try {

        const updatedIncome = {
            wallet_id,
            amount: Number(amount),
            source,
            description,
            date: date || income.date,
            isRecurring,
            frequency,
            creditDay,
        };

        await reconcileIncomeWallet({
            user,
            oldIncome: income,
            newIncome: updatedIncome,
            session,
        });

        income.wallet_id = updatedIncome.wallet_id;
        income.source = updatedIncome.source;
        income.amount = updatedIncome.amount;
        income.description = updatedIncome.description;
        income.date = updatedIncome.date;
        income.isRecurring = updatedIncome.isRecurring;
        income.frequency = updatedIncome.frequency;
        income.creditDay = updatedIncome.creditDay;

        await income.save({ session });

        await updateWalletTransaction({
            user_id: user.id,
            reference_type: "Income",
            reference_id: income.id,
            wallet_id: income.wallet_id,
            type: "Income",
            title: income.source,
            description: income.description,
            amount: income.amount,
            date: income.date,
            session,
        });

        await session.commitTransaction();

        return income.toObject();

    } catch (error) {

        if (session.inTransaction()) {
            await session.abortTransaction();
        }

        throw error;

    } finally {

        session.endSession();

    }

};