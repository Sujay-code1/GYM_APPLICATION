import Trainer from "../models/Trainer.js";

export const createTrainer = async (req, res, next) => {
	try {
		const t = await Trainer.create(req.body);
		res.status(201).json(t);
	} catch (err) {
		next(err);
	}
};

export const listTrainers = async (req, res, next) => {
	try {
		const trainers = await Trainer.find().populate("user", "name email");
		res.json(trainers);
	} catch (err) {
		next(err);
	}
};

export const getTrainer = async (req, res, next) => {
	try {
		const t = await Trainer.findById(req.params.id).populate("user classes");
		if (!t) return res.status(404).json({ message: "Trainer not found" });
		res.json(t);
	} catch (err) {
		next(err);
	}
};

export const updateTrainer = async (req, res, next) => {
	try {
		const t = await Trainer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
		if (!t) return res.status(404).json({ message: "Trainer not found" });
		res.json(t);
	} catch (err) {
		next(err);
	}
};

export const deleteTrainer = async (req, res, next) => {
	try {
		const t = await Trainer.findByIdAndDelete(req.params.id);
		if (!t) return res.status(404).json({ message: "Trainer not found" });
		res.json({ message: "Deleted" });
	} catch (err) {
		next(err);
	}
};

