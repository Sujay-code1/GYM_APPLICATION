import { createRecord, deleteRecord, getRecord, listRecords, updateRecord } from "../models/repository.js";

export const createPayment = async (req, res, next) => {
	try {
		const p = await createRecord("payments", req.body);
		res.status(201).json(p);
	} catch (err) {
		next(err);
	}
};

export const listPayments = async (req, res, next) => {
	try {
		const payments = await listRecords("payments");
		res.json(payments);
	} catch (err) {
		next(err);
	}
};

export const getPayment = async (req, res, next) => {
	try {
		const p = await getRecord("payments", req.params.id);
		if (!p) return res.status(404).json({ message: "Payment not found" });
		res.json(p);
	} catch (err) {
		next(err);
	}
};

export const updatePayment = async (req, res, next) => {
	try {
		const p = await updateRecord("payments", req.params.id, req.body);
		if (!p) return res.status(404).json({ message: "Payment not found" });
		res.json(p);
	} catch (err) {
		next(err);
	}
};

export const deletePayment = async (req, res, next) => {
	try {
		const deleted = await deleteRecord("payments", req.params.id);
		if (!deleted) return res.status(404).json({ message: "Payment not found" });
		res.json({ message: "Deleted" });
	} catch (err) {
		next(err);
	}
};

