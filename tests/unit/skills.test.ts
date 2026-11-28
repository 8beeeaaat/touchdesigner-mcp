import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { ILogger } from "../../src/core/logger.js";
import {
	loadTouchDesignerSkills,
	SKILLS_ROOT,
} from "../../src/features/skills/index.js";
import { TouchDesignerServer } from "../../src/server/touchDesignerServer.js";

const logger = (): ILogger => ({ sendLog: vi.fn() });

const skillFolders = readdirSync(SKILLS_ROOT, { withFileTypes: true })
	.filter((entry) => entry.isDirectory())
	.map((entry) => entry.name)
	.sort();

describe("loadTouchDesignerSkills", () => {
	it("serves every plugin skill as skill://<name>/SKILL.md with no warnings", async () => {
		const log = logger();
		const catalog = await loadTouchDesignerSkills(log);

		expect(catalog).toBeDefined();
		expect(log.sendLog).not.toHaveBeenCalled();
		expect(catalog?.entries.map((skill) => skill.uri)).toEqual(
			skillFolders.map((name) => `skill://${name}/SKILL.md`),
		);
		for (const skill of catalog?.entries ?? []) {
			expect(skill.uri).toBe(`skill://${skill.frontmatter.name}/SKILL.md`);
			expect(skill.frontmatter.description).toEqual(expect.any(String));
		}
	});

	it("publishes a complete manifest whose digests and sizes match the files", async () => {
		const catalog = await loadTouchDesignerSkills(logger());
		const fundamentals = catalog?.entries.find(
			(skill) => skill.frontmatter.name === "fundamentals",
		);
		expect(Array.isArray(fundamentals?.resources)).toBe(true);
		const resources = fundamentals?.resources as Array<{
			uri: string;
			digest: string;
			size: number;
		}>;

		expect(resources.map((r) => r.uri).sort()).toEqual([
			"skill://fundamentals/SKILL.md",
			"skill://fundamentals/references/operator-guide.md",
			"skill://fundamentals/references/python-patterns.md",
			"skill://fundamentals/scripts/dump_operator_pars.py",
		]);
		for (const { uri, digest, size } of resources) {
			const bytes = readFileSync(
				join(SKILLS_ROOT, uri.slice("skill://".length)),
			);
			expect(size).toBe(bytes.byteLength);
			expect(digest).toBe(
				`sha256:${createHash("sha256").update(bytes).digest("hex")}`,
			);
		}
	});

	it("returns undefined and logs instead of throwing when the skill folder is missing", async () => {
		const log = logger();
		const catalog = await loadTouchDesignerSkills(
			log,
			join(SKILLS_ROOT, "does-not-exist"),
		);

		expect(catalog).toBeUndefined();
		expect(log.sendLog).toHaveBeenCalledWith(
			expect.objectContaining({ level: "error", logger: "Skills" }),
		);
	});

	it("can be attached to many server instances from one catalog", async () => {
		const skills = await loadTouchDesignerSkills(logger());
		expect(() => {
			TouchDesignerServer.create({ skills });
			TouchDesignerServer.create({ skills });
		}).not.toThrow();
	});
});
