import WalletTransaction from "../models/WalletTransaction.js";
import { generateId } from "./id.helper.js";

export const createWalletTransaction = async ({
  user_id,
  wallet_id,
  type,
  title,
  description = "",
  amount,
  date = new Date(),
  reference_type = null,
  reference_id = null,
  session = null,
}) => {
  const transaction = new WalletTransaction({
    id: generateId(),
    user_id,
    wallet_id,
    type,
    title,
    description,
    amount: Number(amount),
    date,
    reference_type,
    reference_id,
  });

  await transaction.save({ session });

  return transaction;
};

export const updateWalletTransaction = async ({
    user_id,
    reference_type,
    reference_id,
    wallet_id,
    type,
    title,
    description,
    amount,
    date,
    session = null,
}) => {

    await WalletTransaction.updateOne(
        {
            user_id,
            reference_type,
            reference_id,
        },
        {
            $set: {
                wallet_id,
                type,
                title,
                description,
                amount,
                date,
            },
        },
        {
            session,
        }
    );

};

export const deleteWalletTransaction = async ({
    reference_type,
    reference_id,
    session,
}) => {

    return WalletTransaction.deleteOne(
        {
            reference_type,
            reference_id,
        },
        {
            session,
        }
    );

};

export const getWalletTransaction = async ({
    reference_type,
    reference_id,
}) => {
    return WalletTransaction.findOne({
        reference_type,
        reference_id,
    });
};

export const getWalletTransactions = async ({
    walletId,
    userId,
    filters = {},
}) => {
    return WalletTransaction.find({
        wallet_id: walletId,
        user_id: userId,
        ...filters,
    }).sort({ createdAt: -1 });
};