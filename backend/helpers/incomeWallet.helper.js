import {
    creditWallet,
    debitWallet,
} from "./wallet.helper.js";

export const rollbackIncomeWallet = async ({
    user,
    income,
    session,
}) => {

    if (!income.wallet_id) {
        return;
    }

    await debitWallet({
        userId: user.id,
        walletId: income.wallet_id,
        amount: income.amount,
        session,
        reference_type: "Income",
        reference_id: income.id,
    });

};

export const reconcileIncomeWallet = async ({
    user,
    oldIncome,
    newIncome,
    session,
}) => {

    const oldAmount = oldIncome.amount;
    const oldWalletId = oldIncome.wallet_id;

    const newAmount = newIncome.amount;
    const newWalletId = newIncome.wallet_id;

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

            await creditWallet({
                userId: user.id,
                walletId: oldWalletId,
                amount: difference,
                session,
                reference_type: "Income",
                reference_id: oldIncome.id,
            });

        } else if (difference < 0) {

            await debitWallet({
                userId: user.id,
                walletId: oldWalletId,
                amount: Math.abs(difference),
                session,
                reference_type: "Income",
                reference_id: oldIncome.id,
            });

        }

        return;
    }

    // Wallet changed

    if (oldWalletId) {

        await debitWallet({
            userId: user.id,
            walletId: oldWalletId,
            amount: oldAmount,
            session,
            reference_type: "Income",
            reference_id: oldIncome.id,
        });

    }

    if (newWalletId) {

        await creditWallet({
            userId: user.id,
            walletId: newWalletId,
            amount: newAmount,
            session,
            reference_type: "Income",
            reference_id: oldIncome.id,
        });

    }

};