import ClassModel from "../models/Class.js";

export const createClass = async (req, res, next) => {
	try {
		const cls = await ClassModel.create(req.body);
		res.status(201).json(cls);
	} catch (err) {
		next(err);
	}
};

export const listClasses = async (req, res, next) => {
	try {
		const classes = await ClassModel.find().populate("trainer", "user");
		res.json(classes);
	} catch (err) {
		next(err);
	}
};

export const getClass = async (req, res, next) => {
	try {
		const cls = await ClassModel.findById(req.params.id).populate("trainer attendees");
		if (!cls) return res.status(404).json({ message: "Class not found" });
		res.json(cls);
	} catch (err) {
		next(err);
	}
};

export const updateClass = async (req, res, next) => {
	try {
		const cls = await ClassModel.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
		if (!cls) return res.status(404).json({ message: "Class not found" });
		res.json(cls);
	} catch (err) {
		next(err);
	}
};

export const deleteClass = async (req, res, next) => {
	try {
		const cls = await ClassModel.findByIdAndDelete(req.params.id);
		if (!cls) return res.status(404).json({ message: "Class not found" });
		res.json({ message: "Deleted" });
	} catch (err) {
		next(err);
	}
};

