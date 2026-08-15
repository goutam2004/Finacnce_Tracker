import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import * as incomeController from "../controllers/income.controller.js";

const router = express.Router();

router.get(
    "/",
    authenticate,
    incomeController.getIncome
);

router.post(
    "/",
    authenticate,
    incomeController.createIncome
);

router.delete(
    "/:id",
    authenticate,
    incomeController.deleteIncome
);

router.put(
    "/:id",
    authenticate,
    incomeController.updateIncome,
);

export default router;