import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { addPost, newId, uploadsDir } from '../../lib/db';

export const prerender = false;

const MAX_SIZE = 8 * 1024 * 1024; // 8 MB

export const POST: APIRoute = async ({ request }) => {
	// simple rate-limit: 1 upload per 10s per IP
	const ip = request.headers.get('x-forwarded-for') ?? 'local';
	const rl = globalThis as any;
	rl.__rl = rl.__rl ?? new Map();
	const last = rl.__rl.get(ip) ?? 0;
	const now = Date.now();
	if (now - last < 10_000) {
		return json({ error: 'Espera unos segundos entre subidas.' }, 429);
	}
	rl.__rl.set(ip, now);

	let form: FormData;
	try {
		form = await request.formData();
	} catch {
		return json({ error: 'Formulario inválido.' }, 400);
	}

	const location = String(form.get('location') ?? '').trim().slice(0, 120);
	const comment = String(form.get('comment') ?? '').trim().slice(0, 500);
	const file = form.get('image');

	if (!location) return json({ error: 'Falta la ubicación.' }, 400);
	if (!(file instanceof File) || file.size === 0) return json({ error: 'Falta la imagen.' }, 400);
	if (file.size > MAX_SIZE) return json({ error: 'Imagen muy grande (máx 8MB).' }, 400);
	if (!file.type.startsWith('image/')) return json({ error: 'El archivo debe ser una imagen.' }, 400);

	const id = newId();
	const filename = `${id}.webp`;
	const buffer = Buffer.from(await file.arrayBuffer());

	try {
		// re-encode to webp: kills exif/GPS data + normalizes format
		await sharp(buffer)
			.rotate()
			.resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
			.webp({ quality: 82 })
			.toFile(path.join(uploadsDir(), filename));
	} catch {
		return json({ error: 'No se pudo procesar la imagen.' }, 400);
	}

	addPost({ id, image: filename, location, comment, createdAt: now, ip });
	return json({ ok: true, id }, 201);
};

function json(body: unknown, status = 200) {
	return new Response(JSON.stringify(body), {
		status,
		headers: { 'content-type': 'application/json' },
	});
}