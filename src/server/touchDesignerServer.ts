import type { Transport } from "@modelcontextprotocol/server";
import { McpServer } from "@modelcontextprotocol/server";
import type { SkillsExtension } from "@modelcontextprotocol/server/ext/skills";
import type { ILogger } from "../core/logger.js";
import { ConsoleLogger } from "../core/logger.js";
import type { Result } from "../core/result.js";
import { MCP_SERVER_VERSION } from "../core/version.js";
import { registerPrompts } from "../features/prompts/index.js";
import { registerTools } from "../features/tools/index.js";
import { createTouchDesignerClient } from "../tdClient/index.js";
import type { TouchDesignerClient } from "../tdClient/touchDesignerClient.js";
import { ConnectionManager } from "./connectionManager.js";

/**
 * Capabilities supported by TouchDesigner MCP Server
 *
 * The `logging` capability was removed: MCP deprecates the Logging feature as
 * of protocol revision 2026-07-28 (SEP-2577) in favor of stderr logging.
 */
export interface TouchDesignerCapabilities {
	prompts: Record<string, never>;
	tools: Record<string, never>;
}

export interface TouchDesignerServerParams {
	tdClient?: TouchDesignerClient;
	/** Skills extension catalog to serve; built once per process, attached per server */
	skills?: SkillsExtension;
}

/**
 * TouchDesigner MCP Server implementation
 */
export class TouchDesignerServer {
	readonly server: McpServer;
	readonly logger: ILogger;
	readonly tdClient: TouchDesignerClient;
	private readonly connectionManager: ConnectionManager;

	/**
	 * Initialize TouchDesignerServer with proper dependency injection
	 */
	constructor(params: TouchDesignerServerParams = {}) {
		this.server = new McpServer(
			{
				name: "TouchDesigner",
				version: MCP_SERVER_VERSION,
			},
			{
				capabilities: {
					prompts: {},
					tools: {},
				},
			},
		);
		this.logger = new ConsoleLogger();

		this.tdClient =
			params.tdClient ?? createTouchDesignerClient({ logger: this.logger });

		this.connectionManager = new ConnectionManager(this.server, this.logger);

		this.registerAllFeatures();

		// Registers skills/list, skills/get, resources/directory/read and the
		// skill:// resources, and declares the extension and `resources`
		// capabilities. Must run before the server connects.
		params.skills?.attach(this.server);
	}

	/**
	 * Create a new TouchDesignerServer instance
	 *
	 * Factory method for creating server instances in multi-session scenarios.
	 * Each session should have its own server instance to maintain independent MCP protocol state.
	 *
	 * @returns McpServer instance ready for connection to a transport
	 *
	 * @example
	 * ```typescript
	 * // In TransportRegistry
	 * const serverFactory = () => TouchDesignerServer.create();
	 * const transport = await registry.getOrCreate(sessionId, body, serverFactory);
	 * ```
	 */
	static create(params: TouchDesignerServerParams = {}): McpServer {
		const instance = new TouchDesignerServer(params);
		return instance.server;
	}

	/**
	 * Connect to MCP transport
	 */
	async connect(transport: Transport): Promise<Result<void, Error>> {
		return this.connectionManager.connect(transport);
	}

	/**
	 * Disconnect from MCP transport
	 */
	async disconnect(): Promise<Result<void, Error>> {
		return this.connectionManager.disconnect();
	}

	/**
	 * Check if connected to MCP transport
	 */
	isConnectedToMCP(): boolean {
		return this.connectionManager.isConnected();
	}

	/**
	 * Register all features with the server
	 * Only called after all dependencies are initialized
	 */
	private registerAllFeatures(): void {
		registerPrompts(this.server, this.logger);
		registerTools(this.server, this.logger, this.tdClient);
	}
}
