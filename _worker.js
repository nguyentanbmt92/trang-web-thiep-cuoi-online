/* =====================================================================
   CLOUDFLARE PAGES – RÚT GỌN LINK BẰNG TÊN MIỀN CỦA BẠN (vd: ten-du-an.pages.dev/abc123)
   Cần gắn 1 kho KV tên biến LINKS (xem HUONG-DAN-CLOUDFLARE.txt). Chưa gắn thì nút rút gọn
   tự dùng is.gd như cũ, website vẫn chạy bình thường.
   (Trên hosting PHP như Tenten thì file này không dùng tới – rg.php / go.php lo việc đó.)
   ===================================================================== */
const ABC = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const code = n => { const b = crypto.getRandomValues(new Uint8Array(n)); return [...b].map(x => ABC[x % ABC.length]).join(''); };
async function sha(s) { const h = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(s)); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); }

/* =====================================================================
   XÁC NHẬN THAM DỰ TỰ ĐỘNG (RSVP) – cần gắn 1 kho D1, tên biến DB (xem HUONG-DAN-CLOUDFLARE.txt).
   - Mỗi thiệp có 1 "mã quản lý" bí mật (chỉ cô dâu chú rể giữ). Mã thiệp công khai = 16 ký tự đầu
     của SHA-256(mã quản lý) → khách chỉ biết mã thiệp, không thể suy ra mã quản lý để xem danh sách.
   - Bảng dữ liệu tự tạo ở lần chạy đầu, không cần gõ lệnh SQL.
   ===================================================================== */
let rsvpReady = false;
async function rsvpInit(db) {
  if (rsvpReady) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS rsvp (rid INTEGER PRIMARY KEY AUTOINCREMENT, inv TEXT NOT NULL, dev TEXT NOT NULL, nname TEXT NOT NULL,
      name TEXT, yes INTEGER, attend TEXT, side TEXT, cnt TEXT, wish TEXT, ip TEXT, ts INTEGER, UNIQUE(inv, dev, nname))`),
    db.prepare('CREATE INDEX IF NOT EXISTS rsvp_inv ON rsvp(inv, ts)'),
    db.prepare('CREATE INDEX IF NOT EXISTS rsvp_ip ON rsvp(ip, ts)'),
  ]);
  rsvpReady = true;
}
async function sha256(s) { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); }
const cut = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, n);
async function rsvpApi(req, env, p) {
  if (p === '/api/rsvp/status') return json({ ok: !!env.DB });
  if (req.method !== 'POST') return json({ error: 'Chỉ nhận yêu cầu POST' }, 405);
  if (!env.DB) return json({ error: 'Website chưa gắn kho lưu xác nhận (D1, tên biến DB)' }, 501);
  let b = {}; try { b = await req.json(); } catch (e) { return json({ error: 'Dữ liệu không hợp lệ' }, 400); }
  const db = env.DB; await rsvpInit(db);

  // khách gửi xác nhận
  if (p === '/api/rsvp') {
    if (b.hp) return json({ ok: true });                               // ô bẫy chống máy gửi tự động
    const inv = String(b.id || ''), dev = cut(b.dev, 40), name = cut(b.name, 80);
    if (!/^[0-9a-f]{16}$/.test(inv) || !/^[\w-]{8,40}$/.test(dev)) return json({ error: 'Thiệp không hợp lệ' }, 400);
    if (!name) return json({ error: 'Bạn chưa nhập tên' }, 400);
    const now = Date.now(), ip = (await sha256((req.headers.get('cf-connecting-ip') || '') + 'tn-rsvp')).slice(0, 24);
    // chống phá: tối đa 40 lần gửi / giờ / IP, tối đa 3000 phản hồi / thiệp
    const r1 = await db.prepare('SELECT COUNT(*) n FROM rsvp WHERE ip = ? AND ts > ?').bind(ip, now - 3600000).first();
    if (r1 && r1.n >= 40) return json({ error: 'Bạn gửi quá nhiều lần, vui lòng thử lại sau' }, 429);
    const r2 = await db.prepare('SELECT COUNT(*) n FROM rsvp WHERE inv = ?').bind(inv).first();
    if (r2 && r2.n >= 3000) return json({ error: 'Thiệp đã nhận đủ số phản hồi tối đa' }, 429);
    // cùng máy + cùng tên gửi lại → cập nhật câu trả lời cũ, không tạo dòng trùng
    await db.prepare(`INSERT INTO rsvp (inv, dev, nname, name, yes, attend, side, cnt, wish, ip, ts) VALUES (?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(inv, dev, nname) DO UPDATE SET name = excluded.name, yes = excluded.yes, attend = excluded.attend, side = excluded.side,
      cnt = excluded.cnt, wish = excluded.wish, ip = excluded.ip, ts = excluded.ts`)
      .bind(inv, dev, name.toLowerCase().replace(/\s+/g, ' '), name, b.yes ? 1 : 0, cut(b.attend, 60), cut(b.side, 30), cut(b.cnt, 20), cut(b.wish, 800), ip, now).run();
    return json({ ok: true });
  }

  // cô dâu chú rể xem / xoá – cần mã quản lý
  const key = String(b.key || '');
  if (!/^[A-Za-z0-9]{4,64}$/.test(key)) return json({ error: 'Mã quản lý không hợp lệ' }, 403);
  const inv = (await sha256(key)).slice(0, 16);
  if (p === '/api/rsvp/list') {
    const { results } = await db.prepare('SELECT rid, name, yes, attend, side, cnt, wish, ts FROM rsvp WHERE inv = ? ORDER BY ts DESC LIMIT 3000').bind(inv).all();
    return json({ ok: true, items: results || [] });
  }
  if (p === '/api/rsvp/del') {
    await db.prepare('DELETE FROM rsvp WHERE inv = ? AND rid = ?').bind(inv, +b.rid || 0).run();
    return json({ ok: true });
  }
  return json({ error: 'Không tìm thấy' }, 404);
}

/* =====================================================================
   TÊN LINK RIÊNG: thiepcuoitan.io.vn/thuthuy&vantan  (dùng chung kho KV LINKS với link rút gọn)
   - Tên: chữ thường không dấu, số, dấu - _ &, dài 3–40 ký tự.
   - Người tạo nhận 1 "mã chủ" (lưu trong máy) → sau này sửa thiệp vẫn cập nhật được đúng tên đó;
     người khác không chiếm được tên đã có.
   ===================================================================== */
const SLUG_RESERVED = new Set(['api', 'assets', 'thiep', 'index', 'd', 'ds', 'quan-ly-khach', 'admin', 'rg', 'go', 'robots', 'sitemap', 'favicon', 'huong-dan', 'www']);
const slugOk = n => /^[a-z0-9_&-]{3,40}$/.test(n) && !SLUG_RESERVED.has(n) && !/^[-_&]|[-_&]$/.test(n);
async function slugApi(req, env, u, p) {
  if (!env.LINKS) return json({ error: 'Website chưa gắn kho KV LINKS' }, 501);
  let b = {};
  if (req.method === 'POST') { try { b = await req.json(); } catch (e) { return json({ error: 'Dữ liệu không hợp lệ' }, 400); } }
  else b = { name: u.searchParams.get('name'), tok: u.searchParams.get('tok') };
  const name = String(b.name || '').trim().toLowerCase(), tok = String(b.tok || '');
  if (SLUG_RESERVED.has(name)) return json({ ok: true, free: false, error: 'Tên này website đang dùng, bạn chọn tên khác nhé' });
  if (!slugOk(name)) return json({ ok: true, free: false, error: 'Tên chỉ gồm chữ không dấu, số và dấu - _ &, dài 3–40 ký tự' });
  const owner = await env.LINKS.get('o:' + name), used = owner || await env.LINKS.get('c:' + name);
  const mine = !!(owner && tok && owner === await sha(tok + 'slug'));
  if (p === '/api/link/check') return json({ ok: true, free: !used || mine, mine });
  // tạo / cập nhật
  if (req.method !== 'POST') return json({ error: 'Chỉ nhận yêu cầu POST' }, 405);
  if (used && !mine) return json({ error: 'Tên này đã có người dùng, bạn chọn tên khác nhé' }, 409);
  if (!/^[A-Za-z0-9]{16,64}$/.test(tok)) return json({ error: 'Thiếu mã chủ' }, 400);
  let t; try { t = new URL(String(b.url || '')); } catch (e) { return json({ error: 'Link không hợp lệ' }, 400); }
  const strip = h => h.replace(/^www\./, '');
  if (strip(t.hostname) !== strip(u.hostname) || !/\/thiep(\.html)?$/.test(t.pathname) || !t.search || String(b.url).length > 60000) return json({ error: 'Chỉ đặt tên được cho link thiệp của website này' }, 400);
  // chống lạm dụng: tối đa 60 lần đặt tên / giờ / IP
  const ip = await sha((req.headers.get('cf-connecting-ip') || '') + 'tn'), rk = 'rs:' + ip.slice(0, 20) + ':' + Math.floor(Date.now() / 3600000);
  const n = +(await env.LINKS.get(rk) || 0); if (n >= 60) return json({ error: 'Bạn thao tác quá nhiều, vui lòng thử lại sau' }, 429);
  await env.LINKS.put(rk, String(n + 1), { expirationTtl: 3700 });
  const rel = t.pathname.replace(/^\//, '') + t.search + t.hash;
  await env.LINKS.put('c:' + name, rel);
  if (!owner) await env.LINKS.put('o:' + name, await sha(tok + 'slug'));
  return json({ ok: true, short: `${u.origin}/${name}`, updated: !!owner });
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url), p = u.pathname;
    // www.thiepcuoitan.io.vn → thiepcuoitan.io.vn (Google chỉ thấy 1 địa chỉ)
    if (u.hostname.startsWith('www.')) { u.hostname = u.hostname.slice(4); return Response.redirect(u.href, 301); }

    // tạo link ngắn (cùng địa chỉ với bản PHP để giao diện dùng chung)
    if (p === '/rg.php') {
      if (req.method !== 'POST') return json({ error: 'Chỉ nhận yêu cầu POST' }, 405);
      if (!env.LINKS) return json({ error: 'Chưa gắn kho KV LINKS' }, 501);
      let url = ''; try { url = String((await req.formData()).get('url') || '').trim(); } catch (e) {}
      if (!url || url.length > 60000) return json({ error: 'Link không hợp lệ' }, 400);
      let t; try { t = new URL(url); } catch (e) { return json({ error: 'Link không hợp lệ' }, 400); }
      const strip = h => h.replace(/^www\./, '');
      if (strip(t.hostname) !== strip(u.hostname) || !/\/thiep\.html$/.test(t.pathname) || !t.search) return json({ error: 'Chỉ rút gọn được link thiệp của website này' }, 400);
      const rel = t.pathname.replace(/^\//, '') + t.search + t.hash;
      // chống lạm dụng: tối đa 300 link / giờ / IP
      const ip = await sha((req.headers.get('cf-connecting-ip') || '') + 'tn'), rk = 'rl:' + ip.slice(0, 20) + ':' + Math.floor(Date.now() / 3600000);
      const n = +(await env.LINKS.get(rk) || 0); if (n >= 300) return json({ error: 'Bạn tạo quá nhiều link, vui lòng thử lại sau' }, 429);
      await env.LINKS.put(rk, String(n + 1), { expirationTtl: 3700 });
      const mk = c => `${u.origin}/${c}`, hk = 'h:' + await sha(rel);
      const old = await env.LINKS.get(hk); if (old && await env.LINKS.get('c:' + old)) return json({ short: mk(old), code: old });
      for (let i = 0; i < 30; i++) {
        const c = code(i < 15 ? 6 : 7);
        if (await env.LINKS.get('c:' + c)) continue;
        await env.LINKS.put('c:' + c, rel); await env.LINKS.put(hk, c);
        return json({ short: mk(c), code: c });
      }
      return json({ error: 'Không tạo được mã, vui lòng thử lại' }, 500);
    }

    // link xem danh sách khách ngắn gọn: /ds#mã → trang quan-ly-khach
    if ((p === '/d' || p === '/ds' || p === '/ds/') && req.method === 'GET') {
      const r = await env.ASSETS.fetch(new Request(new URL('/quan-ly-khach', u), req));
      return r.status === 200 ? r : env.ASSETS.fetch(new Request(new URL('/quan-ly-khach.html', u), req));
    }
    // xác nhận tham dự (RSVP) – lưu vào kho D1 tên biến DB
    if (p.startsWith('/api/rsvp')) return rsvpApi(req, env, p);

    // tên link riêng do cô dâu chú rể tự đặt (vd: /thuthuy&vantan)
    if (p === '/api/link/check' || p === '/api/link/set') return slugApi(req, env, u, p);

    // mở link ngắn → chuyển thẳng tới thiệp
    let pp = p; try { pp = decodeURIComponent(p); } catch (e) {}
    const m = pp.match(/^\/([A-Za-z0-9]{4,12})\/?$/) || pp.match(/^\/([a-zA-Z0-9_&-]{3,40})\/?$/);
    if (m && env.LINKS && req.method === 'GET') {
      const rel = await env.LINKS.get('c:' + m[1]) || (m[1] !== m[1].toLowerCase() ? await env.LINKS.get('c:' + m[1].toLowerCase()) : null);
      if (rel && /^[\w\-/]*thiep(\.html)?\?/.test(rel)) return new Response(null, { status: 302, headers: { location: '/' + rel, 'cache-control': 'no-store' } });
    }

    // còn lại: file tĩnh của website
    // lưu đệm trên máy khách: nhạc, font, ảnh lâu dài; css/js ngắn hơn; trang html luôn lấy bản mới
    const res = await env.ASSETS.fetch(req);
    if (req.method !== 'GET' || res.status !== 200) return res;
    let cc = '';
    if (/\.(mp3|opus|m4a|woff2?|ttf|otf)$/i.test(p)) cc = 'public, max-age=31536000, immutable';
    else if (/\.(jpe?g|png|webp|gif|svg|ico)$/i.test(p)) cc = u.search ? 'public, max-age=31536000, immutable' : 'public, max-age=604800, stale-while-revalidate=86400';
    else if (/\.(css|js)$/i.test(p)) cc = 'public, max-age=3600, stale-while-revalidate=86400';
    if (!cc) return res;
    const r2 = new Response(res.body, res); r2.headers.set('cache-control', cc); return r2;
  },
};
