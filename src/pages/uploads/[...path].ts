import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import { uploadsDir } from '../../lib/db';

export const prerender = false;

export const GET: APIRoute = async ({ params }) => {
	const file = String(params.path ?? '');
	// path traversal guard
	if (!/^[a-z0-9]+\.webp$/i.test(file)) {
		return new Response('Not found', { status: 404 });
	}
	const full = path.join(uploadsDir(), file);
	if (!fs.existsSync(full)) return new Response('Not found', { status: 404 });

	const data = fs.readFileSync(full);
	return new Response(data, {
		headers: {
			'content-type': 'image/webp',
			'cache-control': 'public, max-age=31536000, immutable',
		},
	});
};