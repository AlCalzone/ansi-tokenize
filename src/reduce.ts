import {
	endCodesSet,
	isIntensityCode,
	isLinkCode,
	isResetCode,
	normalizeLinkEndCode,
} from "./ansiCodes.js";
import type { AnsiCode } from "./tokenize.js";

/** Reduces the given array of ANSI codes to the minimum necessary to render with the same style */
export function reduceAnsiCodes(codes: readonly AnsiCode[]): AnsiCode[] {
	return reduceAnsiCodesIncremental([], codes);
}

/** Like {@link reduceAnsiCodes}, but assumes that `codes` is already reduced. Further reductions are only done for the items in `newCodes`. */
export function reduceAnsiCodesIncremental(
	codes: readonly AnsiCode[],
	newCodes: readonly AnsiCode[],
): AnsiCode[] {
	let ret: AnsiCode[] = [...codes];
	for (const code of newCodes) {
		if (isResetCode(code.code)) {
			// Reset code, disable all text styles. Hyperlinks are not a text style and stay open.
			ret = ret.filter((retCode) => isLinkCode(retCode.code));
		} else if (endCodesSet.has(code.code)) {
			// This is an end code, disable all matching start codes
			const endCode = normalizeLinkEndCode(code.code);
			ret = ret.filter((retCode) => normalizeLinkEndCode(retCode.endCode) !== endCode);
		} else {
			// This is a start code. Remove codes it "overrides", then add it.
			// If a new code has the same endCode, it "overrides" existing ones.
			// Special case: Intensity codes (1m, 2m) can coexist (both end with 22m).
			// We only add those if the exact same code is not already present.
			if (isIntensityCode(code)) {
				if (
					!ret.find(
						(retCode) => retCode.code === code.code && retCode.endCode === code.endCode,
					)
				) {
					ret.push(code);
				}
			} else {
				const endCode = normalizeLinkEndCode(code.endCode);
				ret = ret.filter((retCode) => normalizeLinkEndCode(retCode.endCode) !== endCode);
				ret.push(code);
			}
		}
	}
	return ret;
}
