import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";

import * as expenseController from "../controllers/expense.controller.js";

const router = express.Router();

router.get("/", authenticate, expenseController.getExpenses);

router.post("/", authenticate, expenseController.createExpense);

router.put("/:id", authenticate, expenseController.updateExpense);

router.delete("/:id", authenticate, expenseController.deleteExpense);

export default router;
