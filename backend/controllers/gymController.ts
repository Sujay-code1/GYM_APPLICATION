import { createOrganizationWithGym } from "../models/repository.js";

export const completeGymSetup = async (req, res, next) => {
	try {
		const { organizationName, gymName, address, city, region, postalCode, country, contactPhone } = req.body;
		const requiredValues = [organizationName, gymName, address, city, country];
		if (requiredValues.some((value) => typeof value !== "string" || !value.trim())) {
			return res.status(400).json({ message: "Business name, gym name, address, city, and country are required." });
		}
		if (requiredValues.some((value) => value.trim().length > 160)) {
			return res.status(400).json({ message: "Names and address fields must be 160 characters or fewer." });
		}

		const setup = await createOrganizationWithGym(req.user.id, {
			organizationName: organizationName.trim(),
			gymName: gymName.trim(),
			address: address.trim(),
			city: city.trim(),
			region: typeof region === "string" ? region.trim() : "",
			postalCode: typeof postalCode === "string" ? postalCode.trim() : "",
			country: country.trim(),
			contactPhone: typeof contactPhone === "string" ? contactPhone.trim() : "",
		});
		res.status(201).json(setup);
	} catch (error) {
		next(error);
	}
};