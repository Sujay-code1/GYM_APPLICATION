import { createRecord, deleteRecord, getRecord, listRecords, updateRecord } from "../models/repository.js";

export const createTrainer = async (req, res, next) => {
	try {
		const t = await createRecord("trainers", req.body);
		res.status(201).json(t);
	} catch (err) {
		next(err);
	}
};

export const listTrainers = async (req, res, next) => {
	try {
		const trainers = await listRecords("trainers");
		res.json(trainers);
	} catch (err) {
		next(err);
	}
};

export const getTrainer = async (req, res, next) => {
	try {
		const t = await getRecord("trainers", req.params.id);
		if (!t) return res.status(404).json({ message: "Trainer not found" });
		res.json(t);
	} catch (err) {
		next(err);
	}
};

export const updateTrainer = async (req, res, next) => {
	try {
		const t = await updateRecord("trainers", req.params.id, req.body);
		if (!t) return res.status(404).json({ message: "Trainer not found" });
		res.json(t);
	} catch (err) {
		next(err);
	}
};

export const deleteTrainer = async (req, res, next) => {
	try {
		const deleted = await deleteRecord("trainers", req.params.id);
		if (!deleted) return res.status(404).json({ message: "Trainer not found" });
		res.json({ message: "Deleted" });
	} catch (err) {
		next(err);
	}
};

