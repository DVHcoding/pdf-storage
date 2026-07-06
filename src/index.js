export default {
	async fetch(request, env, ctx) {
		const url = new URL(request.url);

		// Xử lý preflight
		if (request.method === 'OPTIONS') {
			return new Response(null, {
				headers: {
					'Access-Control-Allow-Origin': '*',
					'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
					'Access-Control-Allow-Headers': 'Range',
				},
			});
		}

		// Lấy tag + filename từ query, vd: ?tag=1.0.1&file=bk2LU7EQMqlY8eCJew_r0.pdf
		const tag = url.searchParams.get('tag');
		const file = url.searchParams.get('file');

		if (!tag || !file) {
			return new Response('Missing tag or file query param', { status: 400 });
		}

		// Cache API: cache key dựa theo URL (tag + file), KHÔNG kèm Range,
		// nên tất cả các Range request của cùng 1 file sẽ share chung 1 bản cache.
		const cache = caches.default;
		let response = await cache.match(request);

		if (response) {
			// Đã có trong cache của PoP này -> trả về ngay, không gọi lại GitHub
			return response;
		}

		const githubUrl = `https://github.com/DVHcoding/MyLocation/releases/download/${tag}/${file}`;

		// Lần đầu: luôn fetch FULL file (không forward Range) để cache trọn vẹn object.
		// Cache API của Cloudflare sẽ tự động cắt Range cho các request sau dựa trên object đầy đủ này.
		const upstream = await fetch(githubUrl);

		const newHeaders = new Headers(upstream.headers);
		newHeaders.set('Access-Control-Allow-Origin', '*');
		newHeaders.set('Accept-Ranges', 'bytes');
		newHeaders.set('Content-Type', 'application/pdf'); // ép đúng type, GitHub trả về octet-stream
		newHeaders.delete('Content-Disposition'); // bỏ để tránh browser/WebViewer coi là file tải về
		newHeaders.set('Cache-Control', 'public, max-age=31536000, immutable'); // file trong 1 release tag coi như bất biến

		response = new Response(upstream.body, {
			status: upstream.status,
			headers: newHeaders,
		});

		// Lưu vào cache của edge PoP này (chạy nền, không chặn response trả về client)
		ctx.waitUntil(cache.put(request, response.clone()));

		return response;
	},
};
