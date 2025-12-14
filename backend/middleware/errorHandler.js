export default function errorHandler(err, req, res, next) {
	// simple centralized error handler
	// log for dev
	// eslint-disable-next-line no-console
	console.error(err);
	const status = err.status || 500;
	const message = err.message || "Server Error";
	res.status(status).json({ message });
}
