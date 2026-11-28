import { fileURLToPath } from "node:url";
import type { SkillCatalog } from "@modelcontextprotocol/server/ext/skills";
import { loadSkills } from "@modelcontextprotocol/server/ext/skills/node";
import type { ILogger } from "../../core/logger.js";

/**
 * The plugin's skill folders, served over MCP as-is.
 *
 * `src/features/skills/` and `dist/features/skills/` sit at the same depth
 * below the package root, so one relative path resolves for both the built
 * server and the TypeScript sources under vitest.
 */
export const SKILLS_ROOT = fileURLToPath(
	new URL("../../../plugins/touchdesigner/skills", import.meta.url),
);

/**
 * The skills ship inside the package and only change with a release, so a
 * listing can be cached and shared between users.
 */
const SKILLS_CACHE_HINT = { cacheScope: "public", ttlMs: 300_000 } as const;

/**
 * Build the MCP Skills extension (`io.modelcontextprotocol/skills`) catalog.
 *
 * Built once per process: it hashes every file, while servers are created per
 * request in HTTP mode. Returns `undefined` when the catalog cannot be built
 * (for example the skill folders are missing from a hand-made install), so the
 * tools keep working without skills instead of the server failing to start.
 */
export async function loadTouchDesignerSkills(
	logger: ILogger,
	root: string = SKILLS_ROOT,
): Promise<SkillCatalog | undefined> {
	const onWarning = ({ path, message }: { path: string; message: string }) =>
		logger.sendLog({
			data: `Skill skipped (${path}): ${message}`,
			level: "warning",
			logger: "Skills",
		});
	try {
		return await loadSkills(root, {
			cacheHint: SKILLS_CACHE_HINT,
			onWarning,
		});
	} catch (error) {
		logger.sendLog({
			data: `Skills disabled: ${error instanceof Error ? error.message : String(error)}`,
			level: "error",
			logger: "Skills",
		});
		return undefined;
	}
}
