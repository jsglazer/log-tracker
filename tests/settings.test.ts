import { describe, expect, it } from "vitest";

import { DEFAULT_SETTINGS, normalizeSettings } from "../src/core/settings";

describe("normalizeSettings", () => {
	it("returns the defaults for missing or non-object data", () => {
		for (const raw of [null, undefined, "x", 42, true, [], ["timeFormat"]]) {
			expect(normalizeSettings(raw)).toEqual(DEFAULT_SETTINGS);
		}
	});

	it("keeps every well-typed stored value", () => {
		const stored = {
			timeFormat: "HH:mm:ss",
			prefix: "<",
			suffix: ">",
			useUTC: true,
			elapsedEnabled: false,
			elapsedStyle: "auto",
			trigger: ";;t",
		};
		expect(normalizeSettings(stored)).toEqual(stored);
	});

	it("falls back per field, keeping valid neighbours of a bad value", () => {
		const result = normalizeSettings({
			timeFormat: 123,
			prefix: null,
			suffix: "]]",
			useUTC: "true",
			elapsedEnabled: 0,
			elapsedStyle: "minutes",
			trigger: ["-[t]"],
		});
		expect(result).toEqual({ ...DEFAULT_SETTINGS, suffix: "]]" });
	});

	it("accepts an empty string, which is a valid prefix or suffix", () => {
		expect(normalizeSettings({ prefix: "", suffix: "" })).toEqual({
			...DEFAULT_SETTINGS,
			prefix: "",
			suffix: "",
		});
	});

	it("drops unknown keys rather than carrying them into settings", () => {
		const result = normalizeSettings({ elapsedStyle: "auto", legacyField: 1, __proto__x: 2 });
		expect(Object.keys(result).sort()).toEqual(Object.keys(DEFAULT_SETTINGS).sort());
		expect(result.elapsedStyle).toBe("auto");
	});
});
