import type { Browser, ConnectOptions, Page } from "rebrowser-puppeteer-core";
import type { GhostCursor } from "ghost-cursor";
import type { Options as ChromeLauncherOptions } from "chrome-launcher";
import type { PuppeteerExtraPlugin } from "puppeteer-extra";

export interface ProxyOptions {
	host: string;
	port: number;
	username?: string;
	password?: string;
}

export interface Options {
	args?: string[];
	headless?: boolean | "new" | "shell" | "auto";
	customConfig?: ChromeLauncherOptions;
	proxy?: ProxyOptions;
	turnstile?: boolean;
	connectOption?: ConnectOptions;
	disableXvfb?: boolean;
	plugins?: PuppeteerExtraPlugin[];
	ignoreAllFlags?: boolean;
}

export interface PageWithCursor extends Page {
	realClick: GhostCursor["click"];
	realCursor: GhostCursor;
}

export interface ConnectResult {
	browser: Browser;
	page: PageWithCursor;
}

export function connect(options?: Options): Promise<ConnectResult>;
