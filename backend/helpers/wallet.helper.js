import Wallet from "../models/Wallet.js";
// import WalletTransaction from "../models/WalletTransaction.js";
import {
    createWalletTransaction,
    updateWalletTransaction,
} from "./walletTransaction.helper.js";
import { generateId } from "./id.helper.js";


const creditWallet = async ({
  user_id,
  wallet_id,
  amount,
  type,
  title,
  description = "",
  date = new Date(),
  reference_type = null,
  reference_id = null,
  recordTransaction = true,
  session = null,
}) => {
  const wallet = await Wallet.findOne({
    id: wallet_id,
    user_id,
  }).session(session);

  if (!wallet) {
    throw new Error("Wallet not found");
  }

  wallet.balance += Number(amount);

  await wallet.save({ session });

  if (recordTransaction) {
    await createWalletTransaction({
      user_id,
      wallet_id,
      type,
      title,
      description,
      amount,
      date,
      reference_type,
      reference_id,
      session,
    });
  }

  return wallet;
};

const debitWallet = async ({
  user_id,
  wallet_id,
  amount,
  type,
  title,
  description = "",
  date = new Date(),
  reference_type = null,
  reference_id = null,
   recordTransaction = true,
  session = null,
}) => {
  const wallet = await Wallet.findOne({
    id: wallet_id,
    user_id,
  }).session(session);

  if (!wallet) {
    throw new Error("Wallet not found");
  }

  if (wallet.balance < Number(amount)) {
    throw new Error("Insufficient wallet balance");
  }

  wallet.balance -= Number(amount);

  await wallet.save({ session });

if (recordTransaction) {
  await createWalletTransaction({
    user_id,
    wallet_id,
    type,
    title,
    description,
    amount,
    date,
    reference_type,
    reference_id,
    session,
  });
}
  return wallet;
};

export {
    createWalletTransaction,
    updateWalletTransaction,
    creditWallet,
    debitWallet,
};
