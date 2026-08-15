import {
    debitWallet,
    creditWallet,
} from "./wallet.helper.js";

export const reconcileExpenseWallet = async ({
    user,
    oldExpense,
    newExpense,
    session,
}) => {

    const oldAmount = oldExpense.amount;
    const oldWalletId = oldExpense.wallet_id;

    const newAmount = newExpense.amount;
    const newWalletId = newExpense.wallet_id;

    // No wallet involved
    if (!oldWalletId && !newWalletId) {
        return;
    }

    // Same wallet
    if (
        oldWalletId &&
        oldWalletId === newWalletId
    ) {

        const difference = newAmount - oldAmount;

        if (difference > 0) {

            await debitWallet({
                userId: user.id,
                walletId: oldWalletId,
                amount: difference,
                session,
                reference_type: "expense",
                reference_id: oldExpense.id,
            });

        } else if (difference < 0) {

            await creditWallet({
                userId: user.id,
                walletId: oldWalletId,
                amount: Math.abs(difference),
                session,
                reference_type: "expense",
                reference_id: oldExpense.id,
            });

        }

        return;
    }

    // Wallet changed

    if (oldWalletId) {

        await creditWallet({
            userId: user.id,
            walletId: oldWalletId,
            amount: oldAmount,
            session,
            reference_type: "expense",
            reference_id: oldExpense.id,
        });

    }

    if (newWalletId) {

        await debitWallet({
            userId: user.id,
            walletId: newWalletId,
            amount: newAmount,
            session,
            reference_type: "expense",
            reference_id: oldExpense.id,
        });

    }

};

export const rollbackExpenseWallet = async ({
    user,
    expense,
    session,
}) => {

    if (!expense.wallet_id) {
        return;
    }

    await creditWallet({
        userId: user.id,
        walletId: expense.wallet_id,
        amount: expense.amount,
        session,
        reference_type: "expense",
        reference_id: expense.id,
    });

};