export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    if (response.status !== 200 || new URL(request.url).pathname !== "/img/astounding.mp4") {
      return response;
    }

    const headers = new Headers(response.headers);
    headers.set("Accept-Ranges", "bytes");
    const range = /^bytes=(\d*)-(\d*)$/i.exec(request.headers.get("Range") ?? "");
    const ifRange = request.headers.get("If-Range");
    const matchesValidator = !ifRange || (ifRange.startsWith('"') && ifRange === headers.get("ETag"));
    if (request.method !== "GET" || !range || (!range[1] && !range[2]) || !matchesValidator) {
      return new Response(response.body, { headers });
    }

    const bytes = await response.arrayBuffer();
    const size = bytes.byteLength;
    const [, first, last] = range;
    const start = first ? Number(first) : Math.max(0, size - Number(last));
    const end = first && last ? Math.min(Number(last), size - 1) : size - 1;
    headers.delete("Content-Encoding");

    if (start > end) {
      headers.set("Content-Range", `bytes */${size}`);
      headers.set("Content-Length", "0");
      return new Response(null, { status: 416, headers });
    }

    const length = end - start + 1;
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    headers.set("Content-Length", String(length));
    return new Response(new Uint8Array(bytes, start, length), { status: 206, headers });
  },
};
