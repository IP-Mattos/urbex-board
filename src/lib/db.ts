import fs from 'node:fs';
import path from 'node:path';

export interface Post {
	id: string;
	image: string;
	location: string;
	comment: string;
	createdAt: number;
	ip: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'posts.json');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

export function loadPosts(): Post[] {
	try {
		return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
	} catch {
		return [];
	}
}

export function savePosts(posts: Post[]) {
	fs.writeFileSync(DB_FILE, JSON.stringify(posts, null, 2));
}

export function addPost(post: Post) {
	const posts = loadPosts();
	posts.unshift(post);
	// keep last 500 posts in the board
	savePosts(posts.slice(0, 500));
}

export function getPost(id: string): Post | undefined {
	return loadPosts().find((p) => p.id === id);
}

export function uploadsDir() {
	return UPLOADS_DIR;
}

export function newId(): string {
	return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}