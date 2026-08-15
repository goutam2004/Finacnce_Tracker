import * as incomeService from "../services/income.service.js";

export const getIncome = async (req, res) => {
    try {

        const income = await incomeService.getIncome(
            req.user.id
        );

        res.json(income);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            detail: error.message,
        });

    }
};

export const createIncome = async (req, res) => {

    try {

        const income = await incomeService.createIncome(
            req.user,
            req.body
        );

        res.status(201).json(income);

    } catch (error) {

        console.error(error);

        res.status(400).json({
            detail: error.message,
        });

    }

};

export const deleteIncome = async (req, res) => {

    try {

        const result = await incomeService.deleteIncome(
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

export const updateIncome = async (req, res) => {

    try {

        const income = await incomeService.updateIncome(
            req.user,
            req.params.id,
            req.body,
        );

        res.json(income);

    } catch (error) {

        console.error(error);

        res.status(400).json({
            detail: error.message,
        });

    }

};