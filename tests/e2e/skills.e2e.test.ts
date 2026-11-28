import {
	Client,
	StreamableHTTPClientTransport,
} from "@modelcontextprotocol/client";
import {
	SKILLS_EXTENSION_ID,
	SkillsClient,
} from "@modelcontextprotocol/client/ext/skills";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import {
	assertBuilt,
	CLI_PATH,
	type HttpServerHandle,
	startHttpServer,
	TD_ARGS,
	uniquePort,
} from "./helpers/serverProcess.js";

/**
 * E2E: the MCP Skills extension (`io.modelcontextprotocol/skills`) served by
 * the BUILT server, on both transports. `SkillsClient.read` checks each file's
 * size, SHA-256 digest and frontmatter against the published entry, so a pass
 * here means the wire format is what a conforming host verifies.
 */
const SKILL_NAMES = [
	"debug",
	"fundamentals",
	"launch",
	"overview",
	"perf",
	"python-api",
	"setup",
	"snapshot",
];

async function exerciseSkills(client: Client) {
	expect(
		client.getServerCapabilities()?.extensions?.[SKILLS_EXTENSION_ID],
	).toEqual({ directoryRead: true });
	expect(client.getServerCapabilities()?.resources).toBeDefined();

	const skills = new SkillsClient(client);
	expect(skills.supported).toBe(true);
	expect(skills.directoryRead).toBe(true);

	const listing = await skills.list();
	expect(listing.invalid).toEqual([]);
	expect(listing.skills.map((s) => s.frontmatter.name)).toEqual(SKILL_NAMES);
	expect(listing.cacheScope).toBe("public");

	const { skill } = await skills.get("skill://fundamentals/SKILL.md");
	const main = await skills.read(skill);
	expect(main.verified).toBe(true);
	expect(main.frontmatter?.name).toBe("fundamentals");

	// Relative reference from SKILL.md, resolved against the skill root
	const reference = await skills.read(skill, "references/operator-guide.md");
	expect(reference.verified).toBe(true);

	const { resources } = await skills.readDirectory(
		"skill://fundamentals/references",
	);
	expect(resources.map((r) => r.uri).sort()).toEqual([
		"skill://fundamentals/references/operator-guide.md",
		"skill://fundamentals/references/python-patterns.md",
	]);

	await expect(
		skills.get("skill://not-a-skill/SKILL.md"),
	).rejects.toMatchObject({ code: -32602 });
}

describe("E2E: Skills extension", () => {
	let client: Client | null = null;
	let server: HttpServerHandle;

	beforeAll(async () => {
		assertBuilt();
		server = await startHttpServer(uniquePort(1));
	}, 30_000);

	afterAll(async () => {
		await server.stop();
	});

	afterEach(async () => {
		if (client) {
			await client.close();
			client = null;
		}
	});

	it("serves skills over stdio (2026-07-28)", async () => {
		client = new Client(
			{ name: "e2e-skills-stdio", version: "0.0.1" },
			{ versionNegotiation: { mode: "auto" } },
		);
		await client.connect(
			new StdioClientTransport({
				args: [CLI_PATH, ...TD_ARGS],
				command: process.execPath,
				stderr: "ignore",
			}),
		);
		expect(client.getProtocolEra()).toBe("modern");
		await exerciseSkills(client);
	}, 30_000);

	it("serves skills over Streamable HTTP (2026-07-28)", async () => {
		client = new Client(
			{ name: "e2e-skills-http", version: "0.0.1" },
			{ versionNegotiation: { mode: "auto" } },
		);
		await client.connect(
			new StreamableHTTPClientTransport(new URL(server.mcpUrl)),
		);
		expect(client.getProtocolEra()).toBe("modern");
		await exerciseSkills(client);
	}, 30_000);

	it("still exposes skill files as plain resources to 2025-era clients", async () => {
		client = new Client({ name: "e2e-skills-legacy", version: "0.0.1" });
		await client.connect(
			new StreamableHTTPClientTransport(new URL(server.mcpUrl)),
		);
		expect(client.getProtocolEra()).toBe("legacy");

		const { contents } = await client.readResource({
			uri: "skill://setup/SKILL.md",
		});
		expect(contents[0]).toMatchObject({
			mimeType: "text/markdown",
			uri: "skill://setup/SKILL.md",
		});
	}, 30_000);
});
