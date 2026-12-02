/**
 * Plugin settings and their v1 defaults.
 *
 * Pure data: this module imports nothing at all, and in particular nothing from
 * `obsidian`. The wrapper around a stamp is `prefix`/`suffix` rather than part
 * of `timeFormat`, because dayjs treats square brackets in a format string as
 * literal-escape syntax -- baking `[` and `]` into the format would render the
 * tokens inside them as literal text.
 */

/** How the elapsed tag is rendered. */
export type ElapsedStyle = "hms" | "auto";

export interface LogTrackerSettings {
	/** dayjs format tokens used to render and to strictly re-parse a timestamp. */
	readonly timeFormat: string;
	/** Literal text placed immediately before the timestamp. */
	readonly prefix: string;
	/** Literal text placed immediately after the elapsed slot. */
	readonly suffix: string;
	/** Render and interpret timestamps in UTC rather than the local zone. */
	readonly useUTC: boolean;
	/** Append the elapsed-since-previous-stamp tag. */
	readonly elapsedEnabled: boolean;
	/** `hms` always shows hours; `auto` drops the hours group below one hour. */
	readonly elapsedStyle: ElapsedStyle;
	/** Literal keyword that expands into a stamped bullet when followed by a space. */
	readonly trigger: string;
}

/**
 * v1 defaults. These deliberately diverge from the reference plugin's `HH:mm`
 * / UTC-true defaults: elapsed math needs both a seconds component (so short
 * intervals are visible) and a date component (so day rollovers are real
 * arithmetic rather than a guess).
 */
export const DEFAULT_SETTINGS: LogTrackerSettings = {
	timeFormat: "YYYY-MM-DD - HH:mm:ss",
	prefix: "[",
	suffix: "]",
	useUTC: false,
	elapsedEnabled: true,
	elapsedStyle: "hms",
	trigger: "-[t]",
};

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringOr(value: unknown, fallback: string): string {
	return typeof value === "string" ? value : fallback;
}

function booleanOr(value: unknown, fallback: boolean): boolean {
	return typeof value === "boolean" ? value : fallback;
}

function styleOr(value: unknown, fallback: ElapsedStyle): ElapsedStyle {
	return value === "hms" || value === "auto" ? value : fallback;
}

/**
 * Build a well-typed settings object from whatever `loadData()` returned.
 *
 * Each field is checked on its own: a value of the wrong type (or an
 * `elapsedStyle` outside the enum) falls back to its default, while the valid
 * fields beside it are kept. Unknown keys are dropped, and a non-object input
 * (`null`, an array, a string) yields the defaults.
 */
export function normalizeSettings(raw: unknown): LogTrackerSettings {
	const stored = isRecord(raw) ? raw : {};
	const d = DEFAULT_SETTINGS;
	return {
		timeFormat: stringOr(stored.timeFormat, d.timeFormat),
		prefix: stringOr(stored.prefix, d.prefix),
		suffix: stringOr(stored.suffix, d.suffix),
		useUTC: booleanOr(stored.useUTC, d.useUTC),
		elapsedEnabled: booleanOr(stored.elapsedEnabled, d.elapsedEnabled),
		elapsedStyle: styleOr(stored.elapsedStyle, d.elapsedStyle),
		trigger: stringOr(stored.trigger, d.trigger),
	};
}
