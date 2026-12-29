import { existsSync } from 'node:fs';

let loaded = false;

/** Reads a server env var, loading .env once for local dev. */
export function env(name: string): string | undefined {
	if (!loaded) {
		loaded = true;
		if (existsSync('.env')) {
			try {
				process.loadEnvFile('.env');
			} catch {
				// a malformed .env should not take the site down
			}
		}
	}
	return process.env[name];
}
