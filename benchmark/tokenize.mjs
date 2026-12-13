import { performance } from "node:perf_hooks";
import { tokenize } from "../build/tokenize.js";

// Run after yarn build on both branches.
const art = Array.from({ length: 160 }, (_, i) => `\x1b[38;2;42;${i};90m█`).join("");
const cases = [
	["short label", "Now playing"],
	["plain text", "plain text ".repeat(500)],
	["colored blocks", art],
	["mixed text", "界e\u0301👩‍💻".repeat(500)],
	["emoji at end", art + "🙂"],
	["early clip", "a".repeat(100000), 10],
];

for (const [name, text, limit] of cases) {
	const times = [];
	for (let sample = 0; sample < 7; sample++) {
		const start = performance.now();
		for (let i = 0; i < 100; i++) tokenize(text, limit);
		times.push((performance.now() - start) * 10);
	}
	times.sort((a, b) => a - b);
	console.log(name, times[3].toFixed(2), "µs/call");
}
