import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { completeGymSetup, getCurrentUser } from "../../services/authService";

const initialForm = {
	organizationName: "",
	gymName: "",
	address: "",
	city: "",
	region: "",
	postalCode: "",
	country: "",
	contactPhone: "",
};

const GymSetupPage = () => {
	const navigate = useNavigate();
	const [form, setForm] = useState(initialForm);
	const [error, setError] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [isCheckingSession, setIsCheckingSession] = useState(true);

	useEffect(() => {
		let isActive = true;
		getCurrentUser()
			.then((user) => {
				if (!isActive) return;
				if (user.setupComplete) navigate("/dashboard", { replace: true });
			})
			.catch(() => {
				if (isActive) navigate("/login", { replace: true });
			})
			.finally(() => {
				if (isActive) setIsCheckingSession(false);
			});
		return () => { isActive = false; };
	}, [navigate]);

	const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = event.target;
		setForm((previous) => ({ ...previous, [name]: value }));
		if (error) setError("");
	};

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setIsLoading(true);
		setError("");
		try {
			await completeGymSetup(form);
			navigate("/dashboard", { replace: true });
		} catch (setupError) {
			setError(setupError instanceof Error ? setupError.message : "Unable to save gym details.");
		} finally {
			setIsLoading(false);
		}
	};

	const fieldClass = "mt-1 block w-full rounded border border-slate-300 bg-white px-3 py-2.5 text-slate-900 shadow-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20";
	const labelClass = "block text-sm font-medium text-slate-700";

	if (isCheckingSession) {
		return <main className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600">Loading your account...</main>;
	}

	return (
		<main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:py-16">
			<div className="mx-auto grid w-full max-w-5xl overflow-hidden border border-slate-200 bg-white shadow-sm lg:grid-cols-[0.8fr_1.2fr]">
				<aside className="flex flex-col justify-between bg-emerald-950 p-8 text-white sm:p-10">
					<div>
						<p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">GymFlow / Setup</p>
						<h1 className="mt-12 max-w-sm text-3xl font-semibold leading-tight">First, let’s set up your gym.</h1>
						<p className="mt-4 max-w-sm text-sm leading-6 text-emerald-100/80">Add your business and first location. You can add more locations as your operation grows.</p>
					</div>
					<div className="mt-12 border-t border-emerald-800 pt-5 text-sm text-emerald-100/70">01 <span className="ml-2">Business and location</span></div>
				</aside>

				<section className="p-6 sm:p-10">
					<div className="max-w-2xl">
						<p className="text-sm font-medium text-emerald-800">Your organization</p>
						<h2 className="mt-1 text-2xl font-semibold text-slate-950">Gym details</h2>
						<p className="mt-2 text-sm text-slate-600">This creates your business workspace and its first gym location.</p>

						{error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

						<form className="mt-7 space-y-5" onSubmit={handleSubmit}>
							<label className={labelClass}>
								Business name
								<input className={fieldClass} name="organizationName" autoComplete="organization" maxLength={160} required value={form.organizationName} onChange={handleChange} placeholder="e.g. Northside Fitness Group" />
							</label>
							<label className={labelClass}>
								First location name
								<input className={fieldClass} name="gymName" autoComplete="organization-title" maxLength={160} required value={form.gymName} onChange={handleChange} placeholder="e.g. Northside Fitness - Downtown" />
							</label>
							<label className={labelClass}>
								Street address
								<input className={fieldClass} name="address" autoComplete="street-address" maxLength={160} required value={form.address} onChange={handleChange} placeholder="Street and number" />
							</label>
							<div className="grid gap-5 sm:grid-cols-2">
								<label className={labelClass}>
									City
									<input className={fieldClass} name="city" autoComplete="address-level2" maxLength={160} required value={form.city} onChange={handleChange} />
								</label>
								<label className={labelClass}>
									State / region
									<input className={fieldClass} name="region" autoComplete="address-level1" maxLength={160} value={form.region} onChange={handleChange} />
								</label>
							</div>
							<div className="grid gap-5 sm:grid-cols-2">
								<label className={labelClass}>
									Postal code
									<input className={fieldClass} name="postalCode" autoComplete="postal-code" maxLength={32} value={form.postalCode} onChange={handleChange} />
								</label>
								<label className={labelClass}>
									Country
									<input className={fieldClass} name="country" autoComplete="country-name" maxLength={160} required value={form.country} onChange={handleChange} />
								</label>
							</div>
							<label className={labelClass}>
								Gym contact phone <span className="font-normal text-slate-500">(optional)</span>
								<input className={fieldClass} name="contactPhone" type="tel" autoComplete="tel" maxLength={32} value={form.contactPhone} onChange={handleChange} placeholder="+1 555 010 1234" />
							</label>
							<div className="flex justify-end border-t border-slate-200 pt-5">
								<button type="submit" disabled={isLoading} className="min-h-11 bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:cursor-wait disabled:opacity-60">
									{isLoading ? "Saving details..." : "Save and continue"}
								</button>
							</div>
						</form>
					</div>
				</section>
			</div>
		</main>
	);
};

export default GymSetupPage;