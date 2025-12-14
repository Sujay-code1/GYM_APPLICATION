import Payment from "../models/payment.js";

export const createPayment = async (req, res, next) => {
	try {
		const p = await Payment.create(req.body);
		res.status(201).json(p);
	} catch (err) {
		next(err);
	}
};

export const listPayments = async (req, res, next) => {
	try {
		const payments = await Payment.find().populate("member");
		res.json(payments);
	} catch (err) {
		next(err);
	}
};

export const getPayment = async (req, res, next) => {
	try {
		const p = await Payment.findById(req.params.id).populate("member");
		if (!p) return res.status(404).json({ message: "Payment not found" });
		res.json(p);
	} catch (err) {
		next(err);
	}
};

export const updatePayment = async (req, res, next) => {
	try {
		const p = await Payment.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
		if (!p) return res.status(404).json({ message: "Payment not found" });
		res.json(p);
	} catch (err) {
		next(err);
	}
};

export const deletePayment = async (req, res, next) => {
	try {
		const p = await Payment.findByIdAndDelete(req.params.id);
		if (!p) return res.status(404).json({ message: "Payment not found" });
		res.json({ message: "Deleted" });
	} catch (err) {
		next(err);
	}
};

