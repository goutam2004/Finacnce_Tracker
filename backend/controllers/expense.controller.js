import * as expenseService from "../services/expense.service.js";


export const getExpenses = async (req, res) => {
  try {
    const expenses = await expenseService.getExpenses(
      req.user.id,
      req.query.category
    );

    res.json(expenses);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      detail: "Failed to fetch expenses",
    });
  }
};

export const createExpense = async (req, res) => {
    try {

        const expense =
            await expenseService.createExpense(
                req.user,
                req.body
            );

        res.status(201).json(expense);

    } catch (error) {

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
            detail: error.message,
        });

    }
};

export const updateExpense = async (req, res) => {
    try {
        const expense = await expenseService.updateExpense(
            req.user,
            req.params.id,
            req.body
        );

        res.json(expense);
    } catch (error) {
        console.error(error);

        res.status(400).json({
            detail: error.message,
        });
    }
};

export const deleteExpense = async (req, res) => {

    try {

        const result = await expenseService.deleteExpense(
            req.user,
            req.params.id
        );

        res.json(result);

    } catch (error) {

        console.error(error);

        res.status(400).json({
            detail: error.message,
        });

    }

};