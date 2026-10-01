import { createRecord, deleteRecord, getRecord, listRecords, updateRecord } from "../models/repository.js";

export const createClass = async (req, res, next) => {
	try {
		const cls = await createRecord("classes", req.body);
		res.status(201).json(cls);
	} catch (err) {
		next(err);
	}
};

export const listClasses = async (req, res, next) => {
	try {
		const classes = await listRecords("classes");
		res.json(classes);
	} catch (err) {
		next(err);
	}
};

export const getClass = async (req, res, next) => {
	try {
		const cls = await getRecord("classes", req.params.id);
		if (!cls) return res.status(404).json({ message: "Class not found" });
		res.json(cls);
	} catch (err) {
		next(err);
	}
};

export const updateClass = async (req, res, next) => {
	try {
		const cls = await updateRecord("classes", req.params.id, req.body);
		if (!cls) return res.status(404).json({ message: "Class not found" });
		res.json(cls);
	} catch (err) {
		next(err);
	}
};

export const deleteClass = async (req, res, next) => {
	try {
		const deleted = await deleteRecord("classes", req.params.id);
		if (!deleted) return res.status(404).json({ message: "Class not found" });
		res.json({ message: "Deleted" });
	} catch (err) {
		next(err);
	}
};

