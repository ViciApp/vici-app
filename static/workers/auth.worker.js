'use strict';
(() => {
	var Qt = 'abcdefghijklmnopqrstuvwxyz234567',
		Ot = Object.create(null);
	for (let e = 0; e < Qt.length; e++) Ot[Qt[e]] = e;
	Ot[0] = Ot.o;
	Ot[1] = Ot.i;
	function gr(e) {
		let t = 0,
			r = 0,
			n = '';
		function o(s) {
			return (
				t < 0 ? (r |= s >> -t) : (r = (s << t) & 248),
				t > 3 ? ((t -= 8), 1) : (t < 4 && ((n += Qt[r >> 3]), (t += 5)), 0)
			);
		}
		for (let s = 0; s < e.length;) s += o(e[s]);
		return n + (t < 0 ? Qt[r >> 3] : '');
	}
	function br(e) {
		let t = 0,
			r = 0,
			n = new Uint8Array(((e.length * 4) / 3) | 0),
			o = 0;
		function s(i) {
			let c = Ot[i.toLowerCase()];
			if (c === void 0) throw new Error(`Invalid character: ${JSON.stringify(i)}`);
			((c <<= 3),
				(r |= c >>> t),
				(t += 5),
				t >= 8 && ((n[o++] = r), (t -= 8), t > 0 ? (r = (c << (5 - t)) & 255) : (r = 0)));
		}
		for (let i of e) s(i);
		return n.slice(0, o);
	}
	var Hn = new Uint32Array([
		0, 1996959894, 3993919788, 2567524794, 124634137, 1886057615, 3915621685, 2657392035, 249268274,
		2044508324, 3772115230, 2547177864, 162941995, 2125561021, 3887607047, 2428444049, 498536548,
		1789927666, 4089016648, 2227061214, 450548861, 1843258603, 4107580753, 2211677639, 325883990,
		1684777152, 4251122042, 2321926636, 335633487, 1661365465, 4195302755, 2366115317, 997073096,
		1281953886, 3579855332, 2724688242, 1006888145, 1258607687, 3524101629, 2768942443, 901097722,
		1119000684, 3686517206, 2898065728, 853044451, 1172266101, 3705015759, 2882616665, 651767980,
		1373503546, 3369554304, 3218104598, 565507253, 1454621731, 3485111705, 3099436303, 671266974,
		1594198024, 3322730930, 2970347812, 795835527, 1483230225, 3244367275, 3060149565, 1994146192,
		31158534, 2563907772, 4023717930, 1907459465, 112637215, 2680153253, 3904427059, 2013776290,
		251722036, 2517215374, 3775830040, 2137656763, 141376813, 2439277719, 3865271297, 1802195444,
		476864866, 2238001368, 4066508878, 1812370925, 453092731, 2181625025, 4111451223, 1706088902,
		314042704, 2344532202, 4240017532, 1658658271, 366619977, 2362670323, 4224994405, 1303535960,
		984961486, 2747007092, 3569037538, 1256170817, 1037604311, 2765210733, 3554079995, 1131014506,
		879679996, 2909243462, 3663771856, 1141124467, 855842277, 2852801631, 3708648649, 1342533948,
		654459306, 3188396048, 3373015174, 1466479909, 544179635, 3110523913, 3462522015, 1591671054,
		702138776, 2966460450, 3352799412, 1504918807, 783551873, 3082640443, 3233442989, 3988292384,
		2596254646, 62317068, 1957810842, 3939845945, 2647816111, 81470997, 1943803523, 3814918930,
		2489596804, 225274430, 2053790376, 3826175755, 2466906013, 167816743, 2097651377, 4027552580,
		2265490386, 503444072, 1762050814, 4150417245, 2154129355, 426522225, 1852507879, 4275313526,
		2312317920, 282753626, 1742555852, 4189708143, 2394877945, 397917763, 1622183637, 3604390888,
		2714866558, 953729732, 1340076626, 3518719985, 2797360999, 1068828381, 1219638859, 3624741850,
		2936675148, 906185462, 1090812512, 3747672003, 2825379669, 829329135, 1181335161, 3412177804,
		3160834842, 628085408, 1382605366, 3423369109, 3138078467, 570562233, 1426400815, 3317316542,
		2998733608, 733239954, 1555261956, 3268935591, 3050360625, 752459403, 1541320221, 2607071920,
		3965973030, 1969922972, 40735498, 2617837225, 3943577151, 1913087877, 83908371, 2512341634,
		3803740692, 2075208622, 213261112, 2463272603, 3855990285, 2094854071, 198958881, 2262029012,
		4057260610, 1759359992, 534414190, 2176718541, 4139329115, 1873836001, 414664567, 2282248934,
		4279200368, 1711684554, 285281116, 2405801727, 4167216745, 1634467795, 376229701, 2685067896,
		3608007406, 1308918612, 956543938, 2808555105, 3495958263, 1231636301, 1047427035, 2932959818,
		3654703836, 1088359270, 936918e3, 2847714899, 3736837829, 1202900863, 817233897, 3183342108,
		3401237130, 1404277552, 615818150, 3134207493, 3453421203, 1423857449, 601450431, 3009837614,
		3294710456, 1567103746, 711928724, 3020668471, 3272380065, 1510334235, 755167117
	]);
	function mr(e) {
		let t = -1;
		for (let r = 0; r < e.length; r++) {
			let o = (e[r] ^ t) & 255;
			t = Hn[o] ^ (t >>> 8);
		}
		return (t ^ -1) >>> 0;
	}
	var mt = typeof globalThis == 'object' && 'crypto' in globalThis ? globalThis.crypto : void 0;
	function wt(e) {
		return (
			e instanceof Uint8Array || (ArrayBuffer.isView(e) && e.constructor.name === 'Uint8Array')
		);
	}
	function _e(e) {
		if (!Number.isSafeInteger(e) || e < 0) throw new Error('positive integer expected, got ' + e);
	}
	function G(e, ...t) {
		if (!wt(e)) throw new Error('Uint8Array expected');
		if (t.length > 0 && !t.includes(e.length))
			throw new Error('Uint8Array expected of length ' + t + ', got length=' + e.length);
	}
	function Ae(e, t = !0) {
		if (e.destroyed) throw new Error('Hash instance has been destroyed');
		if (t && e.finished) throw new Error('Hash#digest() has already been called');
	}
	function Er(e, t) {
		G(e);
		let r = t.outputLen;
		if (e.length < r) throw new Error('digestInto() expects output buffer of length at least ' + r);
	}
	function Et(...e) {
		for (let t = 0; t < e.length; t++) e[t].fill(0);
	}
	function ee(e) {
		return new DataView(e.buffer, e.byteOffset, e.byteLength);
	}
	function F(e, t) {
		return (e << (32 - t)) | (e >>> t);
	}
	var Ir =
			typeof Uint8Array.from([]).toHex == 'function' && typeof Uint8Array.fromHex == 'function',
		Kn = Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, '0'));
	function v(e) {
		if ((G(e), Ir)) return e.toHex();
		let t = '';
		for (let r = 0; r < e.length; r++) t += Kn[e[r]];
		return t;
	}
	var et = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
	function wr(e) {
		if (e >= et._0 && e <= et._9) return e - et._0;
		if (e >= et.A && e <= et.F) return e - (et.A - 10);
		if (e >= et.a && e <= et.f) return e - (et.a - 10);
	}
	function H(e) {
		if (typeof e != 'string') throw new Error('hex string expected, got ' + typeof e);
		if (Ir) return Uint8Array.fromHex(e);
		let t = e.length,
			r = t / 2;
		if (t % 2) throw new Error('hex string expected, got unpadded hex of length ' + t);
		let n = new Uint8Array(r);
		for (let o = 0, s = 0; o < r; o++, s += 2) {
			let i = wr(e.charCodeAt(s)),
				c = wr(e.charCodeAt(s + 1));
			if (i === void 0 || c === void 0) {
				let a = e[s] + e[s + 1];
				throw new Error('hex string expected, got non-hex character "' + a + '" at index ' + s);
			}
			n[o] = i * 16 + c;
		}
		return n;
	}
	function Be(e) {
		if (typeof e != 'string') throw new Error('string expected');
		return new Uint8Array(new TextEncoder().encode(e));
	}
	function Se(e) {
		return (typeof e == 'string' && (e = Be(e)), G(e), e);
	}
	function Y(...e) {
		let t = 0;
		for (let n = 0; n < e.length; n++) {
			let o = e[n];
			(G(o), (t += o.length));
		}
		let r = new Uint8Array(t);
		for (let n = 0, o = 0; n < e.length; n++) {
			let s = e[n];
			(r.set(s, o), (o += s.length));
		}
		return r;
	}
	var te = class {};
	function re(e) {
		let t = (n) => e().update(Se(n)).digest(),
			r = e();
		return ((t.outputLen = r.outputLen), (t.blockLen = r.blockLen), (t.create = () => e()), t);
	}
	function Oe(e = 32) {
		if (mt && typeof mt.getRandomValues == 'function') return mt.getRandomValues(new Uint8Array(e));
		if (mt && typeof mt.randomBytes == 'function') return Uint8Array.from(mt.randomBytes(e));
		throw new Error('crypto.getRandomValues must be defined');
	}
	function kn(e, t, r, n) {
		if (typeof e.setBigUint64 == 'function') return e.setBigUint64(t, r, n);
		let o = BigInt(32),
			s = BigInt(4294967295),
			i = Number((r >> o) & s),
			c = Number(r & s),
			a = n ? 4 : 0,
			u = n ? 0 : 4;
		(e.setUint32(t + a, i, n), e.setUint32(t + u, c, n));
	}
	function _r(e, t, r) {
		return (e & t) ^ (~e & r);
	}
	function Ar(e, t, r) {
		return (e & t) ^ (e & r) ^ (t & r);
	}
	var Lt = class extends te {
			constructor(t, r, n, o) {
				(super(),
					(this.finished = !1),
					(this.length = 0),
					(this.pos = 0),
					(this.destroyed = !1),
					(this.blockLen = t),
					(this.outputLen = r),
					(this.padOffset = n),
					(this.isLE = o),
					(this.buffer = new Uint8Array(t)),
					(this.view = ee(this.buffer)));
			}
			update(t) {
				(Ae(this), (t = Se(t)), G(t));
				let { view: r, buffer: n, blockLen: o } = this,
					s = t.length;
				for (let i = 0; i < s;) {
					let c = Math.min(o - this.pos, s - i);
					if (c === o) {
						let a = ee(t);
						for (; o <= s - i; i += o) this.process(a, i);
						continue;
					}
					(n.set(t.subarray(i, i + c), this.pos),
						(this.pos += c),
						(i += c),
						this.pos === o && (this.process(r, 0), (this.pos = 0)));
				}
				return ((this.length += t.length), this.roundClean(), this);
			}
			digestInto(t) {
				(Ae(this), Er(t, this), (this.finished = !0));
				let { buffer: r, view: n, blockLen: o, isLE: s } = this,
					{ pos: i } = this;
				((r[i++] = 128),
					Et(this.buffer.subarray(i)),
					this.padOffset > o - i && (this.process(n, 0), (i = 0)));
				for (let d = i; d < o; d++) r[d] = 0;
				(kn(n, o - 8, BigInt(this.length * 8), s), this.process(n, 0));
				let c = ee(t),
					a = this.outputLen;
				if (a % 4) throw new Error('_sha2: outputLen should be aligned to 32bit');
				let u = a / 4,
					h = this.get();
				if (u > h.length) throw new Error('_sha2: outputLen bigger than state');
				for (let d = 0; d < u; d++) c.setUint32(4 * d, h[d], s);
			}
			digest() {
				let { buffer: t, outputLen: r } = this;
				this.digestInto(t);
				let n = t.slice(0, r);
				return (this.destroy(), n);
			}
			_cloneInto(t) {
				(t || (t = new this.constructor()), t.set(...this.get()));
				let { blockLen: r, buffer: n, length: o, finished: s, destroyed: i, pos: c } = this;
				return (
					(t.destroyed = i),
					(t.finished = s),
					(t.length = o),
					(t.pos = c),
					o % r && t.buffer.set(n),
					t
				);
			}
			clone() {
				return this._cloneInto();
			}
		},
		rt = Uint32Array.from([
			1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225
		]),
		nt = Uint32Array.from([
			3238371032, 914150663, 812702999, 4144912697, 4290775857, 1750603025, 1694076839, 3204075428
		]);
	var U = Uint32Array.from([
		1779033703, 4089235720, 3144134277, 2227873595, 1013904242, 4271175723, 2773480762, 1595750129,
		1359893119, 2917565137, 2600822924, 725511199, 528734635, 4215389547, 1541459225, 327033209
	]);
	var ne = BigInt(4294967295),
		Br = BigInt(32);
	function $n(e, t = !1) {
		return t
			? { h: Number(e & ne), l: Number((e >> Br) & ne) }
			: { h: Number((e >> Br) & ne) | 0, l: Number(e & ne) | 0 };
	}
	function Sr(e, t = !1) {
		let r = e.length,
			n = new Uint32Array(r),
			o = new Uint32Array(r);
		for (let s = 0; s < r; s++) {
			let { h: i, l: c } = $n(e[s], t);
			[n[s], o[s]] = [i, c];
		}
		return [n, o];
	}
	var Te = (e, t, r) => e >>> r,
		ve = (e, t, r) => (e << (32 - r)) | (t >>> r),
		It = (e, t, r) => (e >>> r) | (t << (32 - r)),
		_t = (e, t, r) => (e << (32 - r)) | (t >>> r),
		Rt = (e, t, r) => (e << (64 - r)) | (t >>> (r - 32)),
		Ut = (e, t, r) => (e >>> (r - 32)) | (t << (64 - r));
	function X(e, t, r, n) {
		let o = (t >>> 0) + (n >>> 0);
		return { h: (e + r + ((o / 2 ** 32) | 0)) | 0, l: o | 0 };
	}
	var Or = (e, t, r) => (e >>> 0) + (t >>> 0) + (r >>> 0),
		Tr = (e, t, r, n) => (t + r + n + ((e / 2 ** 32) | 0)) | 0,
		vr = (e, t, r, n) => (e >>> 0) + (t >>> 0) + (r >>> 0) + (n >>> 0),
		Dr = (e, t, r, n, o) => (t + r + n + o + ((e / 2 ** 32) | 0)) | 0,
		Cr = (e, t, r, n, o) => (e >>> 0) + (t >>> 0) + (r >>> 0) + (n >>> 0) + (o >>> 0),
		Nr = (e, t, r, n, o, s) => (t + r + n + o + s + ((e / 2 ** 32) | 0)) | 0;
	var Gn = Uint32Array.from([
			1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221,
			3624381080, 310598401, 607225278, 1426881987, 1925078388, 2162078206, 2614888103, 3248222580,
			3835390401, 4022224774, 264347078, 604807628, 770255983, 1249150122, 1555081692, 1996064986,
			2554220882, 2821834349, 2952996808, 3210313671, 3336571891, 3584528711, 113926993, 338241895,
			666307205, 773529912, 1294757372, 1396182291, 1695183700, 1986661051, 2177026350, 2456956037,
			2730485921, 2820302411, 3259730800, 3345764771, 3516065817, 3600352804, 4094571909, 275423344,
			430227734, 506948616, 659060556, 883997877, 958139571, 1322822218, 1537002063, 1747873779,
			1955562222, 2024104815, 2227730452, 2361852424, 2428436474, 2756734187, 3204031479, 3329325298
		]),
		ft = new Uint32Array(64),
		oe = class extends Lt {
			constructor(t = 32) {
				(super(64, t, 8, !1),
					(this.A = rt[0] | 0),
					(this.B = rt[1] | 0),
					(this.C = rt[2] | 0),
					(this.D = rt[3] | 0),
					(this.E = rt[4] | 0),
					(this.F = rt[5] | 0),
					(this.G = rt[6] | 0),
					(this.H = rt[7] | 0));
			}
			get() {
				let { A: t, B: r, C: n, D: o, E: s, F: i, G: c, H: a } = this;
				return [t, r, n, o, s, i, c, a];
			}
			set(t, r, n, o, s, i, c, a) {
				((this.A = t | 0),
					(this.B = r | 0),
					(this.C = n | 0),
					(this.D = o | 0),
					(this.E = s | 0),
					(this.F = i | 0),
					(this.G = c | 0),
					(this.H = a | 0));
			}
			process(t, r) {
				for (let d = 0; d < 16; d++, r += 4) ft[d] = t.getUint32(r, !1);
				for (let d = 16; d < 64; d++) {
					let f = ft[d - 15],
						x = ft[d - 2],
						p = F(f, 7) ^ F(f, 18) ^ (f >>> 3),
						b = F(x, 17) ^ F(x, 19) ^ (x >>> 10);
					ft[d] = (b + ft[d - 7] + p + ft[d - 16]) | 0;
				}
				let { A: n, B: o, C: s, D: i, E: c, F: a, G: u, H: h } = this;
				for (let d = 0; d < 64; d++) {
					let f = F(c, 6) ^ F(c, 11) ^ F(c, 25),
						x = (h + f + _r(c, a, u) + Gn[d] + ft[d]) | 0,
						b = ((F(n, 2) ^ F(n, 13) ^ F(n, 22)) + Ar(n, o, s)) | 0;
					((h = u),
						(u = a),
						(a = c),
						(c = (i + x) | 0),
						(i = s),
						(s = o),
						(o = n),
						(n = (x + b) | 0));
				}
				((n = (n + this.A) | 0),
					(o = (o + this.B) | 0),
					(s = (s + this.C) | 0),
					(i = (i + this.D) | 0),
					(c = (c + this.E) | 0),
					(a = (a + this.F) | 0),
					(u = (u + this.G) | 0),
					(h = (h + this.H) | 0),
					this.set(n, o, s, i, c, a, u, h));
			}
			roundClean() {
				Et(ft);
			}
			destroy() {
				(this.set(0, 0, 0, 0, 0, 0, 0, 0), Et(this.buffer));
			}
		},
		De = class extends oe {
			constructor() {
				(super(28),
					(this.A = nt[0] | 0),
					(this.B = nt[1] | 0),
					(this.C = nt[2] | 0),
					(this.D = nt[3] | 0),
					(this.E = nt[4] | 0),
					(this.F = nt[5] | 0),
					(this.G = nt[6] | 0),
					(this.H = nt[7] | 0));
			}
		},
		Lr = Sr(
			[
				'0x428a2f98d728ae22',
				'0x7137449123ef65cd',
				'0xb5c0fbcfec4d3b2f',
				'0xe9b5dba58189dbbc',
				'0x3956c25bf348b538',
				'0x59f111f1b605d019',
				'0x923f82a4af194f9b',
				'0xab1c5ed5da6d8118',
				'0xd807aa98a3030242',
				'0x12835b0145706fbe',
				'0x243185be4ee4b28c',
				'0x550c7dc3d5ffb4e2',
				'0x72be5d74f27b896f',
				'0x80deb1fe3b1696b1',
				'0x9bdc06a725c71235',
				'0xc19bf174cf692694',
				'0xe49b69c19ef14ad2',
				'0xefbe4786384f25e3',
				'0x0fc19dc68b8cd5b5',
				'0x240ca1cc77ac9c65',
				'0x2de92c6f592b0275',
				'0x4a7484aa6ea6e483',
				'0x5cb0a9dcbd41fbd4',
				'0x76f988da831153b5',
				'0x983e5152ee66dfab',
				'0xa831c66d2db43210',
				'0xb00327c898fb213f',
				'0xbf597fc7beef0ee4',
				'0xc6e00bf33da88fc2',
				'0xd5a79147930aa725',
				'0x06ca6351e003826f',
				'0x142929670a0e6e70',
				'0x27b70a8546d22ffc',
				'0x2e1b21385c26c926',
				'0x4d2c6dfc5ac42aed',
				'0x53380d139d95b3df',
				'0x650a73548baf63de',
				'0x766a0abb3c77b2a8',
				'0x81c2c92e47edaee6',
				'0x92722c851482353b',
				'0xa2bfe8a14cf10364',
				'0xa81a664bbc423001',
				'0xc24b8b70d0f89791',
				'0xc76c51a30654be30',
				'0xd192e819d6ef5218',
				'0xd69906245565a910',
				'0xf40e35855771202a',
				'0x106aa07032bbd1b8',
				'0x19a4c116b8d2d0c8',
				'0x1e376c085141ab53',
				'0x2748774cdf8eeb99',
				'0x34b0bcb5e19b48a8',
				'0x391c0cb3c5c95a63',
				'0x4ed8aa4ae3418acb',
				'0x5b9cca4f7763e373',
				'0x682e6ff3d6b2b8a3',
				'0x748f82ee5defb2fc',
				'0x78a5636f43172f60',
				'0x84c87814a1f0ab72',
				'0x8cc702081a6439ec',
				'0x90befffa23631e28',
				'0xa4506cebde82bde9',
				'0xbef9a3f7b2c67915',
				'0xc67178f2e372532b',
				'0xca273eceea26619c',
				'0xd186b8c721c0c207',
				'0xeada7dd6cde0eb1e',
				'0xf57d4f7fee6ed178',
				'0x06f067aa72176fba',
				'0x0a637dc5a2c898a6',
				'0x113f9804bef90dae',
				'0x1b710b35131c471b',
				'0x28db77f523047d84',
				'0x32caab7b40c72493',
				'0x3c9ebe0a15c9bebc',
				'0x431d67c49c100d4c',
				'0x4cc5d4becb3e42b6',
				'0x597f299cfc657e2a',
				'0x5fcb6fab3ad6faec',
				'0x6c44198c4a475817'
			].map((e) => BigInt(e))
		),
		Yn = Lr[0],
		Fn = Lr[1],
		ut = new Uint32Array(80),
		dt = new Uint32Array(80),
		Ce = class extends Lt {
			constructor(t = 64) {
				(super(128, t, 16, !1),
					(this.Ah = U[0] | 0),
					(this.Al = U[1] | 0),
					(this.Bh = U[2] | 0),
					(this.Bl = U[3] | 0),
					(this.Ch = U[4] | 0),
					(this.Cl = U[5] | 0),
					(this.Dh = U[6] | 0),
					(this.Dl = U[7] | 0),
					(this.Eh = U[8] | 0),
					(this.El = U[9] | 0),
					(this.Fh = U[10] | 0),
					(this.Fl = U[11] | 0),
					(this.Gh = U[12] | 0),
					(this.Gl = U[13] | 0),
					(this.Hh = U[14] | 0),
					(this.Hl = U[15] | 0));
			}
			get() {
				let {
					Ah: t,
					Al: r,
					Bh: n,
					Bl: o,
					Ch: s,
					Cl: i,
					Dh: c,
					Dl: a,
					Eh: u,
					El: h,
					Fh: d,
					Fl: f,
					Gh: x,
					Gl: p,
					Hh: b,
					Hl: E
				} = this;
				return [t, r, n, o, s, i, c, a, u, h, d, f, x, p, b, E];
			}
			set(t, r, n, o, s, i, c, a, u, h, d, f, x, p, b, E) {
				((this.Ah = t | 0),
					(this.Al = r | 0),
					(this.Bh = n | 0),
					(this.Bl = o | 0),
					(this.Ch = s | 0),
					(this.Cl = i | 0),
					(this.Dh = c | 0),
					(this.Dl = a | 0),
					(this.Eh = u | 0),
					(this.El = h | 0),
					(this.Fh = d | 0),
					(this.Fl = f | 0),
					(this.Gh = x | 0),
					(this.Gl = p | 0),
					(this.Hh = b | 0),
					(this.Hl = E | 0));
			}
			process(t, r) {
				for (let y = 0; y < 16; y++, r += 4)
					((ut[y] = t.getUint32(r)), (dt[y] = t.getUint32((r += 4))));
				for (let y = 16; y < 80; y++) {
					let _ = ut[y - 15] | 0,
						B = dt[y - 15] | 0,
						D = It(_, B, 1) ^ It(_, B, 8) ^ Te(_, B, 7),
						C = _t(_, B, 1) ^ _t(_, B, 8) ^ ve(_, B, 7),
						A = ut[y - 2] | 0,
						g = dt[y - 2] | 0,
						m = It(A, g, 19) ^ Rt(A, g, 61) ^ Te(A, g, 6),
						I = _t(A, g, 19) ^ Ut(A, g, 61) ^ ve(A, g, 6),
						S = vr(C, I, dt[y - 7], dt[y - 16]),
						T = Dr(S, D, m, ut[y - 7], ut[y - 16]);
					((ut[y] = T | 0), (dt[y] = S | 0));
				}
				let {
					Ah: n,
					Al: o,
					Bh: s,
					Bl: i,
					Ch: c,
					Cl: a,
					Dh: u,
					Dl: h,
					Eh: d,
					El: f,
					Fh: x,
					Fl: p,
					Gh: b,
					Gl: E,
					Hh: l,
					Hl: w
				} = this;
				for (let y = 0; y < 80; y++) {
					let _ = It(d, f, 14) ^ It(d, f, 18) ^ Rt(d, f, 41),
						B = _t(d, f, 14) ^ _t(d, f, 18) ^ Ut(d, f, 41),
						D = (d & x) ^ (~d & b),
						C = (f & p) ^ (~f & E),
						A = Cr(w, B, C, Fn[y], dt[y]),
						g = Nr(A, l, _, D, Yn[y], ut[y]),
						m = A | 0,
						I = It(n, o, 28) ^ Rt(n, o, 34) ^ Rt(n, o, 39),
						S = _t(n, o, 28) ^ Ut(n, o, 34) ^ Ut(n, o, 39),
						T = (n & s) ^ (n & c) ^ (s & c),
						O = (o & i) ^ (o & a) ^ (i & a);
					((l = b | 0),
						(w = E | 0),
						(b = x | 0),
						(E = p | 0),
						(x = d | 0),
						(p = f | 0),
						({ h: d, l: f } = X(u | 0, h | 0, g | 0, m | 0)),
						(u = c | 0),
						(h = a | 0),
						(c = s | 0),
						(a = i | 0),
						(s = n | 0),
						(i = o | 0));
					let L = Or(m, S, O);
					((n = Tr(L, g, I, T)), (o = L | 0));
				}
				(({ h: n, l: o } = X(this.Ah | 0, this.Al | 0, n | 0, o | 0)),
					({ h: s, l: i } = X(this.Bh | 0, this.Bl | 0, s | 0, i | 0)),
					({ h: c, l: a } = X(this.Ch | 0, this.Cl | 0, c | 0, a | 0)),
					({ h: u, l: h } = X(this.Dh | 0, this.Dl | 0, u | 0, h | 0)),
					({ h: d, l: f } = X(this.Eh | 0, this.El | 0, d | 0, f | 0)),
					({ h: x, l: p } = X(this.Fh | 0, this.Fl | 0, x | 0, p | 0)),
					({ h: b, l: E } = X(this.Gh | 0, this.Gl | 0, b | 0, E | 0)),
					({ h: l, l: w } = X(this.Hh | 0, this.Hl | 0, l | 0, w | 0)),
					this.set(n, o, s, i, c, a, u, h, d, f, x, p, b, E, l, w));
			}
			roundClean() {
				Et(ut, dt);
			}
			destroy() {
				(Et(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0));
			}
		};
	var ht = re(() => new oe()),
		Rr = re(() => new De()),
		Ur = re(() => new Ce());
	var se = '__principal__',
		Zn = 2,
		Pr = 4,
		zn = 'aaaaa-aa',
		Z = class e {
			static anonymous() {
				return new this(new Uint8Array([Pr]));
			}
			static managementCanister() {
				return this.fromText(zn);
			}
			static selfAuthenticating(t) {
				let r = Rr(t);
				return new this(new Uint8Array([...r, Zn]));
			}
			static from(t) {
				if (typeof t == 'string') return e.fromText(t);
				if (Object.getPrototypeOf(t) === Uint8Array.prototype) return new e(t);
				if (e.isPrincipal(t)) return new e(t._arr);
				throw new Error(`Impossible to convert ${JSON.stringify(t)} to Principal.`);
			}
			static fromHex(t) {
				return new this(H(t));
			}
			static fromText(t) {
				let r = t;
				if (t.includes(se)) {
					let i = JSON.parse(t);
					se in i && (r = i[se]);
				}
				let n = r.toLowerCase().replace(/-/g, ''),
					o = br(n);
				o = o.slice(4, o.length);
				let s = new this(o);
				if (s.toText() !== r)
					throw new Error(
						`Principal "${s.toText()}" does not have a valid checksum (original value "${r}" may not be a valid Principal ID).`
					);
				return s;
			}
			static fromUint8Array(t) {
				return new this(t);
			}
			static isPrincipal(t) {
				return (
					t instanceof e ||
					(typeof t == 'object' &&
						t !== null &&
						'_isPrincipal' in t &&
						t._isPrincipal === !0 &&
						'_arr' in t &&
						t._arr instanceof Uint8Array)
				);
			}
			constructor(t) {
				((this._arr = t), (this._isPrincipal = !0));
			}
			isAnonymous() {
				return this._arr.byteLength === 1 && this._arr[0] === Pr;
			}
			toUint8Array() {
				return this._arr;
			}
			toHex() {
				return v(this._arr).toUpperCase();
			}
			toText() {
				let t = new ArrayBuffer(4);
				new DataView(t).setUint32(0, mr(this._arr));
				let n = new Uint8Array(t),
					o = new Uint8Array([...n, ...this._arr]),
					i = gr(o).match(/.{1,5}/g);
				if (!i) throw new Error();
				return i.join('-');
			}
			toString() {
				return this.toText();
			}
			toJSON() {
				return { [se]: this.toText() };
			}
			compareTo(t) {
				for (let r = 0; r < Math.min(this._arr.length, t._arr.length); r++) {
					if (this._arr[r] < t._arr[r]) return 'lt';
					if (this._arr[r] > t._arr[r]) return 'gt';
				}
				return this._arr.length < t._arr.length
					? 'lt'
					: this._arr.length > t._arr.length
						? 'gt'
						: 'eq';
			}
			ltEq(t) {
				let r = this.compareTo(t);
				return r == 'lt' || r == 'eq';
			}
			gtEq(t) {
				let r = this.compareTo(t);
				return r == 'gt' || r == 'eq';
			}
		};
	var Ne;
	(function (e) {
		((e.Trust = 'Trust'),
			(e.Protocol = 'Protocol'),
			(e.Reject = 'Reject'),
			(e.Transport = 'Transport'),
			(e.External = 'External'),
			(e.Limit = 'Limit'),
			(e.Input = 'Input'),
			(e.Unknown = 'Unknown'));
	})(Ne || (Ne = {}));
	var ie;
	(function (e) {
		((e.Normal = 'normal'), (e.Verbose = 'verbose'));
	})(ie || (ie = {}));
	var Xn = new Set(['arg', 'certificate', 'nonce']);
	function Wn(e) {
		return (t, r) =>
			r instanceof Uint8Array
				? e === ie.Normal && Xn.has(t)
					? `<${r.length} bytes, set ErrorCode.verbosity = ErrorVerbosity.Verbose to display>`
					: `hex(${r.length}):${v(r)}`
				: r;
	}
	var Tt = class e {
			static {
				this.verbosity = ie.Normal;
			}
			constructor(t = !1) {
				this.isCertified = t;
			}
			toString() {
				let t = this.toErrorMessage();
				return (
					this.requestContext &&
						(t += `
Request context:
  Request ID (hex): ${this.requestContext.requestId ? v(this.requestContext.requestId) : 'undefined'}
  Sender pubkey (hex): ${v(this.requestContext.senderPubKey)}
  Sender signature (hex): ${v(this.requestContext.senderSignature)}
  Ingress expiry: ${this.requestContext.ingressExpiry.toString()}`),
					this.callContext &&
						((t += `
Call context:
  Canister ID: ${this.callContext.canisterId.toText()}
  Method name: ${this.callContext.methodName}`),
						'httpDetails' in this.callContext &&
							(t += `
  HTTP details: ${JSON.stringify(this.callContext.httpDetails, Wn(e.verbosity), 2)}`)),
					t
				);
			}
		},
		Le = class e extends Error {
			get code() {
				return this.cause.code;
			}
			set code(t) {
				this.cause.code = t;
			}
			get kind() {
				return this.cause.kind;
			}
			set kind(t) {
				this.cause.kind = t;
			}
			get isCertified() {
				return this.code.isCertified;
			}
			constructor(t, r) {
				(super(t.toString()),
					(this.name = 'AgentError'),
					(this.cause = { code: t, kind: r }),
					Object.setPrototypeOf(this, e.prototype));
			}
			hasCode(t) {
				return this.code instanceof t;
			}
			toString() {
				return `${this.name} (${this.kind}): ${this.message}`;
			}
		},
		Re = class extends Le {
			static fromCode(t) {
				return new this(t);
			}
		};
	var K = class e extends Re {
		constructor(t) {
			(super(t, Ne.Input), (this.name = 'InputError'), Object.setPrototypeOf(this, e.prototype));
		}
	};
	var ae = class e extends Tt {
			constructor(t, r) {
				(super(),
					(this.expectedLength = t),
					(this.actualLength = r),
					(this.name = 'DerDecodeLengthMismatchErrorCode'),
					Object.setPrototypeOf(this, e.prototype));
			}
			toErrorMessage() {
				return `DER payload mismatch: Expected length ${this.expectedLength}, actual length: ${this.actualLength}`;
			}
		},
		lt = class e extends Tt {
			constructor(t) {
				(super(),
					(this.error = t),
					(this.name = 'DerDecodeErrorCode'),
					Object.setPrototypeOf(this, e.prototype));
			}
			toErrorMessage() {
				return `Failed to decode DER: ${this.error}`;
			}
		},
		Pt = class e extends Tt {
			constructor(t) {
				(super(),
					(this.error = t),
					(this.name = 'DerEncodeErrorCode'),
					Object.setPrototypeOf(this, e.prototype));
			}
			toErrorMessage() {
				return `Failed to encode DER: ${this.error}`;
			}
		};
	var ce = class e extends Tt {
		constructor(t) {
			(super(),
				(this.value = t),
				(this.name = 'HashValueErrorCode'),
				Object.setPrototypeOf(this, e.prototype));
		}
		toErrorMessage() {
			return `Attempt to hash a value of unsupported type: ${this.value}`;
		}
	};
	var As = new Error('unreachable');
	var fe = class {
		save() {
			return this._view;
		}
		restore(t) {
			if (!(t instanceof Uint8Array)) throw new Error('Checkpoint must be a Uint8Array');
			this._view = t;
		}
		constructor(t, r = t?.byteLength || 0) {
			if (t && !(t instanceof Uint8Array))
				try {
					t = W(t);
				} catch {
					throw new Error('Buffer must be a Uint8Array');
				}
			if (r < 0 || !Number.isInteger(r)) throw new Error('Length must be a non-negative integer');
			if (t && r > t.byteLength) throw new Error('Length cannot exceed buffer length');
			((this._buffer = t || new Uint8Array(0)),
				(this._view = new Uint8Array(this._buffer.buffer, 0, r)));
		}
		get buffer() {
			return this._view.slice();
		}
		get byteLength() {
			return this._view.byteLength;
		}
		read(t) {
			let r = this._view.subarray(0, t);
			return ((this._view = this._view.subarray(t)), r.slice());
		}
		readUint8() {
			if (this._view.byteLength === 0) return;
			let t = this._view[0];
			return ((this._view = this._view.subarray(1)), t);
		}
		write(t) {
			if (!(t instanceof Uint8Array)) throw new Error('Buffer must be a Uint8Array');
			let r = this._view.byteLength;
			(this._view.byteOffset + this._view.byteLength + t.byteLength >= this._buffer.byteLength
				? this.alloc(t.byteLength)
				: (this._view = new Uint8Array(
						this._buffer.buffer,
						this._view.byteOffset,
						this._view.byteLength + t.byteLength
					)),
				this._view.set(t, r));
		}
		get end() {
			return this._view.byteLength === 0;
		}
		alloc(t) {
			if (t <= 0 || !Number.isInteger(t)) throw new Error('Amount must be a positive integer');
			let r = new Uint8Array(((this._buffer.byteLength + t) * 1.2) | 0),
				n = new Uint8Array(r.buffer, 0, this._view.byteLength + t);
			(n.set(this._view), (this._buffer = r), (this._view = n));
		}
	};
	function W(e) {
		if (!e) throw new Error('Input cannot be null or undefined');
		return e instanceof Uint8Array
			? e
			: e instanceof ArrayBuffer
				? new Uint8Array(e)
				: Array.isArray(e)
					? new Uint8Array(e)
					: 'buffer' in e
						? W(e.buffer)
						: new Uint8Array(e);
	}
	function Ue(e, t) {
		if (e.byteLength !== t.byteLength) return e.byteLength - t.byteLength;
		for (let r = 0; r < e.length; r++) if (e[r] !== t[r]) return e[r] - t[r];
		return 0;
	}
	function Mr(e, t) {
		return Ue(e, t) === 0;
	}
	function jr(e) {
		let t = BigInt(e);
		if (e <= 0) throw new RangeError('Input must be positive');
		return t.toString(2).length - 1;
	}
	function Pe(e) {
		if ((typeof e == 'number' && (e = BigInt(e)), e < BigInt(0)))
			throw new Error('Cannot leb encode negative values.');
		let t = (e === BigInt(0) ? 0 : jr(e)) + 1,
			r = new fe(new Uint8Array(t), 0);
		for (;;) {
			let n = Number(e & BigInt(127));
			if (((e /= BigInt(128)), e === BigInt(0))) {
				r.write(new Uint8Array([n]));
				break;
			} else r.write(new Uint8Array([n | 128]));
		}
		return r.buffer;
	}
	function Me(e) {
		if (!e) throw new Error('Input cannot be null or undefined');
		return e instanceof Uint8Array
			? e
			: e instanceof ArrayBuffer
				? new Uint8Array(e)
				: Array.isArray(e)
					? new Uint8Array(e)
					: 'buffer' in e
						? Me(e.buffer)
						: new Uint8Array(e);
	}
	function qr(e, t) {
		if (e.length !== t.length) return !1;
		for (let r = 0; r < e.length; r++) if (e[r] !== t[r]) return !1;
		return !0;
	}
	function je(e) {
		if (typeof e == 'string') return Hr(e);
		if (typeof e == 'number') return ht(Pe(e));
		if (e instanceof Uint8Array || ArrayBuffer.isView(e)) return ht(Me(e));
		if (Array.isArray(e)) {
			let t = e.map(je);
			return ht(Y(...t));
		}
		if (e && typeof e == 'object' && e._isPrincipal) return ht(e.toUint8Array());
		if (typeof e == 'object' && e !== null && typeof e.toHash == 'function') return je(e.toHash());
		if (typeof e == 'object') return Kr(e);
		if (typeof e == 'bigint') return ht(Pe(e));
		throw K.fromCode(new ce(e));
	}
	var Hr = (e) => {
		let t = new TextEncoder().encode(e);
		return ht(t);
	};
	function Mt(e) {
		return Kr(e);
	}
	function Kr(e) {
		let n = Object.entries(e)
				.filter(([, i]) => i !== void 0)
				.map(([i, c]) => {
					let a = Hr(i),
						u = je(c);
					return [a, u];
				})
				.sort(([i], [c]) => Ue(i, c)),
			o = Y(...n.map((i) => Y(...i)));
		return ht(o);
	}
	var Jn = new TextEncoder().encode('\ric-state-root'),
		jt = new TextEncoder().encode(`
ic-request`),
		Qn = new TextEncoder().encode('\vic-response'),
		qe = new TextEncoder().encode('ic-request-auth-delegation');
	var pt = class {
			getPrincipal() {
				return (
					this._principal ||
						(this._principal = Z.selfAuthenticating(new Uint8Array(this.getPublicKey().toDer()))),
					this._principal
				);
			}
			async transformRequest(t) {
				let { body: r, ...n } = t,
					o = Mt(r);
				return {
					...n,
					body: {
						content: r,
						sender_pubkey: this.getPublicKey().toDer(),
						sender_sig: await this.sign(Y(jt, o))
					}
				};
			}
		},
		qt = class {
			getPrincipal() {
				return Z.anonymous();
			}
			async transformRequest(t) {
				return { ...t, body: { content: t.body } };
			}
		};
	var ke = BigInt(0),
		Ke = BigInt(1);
	function ue(e, t = '') {
		if (typeof e != 'boolean') {
			let r = t && `"${t}"`;
			throw new Error(r + 'expected boolean, got type=' + typeof e);
		}
		return e;
	}
	function Ht(e, t, r = '') {
		let n = wt(e),
			o = e?.length,
			s = t !== void 0;
		if (!n || (s && o !== t)) {
			let i = r && `"${r}" `,
				c = s ? ` of length ${t}` : '',
				a = n ? `length=${o}` : `type=${typeof e}`;
			throw new Error(i + 'expected Uint8Array' + c + ', got ' + a);
		}
		return e;
	}
	function kr(e) {
		if (typeof e != 'string') throw new Error('hex string expected, got ' + typeof e);
		return e === '' ? ke : BigInt('0x' + e);
	}
	function $r(e) {
		return kr(v(e));
	}
	function xt(e) {
		return (G(e), kr(v(Uint8Array.from(e).reverse())));
	}
	function $e(e, t) {
		return H(e.toString(16).padStart(t * 2, '0'));
	}
	function Vr(e, t) {
		return $e(e, t).reverse();
	}
	function k(e, t, r) {
		let n;
		if (typeof t == 'string')
			try {
				n = H(t);
			} catch (s) {
				throw new Error(e + ' must be hex string or Uint8Array, cause: ' + s);
			}
		else if (wt(t)) n = Uint8Array.from(t);
		else throw new Error(e + ' must be hex string or Uint8Array');
		let o = n.length;
		if (typeof r == 'number' && o !== r)
			throw new Error(e + ' of length ' + r + ' expected, got ' + o);
		return n;
	}
	function Gr(e, t) {
		if (e.length !== t.length) return !1;
		let r = 0;
		for (let n = 0; n < e.length; n++) r |= e[n] ^ t[n];
		return r === 0;
	}
	function Ve(e) {
		return Uint8Array.from(e);
	}
	var He = (e) => typeof e == 'bigint' && ke <= e;
	function to(e, t, r) {
		return He(e) && He(t) && He(r) && t <= e && e < r;
	}
	function Ge(e, t, r, n) {
		if (!to(t, r, n))
			throw new Error('expected valid ' + e + ': ' + r + ' <= n < ' + n + ', got ' + t);
	}
	function Yr(e) {
		let t;
		for (t = 0; e > ke; e >>= Ke, t += 1);
		return t;
	}
	var Kt = (e) => (Ke << BigInt(e)) - Ke;
	function kt(e, t, r = {}) {
		if (!e || typeof e != 'object') throw new Error('expected valid options object');
		function n(o, s, i) {
			let c = e[o];
			if (i && c === void 0) return;
			let a = typeof c;
			if (a !== s || c === null)
				throw new Error(`param "${o}" is invalid: expected ${s}, got ${a}`);
		}
		(Object.entries(t).forEach(([o, s]) => n(o, s, !1)),
			Object.entries(r).forEach(([o, s]) => n(o, s, !0)));
	}
	var Ye = () => {
		throw new Error('not implemented');
	};
	function Fe(e) {
		let t = new WeakMap();
		return (r, ...n) => {
			let o = t.get(r);
			if (o !== void 0) return o;
			let s = e(r, ...n);
			return (t.set(r, s), s);
		};
	}
	var j = BigInt(0),
		P = BigInt(1),
		At = BigInt(2),
		zr = BigInt(3),
		Xr = BigInt(4),
		Wr = BigInt(5),
		eo = BigInt(7),
		Jr = BigInt(8),
		ro = BigInt(9),
		Qr = BigInt(16);
	function N(e, t) {
		let r = e % t;
		return r >= j ? r : t + r;
	}
	function z(e, t, r) {
		let n = e;
		for (; t-- > j;) ((n *= n), (n %= r));
		return n;
	}
	function Fr(e, t) {
		if (e === j) throw new Error('invert: expected non-zero number');
		if (t <= j) throw new Error('invert: expected positive modulus, got ' + t);
		let r = N(e, t),
			n = t,
			o = j,
			s = P,
			i = P,
			c = j;
		for (; r !== j;) {
			let u = n / r,
				h = n % r,
				d = o - i * u,
				f = s - c * u;
			((n = r), (r = h), (o = i), (s = c), (i = d), (c = f));
		}
		if (n !== P) throw new Error('invert: does not exist');
		return N(o, t);
	}
	function Ze(e, t, r) {
		if (!e.eql(e.sqr(t), r)) throw new Error('Cannot find square root');
	}
	function tn(e, t) {
		let r = (e.ORDER + P) / Xr,
			n = e.pow(t, r);
		return (Ze(e, n, t), n);
	}
	function no(e, t) {
		let r = (e.ORDER - Wr) / Jr,
			n = e.mul(t, At),
			o = e.pow(n, r),
			s = e.mul(t, o),
			i = e.mul(e.mul(s, At), o),
			c = e.mul(s, e.sub(i, e.ONE));
		return (Ze(e, c, t), c);
	}
	function oo(e) {
		let t = st(e),
			r = en(e),
			n = r(t, t.neg(t.ONE)),
			o = r(t, n),
			s = r(t, t.neg(n)),
			i = (e + eo) / Qr;
		return (c, a) => {
			let u = c.pow(a, i),
				h = c.mul(u, n),
				d = c.mul(u, o),
				f = c.mul(u, s),
				x = c.eql(c.sqr(h), a),
				p = c.eql(c.sqr(d), a);
			((u = c.cmov(u, h, x)), (h = c.cmov(f, d, p)));
			let b = c.eql(c.sqr(h), a),
				E = c.cmov(u, h, b);
			return (Ze(c, E, a), E);
		};
	}
	function en(e) {
		if (e < zr) throw new Error('sqrt is not defined for small field');
		let t = e - P,
			r = 0;
		for (; t % At === j;) ((t /= At), r++);
		let n = At,
			o = st(e);
		for (; Zr(o, n) === 1;)
			if (n++ > 1e3) throw new Error('Cannot find square root: probably non-prime P');
		if (r === 1) return tn;
		let s = o.pow(n, t),
			i = (t + P) / At;
		return function (a, u) {
			if (a.is0(u)) return u;
			if (Zr(a, u) !== 1) throw new Error('Cannot find square root');
			let h = r,
				d = a.mul(a.ONE, s),
				f = a.pow(u, t),
				x = a.pow(u, i);
			for (; !a.eql(f, a.ONE);) {
				if (a.is0(f)) return a.ZERO;
				let p = 1,
					b = a.sqr(f);
				for (; !a.eql(b, a.ONE);)
					if ((p++, (b = a.sqr(b)), p === h)) throw new Error('Cannot find square root');
				let E = P << BigInt(h - p - 1),
					l = a.pow(d, E);
				((h = p), (d = a.sqr(l)), (f = a.mul(f, d)), (x = a.mul(x, l)));
			}
			return x;
		};
	}
	function so(e) {
		return e % Xr === zr ? tn : e % Jr === Wr ? no : e % Qr === ro ? oo(e) : en(e);
	}
	var ot = (e, t) => (N(e, t) & P) === P,
		io = [
			'create',
			'isValid',
			'is0',
			'neg',
			'inv',
			'sqrt',
			'sqr',
			'eql',
			'add',
			'sub',
			'mul',
			'pow',
			'div',
			'addN',
			'subN',
			'mulN',
			'sqrN'
		];
	function rn(e) {
		let t = { ORDER: 'bigint', MASK: 'bigint', BYTES: 'number', BITS: 'number' },
			r = io.reduce((n, o) => ((n[o] = 'function'), n), t);
		return (kt(e, r), e);
	}
	function ao(e, t, r) {
		if (r < j) throw new Error('invalid exponent, negatives unsupported');
		if (r === j) return e.ONE;
		if (r === P) return t;
		let n = e.ONE,
			o = t;
		for (; r > j;) (r & P && (n = e.mul(n, o)), (o = e.sqr(o)), (r >>= P));
		return n;
	}
	function de(e, t, r = !1) {
		let n = new Array(t.length).fill(r ? e.ZERO : void 0),
			o = t.reduce((i, c, a) => (e.is0(c) ? i : ((n[a] = i), e.mul(i, c))), e.ONE),
			s = e.inv(o);
		return (
			t.reduceRight((i, c, a) => (e.is0(c) ? i : ((n[a] = e.mul(i, n[a])), e.mul(i, c))), s),
			n
		);
	}
	function Zr(e, t) {
		let r = (e.ORDER - P) / At,
			n = e.pow(t, r),
			o = e.eql(n, e.ONE),
			s = e.eql(n, e.ZERO),
			i = e.eql(n, e.neg(e.ONE));
		if (!o && !s && !i) throw new Error('invalid Legendre symbol result');
		return o ? 1 : s ? 0 : -1;
	}
	function nn(e, t) {
		t !== void 0 && _e(t);
		let r = t !== void 0 ? t : e.toString(2).length,
			n = Math.ceil(r / 8);
		return { nBitLength: r, nByteLength: n };
	}
	function st(e, t, r = !1, n = {}) {
		if (e <= j) throw new Error('invalid field: expected ORDER > 0, got ' + e);
		let o,
			s,
			i = !1,
			c;
		if (typeof t == 'object' && t != null) {
			if (n.sqrt || r) throw new Error('cannot specify opts in two arguments');
			let f = t;
			(f.BITS && (o = f.BITS),
				f.sqrt && (s = f.sqrt),
				typeof f.isLE == 'boolean' && (r = f.isLE),
				typeof f.modFromBytes == 'boolean' && (i = f.modFromBytes),
				(c = f.allowedLengths));
		} else (typeof t == 'number' && (o = t), n.sqrt && (s = n.sqrt));
		let { nBitLength: a, nByteLength: u } = nn(e, o);
		if (u > 2048) throw new Error('invalid field: expected ORDER of <= 2048 bytes');
		let h,
			d = Object.freeze({
				ORDER: e,
				isLE: r,
				BITS: a,
				BYTES: u,
				MASK: Kt(a),
				ZERO: j,
				ONE: P,
				allowedLengths: c,
				create: (f) => N(f, e),
				isValid: (f) => {
					if (typeof f != 'bigint')
						throw new Error('invalid field element: expected bigint, got ' + typeof f);
					return j <= f && f < e;
				},
				is0: (f) => f === j,
				isValidNot0: (f) => !d.is0(f) && d.isValid(f),
				isOdd: (f) => (f & P) === P,
				neg: (f) => N(-f, e),
				eql: (f, x) => f === x,
				sqr: (f) => N(f * f, e),
				add: (f, x) => N(f + x, e),
				sub: (f, x) => N(f - x, e),
				mul: (f, x) => N(f * x, e),
				pow: (f, x) => ao(d, f, x),
				div: (f, x) => N(f * Fr(x, e), e),
				sqrN: (f) => f * f,
				addN: (f, x) => f + x,
				subN: (f, x) => f - x,
				mulN: (f, x) => f * x,
				inv: (f) => Fr(f, e),
				sqrt: s || ((f) => (h || (h = so(e)), h(d, f))),
				toBytes: (f) => (r ? Vr(f, u) : $e(f, u)),
				fromBytes: (f, x = !0) => {
					if (c) {
						if (!c.includes(f.length) || f.length > u)
							throw new Error('Field.fromBytes: expected ' + c + ' bytes, got ' + f.length);
						let b = new Uint8Array(u);
						(b.set(f, r ? 0 : b.length - f.length), (f = b));
					}
					if (f.length !== u)
						throw new Error('Field.fromBytes: expected ' + u + ' bytes, got ' + f.length);
					let p = r ? xt(f) : $r(f);
					if ((i && (p = N(p, e)), !x && !d.isValid(p)))
						throw new Error('invalid field element: outside of range 0..ORDER');
					return p;
				},
				invertBatch: (f) => de(d, f),
				cmov: (f, x, p) => (p ? x : f)
			});
		return Object.freeze(d);
	}
	var he = BigInt(0),
		Je = BigInt(1);
	function on(e, t) {
		let r = t.negate();
		return e ? r : t;
	}
	function $t(e, t) {
		let r = de(
			e.Fp,
			t.map((n) => n.Z)
		);
		return t.map((n, o) => e.fromAffine(n.toAffine(r[o])));
	}
	function fn(e, t) {
		if (!Number.isSafeInteger(e) || e <= 0 || e > t)
			throw new Error('invalid window size, expected [1..' + t + '], got W=' + e);
	}
	function ze(e, t) {
		fn(e, t);
		let r = Math.ceil(t / e) + 1,
			n = 2 ** (e - 1),
			o = 2 ** e,
			s = Kt(e),
			i = BigInt(e);
		return { windows: r, windowSize: n, mask: s, maxNumber: o, shiftBy: i };
	}
	function sn(e, t, r) {
		let { windowSize: n, mask: o, maxNumber: s, shiftBy: i } = r,
			c = Number(e & o),
			a = e >> i;
		c > n && ((c -= s), (a += Je));
		let u = t * n,
			h = u + Math.abs(c) - 1,
			d = c === 0,
			f = c < 0,
			x = t % 2 !== 0;
		return { nextN: a, offset: h, isZero: d, isNeg: f, isNegF: x, offsetF: u };
	}
	function co(e, t) {
		if (!Array.isArray(e)) throw new Error('array expected');
		e.forEach((r, n) => {
			if (!(r instanceof t)) throw new Error('invalid point at index ' + n);
		});
	}
	function fo(e, t) {
		if (!Array.isArray(e)) throw new Error('array of scalars expected');
		e.forEach((r, n) => {
			if (!t.isValid(r)) throw new Error('invalid scalar at index ' + n);
		});
	}
	var Xe = new WeakMap(),
		un = new WeakMap();
	function We(e) {
		return un.get(e) || 1;
	}
	function an(e) {
		if (e !== he) throw new Error('invalid wNAF');
	}
	var le = class {
		constructor(t, r) {
			((this.BASE = t.BASE), (this.ZERO = t.ZERO), (this.Fn = t.Fn), (this.bits = r));
		}
		_unsafeLadder(t, r, n = this.ZERO) {
			let o = t;
			for (; r > he;) (r & Je && (n = n.add(o)), (o = o.double()), (r >>= Je));
			return n;
		}
		precomputeWindow(t, r) {
			let { windows: n, windowSize: o } = ze(r, this.bits),
				s = [],
				i = t,
				c = i;
			for (let a = 0; a < n; a++) {
				((c = i), s.push(c));
				for (let u = 1; u < o; u++) ((c = c.add(i)), s.push(c));
				i = c.double();
			}
			return s;
		}
		wNAF(t, r, n) {
			if (!this.Fn.isValid(n)) throw new Error('invalid scalar');
			let o = this.ZERO,
				s = this.BASE,
				i = ze(t, this.bits);
			for (let c = 0; c < i.windows; c++) {
				let { nextN: a, offset: u, isZero: h, isNeg: d, isNegF: f, offsetF: x } = sn(n, c, i);
				((n = a), h ? (s = s.add(on(f, r[x]))) : (o = o.add(on(d, r[u]))));
			}
			return (an(n), { p: o, f: s });
		}
		wNAFUnsafe(t, r, n, o = this.ZERO) {
			let s = ze(t, this.bits);
			for (let i = 0; i < s.windows && n !== he; i++) {
				let { nextN: c, offset: a, isZero: u, isNeg: h } = sn(n, i, s);
				if (((n = c), !u)) {
					let d = r[a];
					o = o.add(h ? d.negate() : d);
				}
			}
			return (an(n), o);
		}
		getPrecomputes(t, r, n) {
			let o = Xe.get(r);
			return (
				o ||
					((o = this.precomputeWindow(r, t)),
					t !== 1 && (typeof n == 'function' && (o = n(o)), Xe.set(r, o))),
				o
			);
		}
		cached(t, r, n) {
			let o = We(t);
			return this.wNAF(o, this.getPrecomputes(o, t, n), r);
		}
		unsafe(t, r, n, o) {
			let s = We(t);
			return s === 1
				? this._unsafeLadder(t, r, o)
				: this.wNAFUnsafe(s, this.getPrecomputes(s, t, n), r, o);
		}
		createCache(t, r) {
			(fn(r, this.bits), un.set(t, r), Xe.delete(t));
		}
		hasCache(t) {
			return We(t) !== 1;
		}
	};
	function pe(e, t, r, n) {
		(co(r, e), fo(n, t));
		let o = r.length,
			s = n.length;
		if (o !== s) throw new Error('arrays of points and scalars must have equal length');
		let i = e.ZERO,
			c = Yr(BigInt(o)),
			a = 1;
		c > 12 ? (a = c - 3) : c > 4 ? (a = c - 2) : c > 0 && (a = 2);
		let u = Kt(a),
			h = new Array(Number(u) + 1).fill(i),
			d = Math.floor((t.BITS - 1) / a) * a,
			f = i;
		for (let x = d; x >= 0; x -= a) {
			h.fill(i);
			for (let b = 0; b < s; b++) {
				let E = n[b],
					l = Number((E >> BigInt(x)) & u);
				h[l] = h[l].add(r[b]);
			}
			let p = i;
			for (let b = h.length - 1, E = i; b > 0; b--) ((E = E.add(h[b])), (p = p.add(E)));
			if (((f = f.add(p)), x !== 0)) for (let b = 0; b < a; b++) f = f.double();
		}
		return f;
	}
	function cn(e, t, r) {
		if (t) {
			if (t.ORDER !== e) throw new Error('Field.ORDER must match order: Fp == p, Fn == n');
			return (rn(t), t);
		} else return st(e, { isLE: r });
	}
	function dn(e, t, r = {}, n) {
		if ((n === void 0 && (n = e === 'edwards'), !t || typeof t != 'object'))
			throw new Error(`expected valid ${e} CURVE object`);
		for (let a of ['p', 'n', 'h']) {
			let u = t[a];
			if (!(typeof u == 'bigint' && u > he)) throw new Error(`CURVE.${a} must be positive bigint`);
		}
		let o = cn(t.p, r.Fp, n),
			s = cn(t.n, r.Fn, n),
			c = ['Gx', 'Gy', 'a', e === 'weierstrass' ? 'b' : 'd'];
		for (let a of c)
			if (!o.isValid(t[a])) throw new Error(`CURVE.${a} must be valid field element of CURVE.Fp`);
		return ((t = Object.freeze(Object.assign({}, t))), { CURVE: t, Fp: o, Fn: s });
	}
	var yt = BigInt(0),
		R = BigInt(1),
		Qe = BigInt(2),
		uo = BigInt(8);
	function ho(e, t, r, n) {
		let o = e.sqr(r),
			s = e.sqr(n),
			i = e.add(e.mul(t.a, o), s),
			c = e.add(e.ONE, e.mul(t.d, e.mul(o, s)));
		return e.eql(i, c);
	}
	function lo(e, t = {}) {
		let r = dn('edwards', e, t, t.FpFnLE),
			{ Fp: n, Fn: o } = r,
			s = r.CURVE,
			{ h: i } = s;
		kt(t, {}, { uvRatio: 'function' });
		let c = Qe << (BigInt(o.BYTES * 8) - R),
			a = (E) => n.create(E),
			u =
				t.uvRatio ||
				((E, l) => {
					try {
						return { isValid: !0, value: n.sqrt(n.div(E, l)) };
					} catch {
						return { isValid: !1, value: yt };
					}
				});
		if (!ho(n, s, s.Gx, s.Gy)) throw new Error('bad curve params: generator point');
		function h(E, l, w = !1) {
			let y = w ? R : yt;
			return (Ge('coordinate ' + E, l, y, c), l);
		}
		function d(E) {
			if (!(E instanceof p)) throw new Error('ExtendedPoint expected');
		}
		let f = Fe((E, l) => {
				let { X: w, Y: y, Z: _ } = E,
					B = E.is0();
				l == null && (l = B ? uo : n.inv(_));
				let D = a(w * l),
					C = a(y * l),
					A = n.mul(_, l);
				if (B) return { x: yt, y: R };
				if (A !== R) throw new Error('invZ was invalid');
				return { x: D, y: C };
			}),
			x = Fe((E) => {
				let { a: l, d: w } = s;
				if (E.is0()) throw new Error('bad point: ZERO');
				let { X: y, Y: _, Z: B, T: D } = E,
					C = a(y * y),
					A = a(_ * _),
					g = a(B * B),
					m = a(g * g),
					I = a(C * l),
					S = a(g * a(I + A)),
					T = a(m + a(w * a(C * A)));
				if (S !== T) throw new Error('bad point: equation left != right (1)');
				let O = a(y * _),
					L = a(B * D);
				if (O !== L) throw new Error('bad point: equation left != right (2)');
				return !0;
			});
		class p {
			constructor(l, w, y, _) {
				((this.X = h('x', l)),
					(this.Y = h('y', w)),
					(this.Z = h('z', y, !0)),
					(this.T = h('t', _)),
					Object.freeze(this));
			}
			static CURVE() {
				return s;
			}
			static fromAffine(l) {
				if (l instanceof p) throw new Error('extended point not allowed');
				let { x: w, y } = l || {};
				return (h('x', w), h('y', y), new p(w, y, R, a(w * y)));
			}
			static fromBytes(l, w = !1) {
				let y = n.BYTES,
					{ a: _, d: B } = s;
				((l = Ve(Ht(l, y, 'point'))), ue(w, 'zip215'));
				let D = Ve(l),
					C = l[y - 1];
				D[y - 1] = C & -129;
				let A = xt(D),
					g = w ? c : n.ORDER;
				Ge('point.y', A, yt, g);
				let m = a(A * A),
					I = a(m - R),
					S = a(B * m - _),
					{ isValid: T, value: O } = u(I, S);
				if (!T) throw new Error('bad point: invalid y coordinate');
				let L = (O & R) === R,
					q = (C & 128) !== 0;
				if (!w && O === yt && q) throw new Error('bad point: x=0 and x_0=1');
				return (q !== L && (O = a(-O)), p.fromAffine({ x: O, y: A }));
			}
			static fromHex(l, w = !1) {
				return p.fromBytes(k('point', l), w);
			}
			get x() {
				return this.toAffine().x;
			}
			get y() {
				return this.toAffine().y;
			}
			precompute(l = 8, w = !0) {
				return (b.createCache(this, l), w || this.multiply(Qe), this);
			}
			assertValidity() {
				x(this);
			}
			equals(l) {
				d(l);
				let { X: w, Y: y, Z: _ } = this,
					{ X: B, Y: D, Z: C } = l,
					A = a(w * C),
					g = a(B * _),
					m = a(y * C),
					I = a(D * _);
				return A === g && m === I;
			}
			is0() {
				return this.equals(p.ZERO);
			}
			negate() {
				return new p(a(-this.X), this.Y, this.Z, a(-this.T));
			}
			double() {
				let { a: l } = s,
					{ X: w, Y: y, Z: _ } = this,
					B = a(w * w),
					D = a(y * y),
					C = a(Qe * a(_ * _)),
					A = a(l * B),
					g = w + y,
					m = a(a(g * g) - B - D),
					I = A + D,
					S = I - C,
					T = A - D,
					O = a(m * S),
					L = a(I * T),
					q = a(m * T),
					ct = a(S * I);
				return new p(O, L, ct, q);
			}
			add(l) {
				d(l);
				let { a: w, d: y } = s,
					{ X: _, Y: B, Z: D, T: C } = this,
					{ X: A, Y: g, Z: m, T: I } = l,
					S = a(_ * A),
					T = a(B * g),
					O = a(C * y * I),
					L = a(D * m),
					q = a((_ + B) * (A + g) - S - T),
					ct = L - O,
					bt = L + O,
					tt = a(T - w * S),
					Nt = a(q * ct),
					Jt = a(bt * tt),
					Ie = a(q * tt),
					yr = a(ct * bt);
				return new p(Nt, Jt, yr, Ie);
			}
			subtract(l) {
				return this.add(l.negate());
			}
			multiply(l) {
				if (!o.isValidNot0(l)) throw new Error('invalid scalar: expected 1 <= sc < curve.n');
				let { p: w, f: y } = b.cached(this, l, (_) => $t(p, _));
				return $t(p, [w, y])[0];
			}
			multiplyUnsafe(l, w = p.ZERO) {
				if (!o.isValid(l)) throw new Error('invalid scalar: expected 0 <= sc < curve.n');
				return l === yt
					? p.ZERO
					: this.is0() || l === R
						? this
						: b.unsafe(this, l, (y) => $t(p, y), w);
			}
			isSmallOrder() {
				return this.multiplyUnsafe(i).is0();
			}
			isTorsionFree() {
				return b.unsafe(this, s.n).is0();
			}
			toAffine(l) {
				return f(this, l);
			}
			clearCofactor() {
				return i === R ? this : this.multiplyUnsafe(i);
			}
			toBytes() {
				let { x: l, y: w } = this.toAffine(),
					y = n.toBytes(w);
				return ((y[y.length - 1] |= l & R ? 128 : 0), y);
			}
			toHex() {
				return v(this.toBytes());
			}
			toString() {
				return `<Point ${this.is0() ? 'ZERO' : this.toHex()}>`;
			}
			get ex() {
				return this.X;
			}
			get ey() {
				return this.Y;
			}
			get ez() {
				return this.Z;
			}
			get et() {
				return this.T;
			}
			static normalizeZ(l) {
				return $t(p, l);
			}
			static msm(l, w) {
				return pe(p, o, l, w);
			}
			_setWindowSize(l) {
				this.precompute(l);
			}
			toRawBytes() {
				return this.toBytes();
			}
		}
		((p.BASE = new p(s.Gx, s.Gy, R, a(s.Gx * s.Gy))),
			(p.ZERO = new p(yt, R, R, yt)),
			(p.Fp = n),
			(p.Fn = o));
		let b = new le(p, o.BITS);
		return (p.BASE.precompute(8), p);
	}
	var xe = class {
		constructor(t) {
			this.ep = t;
		}
		static fromBytes(t) {
			Ye();
		}
		static fromHex(t) {
			Ye();
		}
		get x() {
			return this.toAffine().x;
		}
		get y() {
			return this.toAffine().y;
		}
		clearCofactor() {
			return this;
		}
		assertValidity() {
			this.ep.assertValidity();
		}
		toAffine(t) {
			return this.ep.toAffine(t);
		}
		toHex() {
			return v(this.toBytes());
		}
		toString() {
			return this.toHex();
		}
		isTorsionFree() {
			return !0;
		}
		isSmallOrder() {
			return !1;
		}
		add(t) {
			return (this.assertSame(t), this.init(this.ep.add(t.ep)));
		}
		subtract(t) {
			return (this.assertSame(t), this.init(this.ep.subtract(t.ep)));
		}
		multiply(t) {
			return this.init(this.ep.multiply(t));
		}
		multiplyUnsafe(t) {
			return this.init(this.ep.multiplyUnsafe(t));
		}
		double() {
			return this.init(this.ep.double());
		}
		negate() {
			return this.init(this.ep.negate());
		}
		precompute(t, r) {
			return this.init(this.ep.precompute(t, r));
		}
		toRawBytes() {
			return this.toBytes();
		}
	};
	function po(e, t, r = {}) {
		if (typeof t != 'function') throw new Error('"hash" function param is required');
		kt(
			r,
			{},
			{
				adjustScalarBytes: 'function',
				randomBytes: 'function',
				domain: 'function',
				prehash: 'function',
				mapToCurve: 'function'
			}
		);
		let { prehash: n } = r,
			{ BASE: o, Fp: s, Fn: i } = e,
			c = r.randomBytes || Oe,
			a = r.adjustScalarBytes || ((g) => g),
			u =
				r.domain ||
				((g, m, I) => {
					if ((ue(I, 'phflag'), m.length || I))
						throw new Error('Contexts/pre-hash are not supported');
					return g;
				});
		function h(g) {
			return i.create(xt(g));
		}
		function d(g) {
			let m = y.secretKey;
			g = k('private key', g, m);
			let I = k('hashed private key', t(g), 2 * m),
				S = a(I.slice(0, m)),
				T = I.slice(m, 2 * m),
				O = h(S);
			return { head: S, prefix: T, scalar: O };
		}
		function f(g) {
			let { head: m, prefix: I, scalar: S } = d(g),
				T = o.multiply(S),
				O = T.toBytes();
			return { head: m, prefix: I, scalar: S, point: T, pointBytes: O };
		}
		function x(g) {
			return f(g).pointBytes;
		}
		function p(g = Uint8Array.of(), ...m) {
			let I = Y(...m);
			return h(t(u(I, k('context', g), !!n)));
		}
		function b(g, m, I = {}) {
			((g = k('message', g)), n && (g = n(g)));
			let { prefix: S, scalar: T, pointBytes: O } = f(m),
				L = p(I.context, S, g),
				q = o.multiply(L).toBytes(),
				ct = p(I.context, q, O, g),
				bt = i.create(L + ct * T);
			if (!i.isValid(bt)) throw new Error('sign failed: invalid s');
			let tt = Y(q, i.toBytes(bt));
			return Ht(tt, y.signature, 'result');
		}
		let E = { zip215: !0 };
		function l(g, m, I, S = E) {
			let { context: T, zip215: O } = S,
				L = y.signature;
			((g = k('signature', g, L)),
				(m = k('message', m)),
				(I = k('publicKey', I, y.publicKey)),
				O !== void 0 && ue(O, 'zip215'),
				n && (m = n(m)));
			let q = L / 2,
				ct = g.subarray(0, q),
				bt = xt(g.subarray(q, L)),
				tt,
				Nt,
				Jt;
			try {
				((tt = e.fromBytes(I, O)), (Nt = e.fromBytes(ct, O)), (Jt = o.multiplyUnsafe(bt)));
			} catch {
				return !1;
			}
			if (!O && tt.isSmallOrder()) return !1;
			let Ie = p(T, Nt.toBytes(), tt.toBytes(), m);
			return Nt.add(tt.multiplyUnsafe(Ie)).subtract(Jt).clearCofactor().is0();
		}
		let w = s.BYTES,
			y = { secretKey: w, publicKey: w, signature: 2 * w, seed: w };
		function _(g = c(y.seed)) {
			return Ht(g, y.seed, 'seed');
		}
		function B(g) {
			let m = A.randomSecretKey(g);
			return { secretKey: m, publicKey: x(m) };
		}
		function D(g) {
			return wt(g) && g.length === i.BYTES;
		}
		function C(g, m) {
			try {
				return !!e.fromBytes(g, m);
			} catch {
				return !1;
			}
		}
		let A = {
			getExtendedPublicKey: f,
			randomSecretKey: _,
			isValidSecretKey: D,
			isValidPublicKey: C,
			toMontgomery(g) {
				let { y: m } = e.fromBytes(g),
					I = y.publicKey,
					S = I === 32;
				if (!S && I !== 57) throw new Error('only defined for 25519 and 448');
				let T = S ? s.div(R + m, R - m) : s.div(m - R, m + R);
				return s.toBytes(T);
			},
			toMontgomerySecret(g) {
				let m = y.secretKey;
				Ht(g, m);
				let I = t(g.subarray(0, m));
				return a(I).subarray(0, m);
			},
			randomPrivateKey: _,
			precompute(g = 8, m = e.BASE) {
				return m.precompute(g, !1);
			}
		};
		return Object.freeze({
			keygen: B,
			getPublicKey: x,
			sign: b,
			verify: l,
			utils: A,
			Point: e,
			lengths: y
		});
	}
	function xo(e) {
		let t = { a: e.a, d: e.d, p: e.Fp.ORDER, n: e.n, h: e.h, Gx: e.Gx, Gy: e.Gy },
			r = e.Fp,
			n = st(t.n, e.nBitLength, !0),
			o = { Fp: r, Fn: n, uvRatio: e.uvRatio },
			s = {
				randomBytes: e.randomBytes,
				adjustScalarBytes: e.adjustScalarBytes,
				domain: e.domain,
				prehash: e.prehash,
				mapToCurve: e.mapToCurve
			};
		return { CURVE: t, curveOpts: o, hash: e.hash, eddsaOpts: s };
	}
	function yo(e, t) {
		let r = t.Point;
		return Object.assign({}, t, {
			ExtendedPoint: r,
			CURVE: e,
			nBitLength: r.Fn.BITS,
			nByteLength: r.Fn.BYTES
		});
	}
	function hn(e) {
		let { CURVE: t, curveOpts: r, hash: n, eddsaOpts: o } = xo(e),
			s = lo(t, r),
			i = po(s, n, o);
		return yo(e, i);
	}
	var go = BigInt(0),
		it = BigInt(1),
		ln = BigInt(2),
		di = BigInt(3),
		bo = BigInt(5),
		mo = BigInt(8),
		vt = BigInt('0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed'),
		Vt = {
			p: vt,
			n: BigInt('0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed'),
			h: mo,
			a: BigInt('0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec'),
			d: BigInt('0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3'),
			Gx: BigInt('0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a'),
			Gy: BigInt('0x6666666666666666666666666666666666666666666666666666666666666658')
		};
	function wo(e) {
		let t = BigInt(10),
			r = BigInt(20),
			n = BigInt(40),
			o = BigInt(80),
			s = vt,
			c = (((e * e) % s) * e) % s,
			a = (z(c, ln, s) * c) % s,
			u = (z(a, it, s) * e) % s,
			h = (z(u, bo, s) * u) % s,
			d = (z(h, t, s) * h) % s,
			f = (z(d, r, s) * d) % s,
			x = (z(f, n, s) * f) % s,
			p = (z(x, o, s) * x) % s,
			b = (z(p, o, s) * x) % s,
			E = (z(b, t, s) * h) % s;
		return { pow_p_5_8: (z(E, ln, s) * e) % s, b2: c };
	}
	function Eo(e) {
		return ((e[0] &= 248), (e[31] &= 127), (e[31] |= 64), e);
	}
	var tr = BigInt('19681161376707505956807079304988542015446066515923890162744021073123829784752');
	function nr(e, t) {
		let r = vt,
			n = N(t * t * t, r),
			o = N(n * n * t, r),
			s = wo(e * o).pow_p_5_8,
			i = N(e * n * s, r),
			c = N(t * i * i, r),
			a = i,
			u = N(i * tr, r),
			h = c === e,
			d = c === N(-e, r),
			f = c === N(-e * tr, r);
		return (
			h && (i = a),
			(d || f) && (i = u),
			ot(i, r) && (i = N(-i, r)),
			{ isValid: h || d, value: i }
		);
	}
	var gt = st(Vt.p, { isLE: !0 }),
		Io = st(Vt.n, { isLE: !0 }),
		_o = { ...Vt, Fp: gt, hash: Ur, adjustScalarBytes: Eo, uvRatio: nr },
		$ = hn(_o);
	var er = tr,
		Ao = BigInt('25063068953384623474111414158702152701244531502492656460079210482610430750235'),
		Bo = BigInt('54469307008909316920995813868745141605393597292927456921205312896311721017578'),
		So = BigInt('1159843021668779879193775521855586647937357759715417654439879720876111806838'),
		Oo = BigInt('40440834346308536858101042469323190826248399146238708352240133220865137265952'),
		pn = (e) => nr(it, e),
		To = BigInt('0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff'),
		rr = (e) => $.Point.Fp.create(xt(e) & To);
	function xn(e) {
		let { d: t } = Vt,
			r = vt,
			n = (l) => gt.create(l),
			o = n(er * e * e),
			s = n((o + it) * So),
			i = BigInt(-1),
			c = n((i - t * o) * n(o + t)),
			{ isValid: a, value: u } = nr(s, c),
			h = n(u * e);
		(ot(h, r) || (h = n(-h)), a || (u = h), a || (i = o));
		let d = n(i * (o - it) * Oo - c),
			f = u * u,
			x = n((u + u) * c),
			p = n(d * Ao),
			b = n(it - f),
			E = n(it + f);
		return new $.Point(n(x * E), n(b * p), n(p * E), n(x * b));
	}
	function vo(e) {
		G(e, 64);
		let t = rr(e.subarray(0, 32)),
			r = xn(t),
			n = rr(e.subarray(32, 64)),
			o = xn(n);
		return new at(r.add(o));
	}
	var at = class e extends xe {
		constructor(t) {
			super(t);
		}
		static fromAffine(t) {
			return new e($.Point.fromAffine(t));
		}
		assertSame(t) {
			if (!(t instanceof e)) throw new Error('RistrettoPoint expected');
		}
		init(t) {
			return new e(t);
		}
		static hashToCurve(t) {
			return vo(k('ristrettoHash', t, 64));
		}
		static fromBytes(t) {
			G(t, 32);
			let { a: r, d: n } = Vt,
				o = vt,
				s = (_) => gt.create(_),
				i = rr(t);
			if (!Gr(gt.toBytes(i), t) || ot(i, o)) throw new Error('invalid ristretto255 encoding 1');
			let c = s(i * i),
				a = s(it + r * c),
				u = s(it - r * c),
				h = s(a * a),
				d = s(u * u),
				f = s(r * n * h - d),
				{ isValid: x, value: p } = pn(s(f * d)),
				b = s(p * u),
				E = s(p * b * f),
				l = s((i + i) * b);
			ot(l, o) && (l = s(-l));
			let w = s(a * E),
				y = s(l * w);
			if (!x || ot(y, o) || w === go) throw new Error('invalid ristretto255 encoding 2');
			return new e(new $.Point(l, w, it, y));
		}
		static fromHex(t) {
			return e.fromBytes(k('ristrettoHex', t, 32));
		}
		static msm(t, r) {
			return pe(e, $.Point.Fn, t, r);
		}
		toBytes() {
			let { X: t, Y: r, Z: n, T: o } = this.ep,
				s = vt,
				i = (E) => gt.create(E),
				c = i(i(n + r) * i(n - r)),
				a = i(t * r),
				u = i(a * a),
				{ value: h } = pn(i(c * u)),
				d = i(h * c),
				f = i(h * a),
				x = i(d * f * o),
				p;
			if (ot(o * x, s)) {
				let E = i(r * er),
					l = i(t * er);
				((t = E), (r = l), (p = i(d * Bo)));
			} else p = f;
			ot(t * x, s) && (r = i(-r));
			let b = i((n - r) * p);
			return (ot(b, s) && (b = i(-b)), gt.toBytes(b));
		}
		equals(t) {
			this.assertSame(t);
			let { X: r, Y: n } = this.ep,
				{ X: o, Y: s } = t.ep,
				i = (u) => gt.create(u),
				c = i(r * s) === i(n * o),
				a = i(n * s) === i(r * o);
			return c || a;
		}
		is0() {
			return this.equals(e.ZERO);
		}
	};
	at.BASE = new at($.Point.BASE);
	at.ZERO = new at($.Point.ZERO);
	at.Fp = gt;
	at.Fn = Io;
	var yn = (e) => {
			if (e <= 127) return 1;
			if (e <= 255) return 2;
			if (e <= 65535) return 3;
			if (e <= 16777215) return 4;
			throw K.fromCode(new Pt('Length too long (> 4 bytes)'));
		},
		gn = (e, t, r) => {
			if (r <= 127) return ((e[t] = r), 1);
			if (r <= 255) return ((e[t] = 129), (e[t + 1] = r), 2);
			if (r <= 65535) return ((e[t] = 130), (e[t + 1] = r >> 8), (e[t + 2] = r), 3);
			if (r <= 16777215)
				return ((e[t] = 131), (e[t + 1] = r >> 16), (e[t + 2] = r >> 8), (e[t + 3] = r), 4);
			throw K.fromCode(new Pt('Length too long (> 4 bytes)'));
		},
		or = (e, t) => {
			if (e[t] < 128) return 1;
			if (e[t] === 128) throw K.fromCode(new lt('Invalid length 0'));
			if (e[t] === 129) return 2;
			if (e[t] === 130) return 3;
			if (e[t] === 131) return 4;
			throw K.fromCode(new lt('Length too long (> 4 bytes)'));
		},
		Do = (e, t) => {
			let r = or(e, t);
			if (r === 1) return e[t];
			if (r === 2) return e[t + 1];
			if (r === 3) return (e[t + 1] << 8) + e[t + 2];
			if (r === 4) return (e[t + 1] << 16) + (e[t + 2] << 8) + e[t + 3];
			throw K.fromCode(new lt('Length too long (> 4 bytes)'));
		},
		xi = Uint8Array.from([48, 12, 6, 10, 43, 6, 1, 4, 1, 131, 184, 67, 1, 1]),
		sr = Uint8Array.from([48, 5, 6, 3, 43, 101, 112]),
		yi = Uint8Array.from([48, 16, 6, 7, 42, 134, 72, 206, 61, 2, 1, 6, 5, 43, 129, 4, 0, 10]),
		gi = Uint8Array.from([
			48, 29, 6, 13, 43, 6, 1, 4, 1, 130, 220, 124, 5, 3, 1, 2, 1, 6, 12, 43, 6, 1, 4, 1, 130, 220,
			124, 5, 3, 2, 1
		]);
	function bn(e, t) {
		let r = 2 + yn(e.byteLength + 1),
			n = t.byteLength + r + e.byteLength,
			o = 0,
			s = new Uint8Array(1 + yn(n) + n);
		return (
			(s[o++] = 48),
			(o += gn(s, o, n)),
			s.set(t, o),
			(o += t.byteLength),
			(s[o++] = 3),
			(o += gn(s, o, e.byteLength + 1)),
			(s[o++] = 0),
			s.set(new Uint8Array(e), o),
			s
		);
	}
	var mn = (e, t) => {
		let r = 0,
			n = (c, a) => {
				if (o[r++] !== c) throw K.fromCode(new lt(`Expected ${a} at offset ${r}`));
			},
			o = new Uint8Array(e);
		if ((n(48, 'sequence'), (r += or(o, r)), !qr(o.slice(r, r + t.byteLength), t)))
			throw K.fromCode(new lt('Not the expected OID.'));
		((r += t.byteLength), n(3, 'bit string'));
		let s = Do(o, r) - 1;
		((r += or(o, r)), n(0, '0 padding'));
		let i = o.slice(r);
		if (s !== i.length) throw K.fromCode(new ae(s, i.length));
		return i;
	};
	function wn(e) {
		return e !== null && typeof e == 'object';
	}
	var Gt = class e {
			static from(t) {
				if (typeof t == 'string') {
					let r = H(t);
					return this.fromRaw(r);
				}
				if (wn(t)) {
					let r = t;
					if (wn(r) && Object.hasOwnProperty.call(r, '__derEncodedPublicKey__'))
						return this.fromDer(r);
					if (ArrayBuffer.isView(r)) {
						let n = r;
						return this.fromRaw(W(n.buffer));
					}
					if (r instanceof ArrayBuffer) return this.fromRaw(W(r));
					if ('rawKey' in r && r.rawKey instanceof Uint8Array) return this.fromRaw(r.rawKey);
					if ('derKey' in r) return this.fromDer(r.derKey);
					if ('toDer' in r) return this.fromDer(r.toDer());
				}
				throw new Error('Cannot construct Ed25519PublicKey from the provided key.');
			}
			static fromRaw(t) {
				return new e(t);
			}
			static fromDer(t) {
				return new e(this.derDecode(t));
			}
			static {
				this.RAW_KEY_LENGTH = 32;
			}
			static derEncode(t) {
				let r = bn(t, sr);
				return ((r.__derEncodedPublicKey__ = void 0), r);
			}
			static derDecode(t) {
				let r = mn(t, sr);
				if (r.length !== this.RAW_KEY_LENGTH)
					throw new Error('An Ed25519 public key must be exactly 32bytes long');
				return r;
			}
			#t;
			get rawKey() {
				return this.#t;
			}
			#e;
			get derKey() {
				return this.#e;
			}
			constructor(t) {
				if (t.byteLength !== e.RAW_KEY_LENGTH)
					throw new Error('An Ed25519 public key must be exactly 32bytes long');
				((this.#t = t), (this.#e = e.derEncode(t)));
			}
			toDer() {
				return this.derKey;
			}
			toRaw() {
				return this.rawKey;
			}
		},
		Bt = class e extends pt {
			static generate(t) {
				if (t && t.length !== 32) throw new Error('Ed25519 Seed needs to be 32 bytes long.');
				(t || (t = $.utils.randomPrivateKey()),
					Mr(t, new Uint8Array(new Array(32).fill(0))) &&
						console.warn(
							'Seed is all zeros. This is not a secure seed. Please provide a seed with sufficient entropy if this is a production environment.'
						));
				let r = new Uint8Array(32);
				for (let o = 0; o < 32; o++) r[o] = t[o];
				let n = $.getPublicKey(r);
				return e.fromKeyPair(n, r);
			}
			static fromParsedJson(t) {
				let [r, n] = t;
				return new e(Gt.fromDer(H(r)), H(n));
			}
			static fromJSON(t) {
				let r = JSON.parse(t);
				if (Array.isArray(r)) {
					if (typeof r[0] == 'string' && typeof r[1] == 'string')
						return this.fromParsedJson([r[0], r[1]]);
					throw new Error('Deserialization error: JSON must have at least 2 items.');
				}
				throw new Error(
					`Deserialization error: Invalid JSON type for string: ${JSON.stringify(t)}`
				);
			}
			static fromKeyPair(t, r) {
				return new e(Gt.fromRaw(t), r);
			}
			static fromSecretKey(t) {
				let r = $.getPublicKey(t);
				return e.fromKeyPair(r, t);
			}
			#t;
			#e;
			constructor(t, r) {
				(super(), (this.#t = Gt.from(t)), (this.#e = r));
			}
			toJSON() {
				return [v(this.#t.toDer()), v(this.#e)];
			}
			getKeyPair() {
				return { secretKey: this.#e, publicKey: this.#t };
			}
			getPublicKey() {
				return this.#t;
			}
			async sign(t) {
				let r = $.sign(t, this.#e.slice(0, 32));
				return (Object.defineProperty(r, '__signature__', { enumerable: !1, value: void 0 }), r);
			}
			static verify(t, r, n) {
				let [o, s, i] = [t, r, n].map((c) => (typeof c == 'string' && (c = H(c)), W(c)));
				return $.verify(o, s, i);
			}
		};
	var ir = class e extends Error {
		constructor(t) {
			(super(t), (this.message = t), Object.setPrototypeOf(this, e.prototype));
		}
	};
	function En(e) {
		if (typeof global < 'u' && global.crypto && global.crypto.subtle) return global.crypto.subtle;
		if (e) return e;
		if (typeof crypto < 'u' && crypto.subtle) return crypto.subtle;
		throw new ir(
			'Global crypto was not available and none was provided. Please inlcude a SubtleCrypto implementation. See https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto'
		);
	}
	var Dt = class e extends pt {
		static async generate(t) {
			let { extractable: r = !1, keyUsages: n = ['sign', 'verify'], subtleCrypto: o } = t ?? {},
				s = En(o),
				i = await s.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, r, n),
				c = W(await s.exportKey('spki', i.publicKey));
			return (Object.assign(c, { __derEncodedPublicKey__: void 0 }), new this(i, c, s));
		}
		static async fromKeyPair(t, r) {
			let n = En(r),
				o = W(await n.exportKey('spki', t.publicKey));
			return (Object.assign(o, { __derEncodedPublicKey__: void 0 }), new e(t, o, n));
		}
		constructor(t, r, n) {
			(super(), (this._keyPair = t), (this._derKey = r), (this._subtleCrypto = n));
		}
		getKeyPair() {
			return this._keyPair;
		}
		getPublicKey() {
			let t = this._derKey,
				r = Object.create(this._keyPair.publicKey);
			return (
				(r.toDer = function () {
					return t;
				}),
				r
			);
		}
		async sign(t) {
			let r = { name: 'ECDSA', hash: { name: 'SHA-256' } },
				n = W(await this._subtleCrypto.sign(r, this._keyPair.privateKey, t));
			return (Object.assign(n, { __signature__: void 0 }), n);
		}
	};
	var ye = class {
		#t;
		get rawKey() {
			return this.#t.rawKey;
		}
		get derKey() {
			return this.#t.derKey;
		}
		toDer() {
			return this.#t.toDer();
		}
		getPublicKey() {
			return this.#t;
		}
		getPrincipal() {
			if (!this.#t.rawKey)
				throw new Error('Cannot get principal from a public key without a raw key.');
			return Z.fromUint8Array(new Uint8Array(this.#t.rawKey));
		}
		transformRequest() {
			return Promise.reject(
				'Not implemented. You are attempting to use a partial identity to sign calls, but this identity only has access to the public key.To sign calls, use a DelegationIdentity instead.'
			);
		}
		constructor(t) {
			this.#t = t;
		}
	};
	function ge(e) {
		return e instanceof Uint8Array ? v(e) : v(new Uint8Array(e));
	}
	function ar(e) {
		if (typeof e != 'string' || e.length < 64) throw new Error('Invalid public key.');
		return H(e);
	}
	var Ct = class {
		constructor(t, r, n) {
			((this.pubkey = t), (this.expiration = r), (this.targets = n));
		}
		toCborValue() {
			return {
				pubkey: this.pubkey,
				expiration: this.expiration,
				...(this.targets && { targets: this.targets })
			};
		}
		toJSON() {
			return {
				expiration: this.expiration.toString(16),
				pubkey: ge(this.pubkey),
				...(this.targets && { targets: this.targets.map((t) => t.toHex()) })
			};
		}
	};
	async function Co(e, t, r, n) {
		let o = new Ct(t.toDer(), BigInt(+r) * BigInt(1e6), n),
			s = new Uint8Array([...qe, ...new Uint8Array(Mt({ ...o }))]),
			i = await e.sign(s);
		return { delegation: o, signature: i };
	}
	var St = class e {
			static async create(t, r, n = new Date(Date.now() + 900 * 1e3), o = {}) {
				let s = await Co(t, r, n, o.targets);
				return new e(
					[...(o.previous?.delegations || []), s],
					o.previous?.publicKey || t.getPublicKey().toDer()
				);
			}
			static fromJSON(t) {
				let { publicKey: r, delegations: n } = typeof t == 'string' ? JSON.parse(t) : t;
				if (!Array.isArray(n)) throw new Error('Invalid delegations.');
				let o = n.map((s) => {
					let { delegation: i, signature: c } = s,
						{ pubkey: a, expiration: u, targets: h } = i;
					if (h !== void 0 && !Array.isArray(h)) throw new Error('Invalid targets.');
					return {
						delegation: new Ct(
							ar(a),
							BigInt(`0x${u}`),
							h &&
								h.map((d) => {
									if (typeof d != 'string') throw new Error('Invalid target.');
									return Z.fromHex(d);
								})
						),
						signature: ar(c)
					};
				});
				return new this(o, ar(r));
			}
			static fromDelegations(t, r) {
				return new this(t, r);
			}
			constructor(t, r) {
				((this.delegations = t), (this.publicKey = r));
			}
			toJSON() {
				return {
					delegations: this.delegations.map((t) => {
						let { delegation: r, signature: n } = t,
							{ targets: o } = r;
						return {
							delegation: {
								expiration: r.expiration.toString(16),
								pubkey: ge(r.pubkey),
								...(o && { targets: o.map((s) => s.toHex()) })
							},
							signature: ge(n)
						};
					}),
					publicKey: ge(this.publicKey)
				};
			}
		},
		Yt = class extends pt {
			static fromDelegation(t, r) {
				return new this(t, r);
			}
			constructor(t, r) {
				(super(), (this._inner = t), (this._delegation = r));
			}
			getDelegation() {
				return this._delegation;
			}
			getPublicKey() {
				return { derKey: this._delegation.publicKey, toDer: () => this._delegation.publicKey };
			}
			sign(t) {
				return this._inner.sign(t);
			}
			async transformRequest(t) {
				let { body: r, ...n } = t,
					o = await Mt(r);
				return {
					...n,
					body: {
						content: r,
						sender_sig: await this.sign(new Uint8Array([...jt, ...new Uint8Array(o)])),
						sender_delegation: this._delegation.delegations,
						sender_pubkey: this._delegation.publicKey
					}
				};
			}
		},
		Ft = class e extends ye {
			#t;
			get delegation() {
				return this.#t;
			}
			constructor(t, r) {
				(super(t), (this.#t = r));
			}
			static fromDelegation(t, r) {
				return new e(t, r);
			}
		};
	function Zt(e, t) {
		for (let { delegation: o } of e.delegations)
			if (+new Date(Number(o.expiration / BigInt(1e6))) <= +Date.now()) return !1;
		let r = [],
			n = t?.scope;
		n &&
			(Array.isArray(n)
				? r.push(...n.map((o) => (typeof o == 'string' ? Z.fromText(o) : o)))
				: r.push(typeof n == 'string' ? Z.fromText(n) : n));
		for (let o of r) {
			let s = o.toText();
			for (let { delegation: i } of e.delegations) {
				if (i.targets === void 0) continue;
				let c = !0;
				for (let a of i.targets)
					if (a.toText() === s) {
						c = !1;
						break;
					}
				if (c) return !1;
			}
		}
		return !0;
	}
	var In = ['mousedown', 'mousemove', 'keydown', 'touchstart', 'wheel'],
		zt = class e {
			callbacks = [];
			idleTimeout = 600 * 1e3;
			timeoutID = void 0;
			static create(t = {}) {
				return new e(t);
			}
			constructor(t = {}) {
				let { onIdle: r, idleTimeout: n = 600 * 1e3 } = t || {};
				((this.callbacks = r ? [r] : []), (this.idleTimeout = n));
				let o = this._resetTimer.bind(this);
				(window.addEventListener('load', o, !0),
					In.forEach((i) => {
						document.addEventListener(i, o, !0);
					}));
				let s = (i, c) => {
					let a;
					return (...u) => {
						let h = this,
							d = () => {
								((a = void 0), i.apply(h, u));
							};
						(clearTimeout(a), (a = window.setTimeout(d, c)));
					};
				};
				if (t?.captureScroll) {
					let i = s(o, t?.scrollDebounce ?? 100);
					window.addEventListener('scroll', i, !0);
				}
				o();
			}
			registerCallback(t) {
				this.callbacks.push(t);
			}
			exit() {
				(clearTimeout(this.timeoutID), window.removeEventListener('load', this._resetTimer, !0));
				let t = this._resetTimer.bind(this);
				(In.forEach((r) => {
					document.removeEventListener(r, t, !0);
				}),
					this.callbacks.forEach((r) => {
						r();
					}));
			}
			_resetTimer() {
				let t = this.exit.bind(this);
				(window.clearTimeout(this.timeoutID),
					(this.timeoutID = window.setTimeout(t, this.idleTimeout)));
			}
		};
	var No = (e, t) => t.some((r) => e instanceof r),
		_n,
		An;
	function Lo() {
		return _n || (_n = [IDBDatabase, IDBObjectStore, IDBIndex, IDBCursor, IDBTransaction]);
	}
	function Ro() {
		return (
			An ||
			(An = [
				IDBCursor.prototype.advance,
				IDBCursor.prototype.continue,
				IDBCursor.prototype.continuePrimaryKey
			])
		);
	}
	var Bn = new WeakMap(),
		fr = new WeakMap(),
		Sn = new WeakMap(),
		cr = new WeakMap(),
		dr = new WeakMap();
	function Uo(e) {
		let t = new Promise((r, n) => {
			let o = () => {
					(e.removeEventListener('success', s), e.removeEventListener('error', i));
				},
				s = () => {
					(r(J(e.result)), o());
				},
				i = () => {
					(n(e.error), o());
				};
			(e.addEventListener('success', s), e.addEventListener('error', i));
		});
		return (
			t
				.then((r) => {
					r instanceof IDBCursor && Bn.set(r, e);
				})
				.catch(() => {}),
			dr.set(t, e),
			t
		);
	}
	function Po(e) {
		if (fr.has(e)) return;
		let t = new Promise((r, n) => {
			let o = () => {
					(e.removeEventListener('complete', s),
						e.removeEventListener('error', i),
						e.removeEventListener('abort', i));
				},
				s = () => {
					(r(), o());
				},
				i = () => {
					(n(e.error || new DOMException('AbortError', 'AbortError')), o());
				};
			(e.addEventListener('complete', s),
				e.addEventListener('error', i),
				e.addEventListener('abort', i));
		});
		fr.set(e, t);
	}
	var ur = {
		get(e, t, r) {
			if (e instanceof IDBTransaction) {
				if (t === 'done') return fr.get(e);
				if (t === 'objectStoreNames') return e.objectStoreNames || Sn.get(e);
				if (t === 'store')
					return r.objectStoreNames[1] ? void 0 : r.objectStore(r.objectStoreNames[0]);
			}
			return J(e[t]);
		},
		set(e, t, r) {
			return ((e[t] = r), !0);
		},
		has(e, t) {
			return e instanceof IDBTransaction && (t === 'done' || t === 'store') ? !0 : t in e;
		}
	};
	function On(e) {
		ur = e(ur);
	}
	function Mo(e) {
		return e === IDBDatabase.prototype.transaction &&
			!('objectStoreNames' in IDBTransaction.prototype)
			? function (t, ...r) {
					let n = e.call(be(this), t, ...r);
					return (Sn.set(n, t.sort ? t.sort() : [t]), J(n));
				}
			: Ro().includes(e)
				? function (...t) {
						return (e.apply(be(this), t), J(Bn.get(this)));
					}
				: function (...t) {
						return J(e.apply(be(this), t));
					};
	}
	function jo(e) {
		return typeof e == 'function'
			? Mo(e)
			: (e instanceof IDBTransaction && Po(e), No(e, Lo()) ? new Proxy(e, ur) : e);
	}
	function J(e) {
		if (e instanceof IDBRequest) return Uo(e);
		if (cr.has(e)) return cr.get(e);
		let t = jo(e);
		return (t !== e && (cr.set(e, t), dr.set(t, e)), t);
	}
	var be = (e) => dr.get(e);
	function vn(e, t, { blocked: r, upgrade: n, blocking: o, terminated: s } = {}) {
		let i = indexedDB.open(e, t),
			c = J(i);
		return (
			n &&
				i.addEventListener('upgradeneeded', (a) => {
					n(J(i.result), a.oldVersion, a.newVersion, J(i.transaction), a);
				}),
			r && i.addEventListener('blocked', (a) => r(a.oldVersion, a.newVersion, a)),
			c
				.then((a) => {
					(s && a.addEventListener('close', () => s()),
						o && a.addEventListener('versionchange', (u) => o(u.oldVersion, u.newVersion, u)));
				})
				.catch(() => {}),
			c
		);
	}
	var qo = ['get', 'getKey', 'getAll', 'getAllKeys', 'count'],
		Ho = ['put', 'add', 'delete', 'clear'],
		hr = new Map();
	function Tn(e, t) {
		if (!(e instanceof IDBDatabase && !(t in e) && typeof t == 'string')) return;
		if (hr.get(t)) return hr.get(t);
		let r = t.replace(/FromIndex$/, ''),
			n = t !== r,
			o = Ho.includes(r);
		if (!(r in (n ? IDBIndex : IDBObjectStore).prototype) || !(o || qo.includes(r))) return;
		let s = async function (i, ...c) {
			let a = this.transaction(i, o ? 'readwrite' : 'readonly'),
				u = a.store;
			return (n && (u = u.index(c.shift())), (await Promise.all([u[r](...c), o && a.done]))[0]);
		};
		return (hr.set(t, s), s);
	}
	On((e) => ({
		...e,
		get: (t, r, n) => Tn(t, r) || e.get(t, r, n),
		has: (t, r) => !!Tn(t, r) || e.has(t, r)
	}));
	var Dn = 'auth-client-db',
		Cn = 'ic-keyval',
		Ko = async (e = Dn, t = Cn, r) => (
			globalThis.localStorage?.getItem(M) &&
				(globalThis.localStorage.removeItem(M), globalThis.localStorage.removeItem(V)),
			await vn(e, r, {
				upgrade: (n) => {
					(n.objectStoreNames.contains(t) && n.clear(t), n.createObjectStore(t));
				}
			})
		);
	async function ko(e, t, r) {
		return await e.get(t, r);
	}
	async function $o(e, t, r, n) {
		return await e.put(t, n, r);
	}
	async function Vo(e, t, r) {
		return await e.delete(t, r);
	}
	var me = class e {
		constructor(t, r) {
			((this._db = t), (this._storeName = r));
		}
		static async create(t) {
			let { dbName: r = Dn, storeName: n = Cn, version: o = Nn } = t ?? {},
				s = await Ko(r, n, o);
			return new e(s, n);
		}
		async set(t, r) {
			return await $o(this._db, this._storeName, t, r);
		}
		async get(t) {
			return (await ko(this._db, this._storeName, t)) ?? null;
		}
		async remove(t) {
			return await Vo(this._db, this._storeName, t);
		}
	};
	var V = 'identity',
		M = 'delegation',
		Ln = 'iv',
		Nn = 1,
		Xt = class {
			constructor(t = 'ic-', r) {
				((this.prefix = t), (this._localStorage = r));
			}
			get(t) {
				return Promise.resolve(this._getLocalStorage().getItem(this.prefix + t));
			}
			set(t, r) {
				return (this._getLocalStorage().setItem(this.prefix + t, r), Promise.resolve());
			}
			remove(t) {
				return (this._getLocalStorage().removeItem(this.prefix + t), Promise.resolve());
			}
			_getLocalStorage() {
				if (this._localStorage) return this._localStorage;
				let t = globalThis.localStorage;
				if (!t) throw new Error('Could not find local storage.');
				return t;
			}
		},
		Q = class {
			#t;
			constructor(t) {
				this.#t = t ?? {};
			}
			initializedDb;
			get _db() {
				return new Promise((t, r) => {
					if (this.initializedDb) {
						t(this.initializedDb);
						return;
					}
					me.create(this.#t)
						.then((n) => {
							((this.initializedDb = n), t(n));
						})
						.catch(r);
				});
			}
			async get(t) {
				return await (await this._db).get(t);
			}
			async set(t, r) {
				await (await this._db).set(t, r);
			}
			async remove(t) {
				await (await this._db).remove(t);
			}
		};
	var Go = BigInt(1e9),
		Yo = BigInt(3600),
		Fo = Go * Yo,
		Zo = 'https://identity.internetcomputer.org',
		zo = '#authorize',
		Xo = BigInt(8) * Fo,
		lr = 'ECDSA',
		pr = 'Ed25519',
		Wo = 500,
		Un = 'UserInterrupt',
		Wt = class e {
			constructor(t, r, n, o, s, i, c, a) {
				((this._identity = t),
					(this._key = r),
					(this._chain = n),
					(this._storage = o),
					(this.idleManager = s),
					(this._createOptions = i),
					(this._idpWindow = c),
					(this._eventHandler = a),
					this._registerDefaultIdleCallback());
			}
			static async create(t = {}) {
				let r = t.storage ?? new Q(),
					n = t.keyType ?? lr,
					o = null;
				if (t.identity) o = t.identity;
				else {
					let a = await r.get(V);
					if (!a)
						try {
							let u = new Xt(),
								h = await u.get(M),
								d = await u.get(V);
							h &&
								d &&
								n === lr &&
								(console.log(
									'Discovered an identity stored in localstorage. Migrating to IndexedDB'
								),
								await r.set(M, h),
								await r.set(V, d),
								(a = h),
								await u.remove(M),
								await u.remove(V));
						} catch (u) {
							console.error(`error while attempting to recover localstorage: ${u}`);
						}
					if (a)
						try {
							typeof a == 'object'
								? n === pr && typeof a == 'string'
									? (o = Bt.fromJSON(a))
									: (o = await Dt.fromKeyPair(a))
								: typeof a == 'string' && (o = Bt.fromJSON(a));
						} catch {}
				}
				let s = new qt(),
					i = null;
				if (o)
					try {
						let a = await r.get(M);
						if (typeof a == 'object' && a !== null)
							throw new Error(
								'Delegation chain is incorrectly stored. A delegation chain should be stored as a string.'
							);
						t.identity
							? (s = t.identity)
							: a &&
								((i = St.fromJSON(a)),
								Zt(i)
									? 'toDer' in o
										? (s = Ft.fromDelegation(o, i))
										: (s = Yt.fromDelegation(o, i))
									: (await xr(r), (o = null)));
					} catch (a) {
						(console.error(a), await xr(r), (o = null));
					}
				let c;
				return (
					t.idleOptions?.disableIdle
						? (c = void 0)
						: (i || t.identity) && (c = zt.create(t.idleOptions)),
					o ||
						(n === pr
							? (o = Bt.generate())
							: (t.storage &&
									n === lr &&
									console.warn(
										`You are using a custom storage provider that may not support CryptoKey storage. If you are using a custom storage provider that does not support CryptoKey storage, you should use '${pr}' as the key type, as it can serialize to a string`
									),
								(o = await Dt.generate())),
						await Rn(r, o)),
					new e(s, o, i, r, c, t)
				);
			}
			_registerDefaultIdleCallback() {
				let t = this._createOptions?.idleOptions;
				!t?.onIdle &&
					!t?.disableDefaultIdleCallback &&
					this.idleManager?.registerCallback(() => {
						(this.logout(), location.reload());
					});
			}
			async _handleSuccess(t, r) {
				let n = t.delegations.map((c) => ({
						delegation: new Ct(c.delegation.pubkey, c.delegation.expiration, c.delegation.targets),
						signature: c.signature
					})),
					o = St.fromDelegations(n, t.userPublicKey),
					s = this._key;
				if (!s) return;
				((this._chain = o),
					'toDer' in s
						? (this._identity = Ft.fromDelegation(s, this._chain))
						: (this._identity = Yt.fromDelegation(s, this._chain)),
					this._idpWindow?.close());
				let i = this._createOptions?.idleOptions;
				(!this.idleManager &&
					!i?.disableIdle &&
					((this.idleManager = zt.create(i)), this._registerDefaultIdleCallback()),
					this._removeEventListener(),
					delete this._idpWindow,
					this._chain && (await this._storage.set(M, JSON.stringify(this._chain.toJSON()))),
					await Rn(this._storage, this._key),
					r?.(t));
			}
			getIdentity() {
				return this._identity;
			}
			async isAuthenticated() {
				return (
					!this.getIdentity().getPrincipal().isAnonymous() &&
					this._chain !== null &&
					Zt(this._chain)
				);
			}
			async login(t) {
				let r = Jo(this._createOptions?.loginOptions, t),
					n = r?.maxTimeToLive ?? Xo,
					o = new URL(r?.identityProvider?.toString() || Zo);
				((o.hash = zo),
					this._idpWindow?.close(),
					this._removeEventListener(),
					(this._eventHandler = this._getEventHandler(o, { maxTimeToLive: n, ...r })),
					window.addEventListener('message', this._eventHandler),
					(this._idpWindow =
						window.open(o.toString(), 'idpWindow', r?.windowOpenerFeatures) ?? void 0));
				let s = () => {
					this._idpWindow &&
						(this._idpWindow.closed ? this._handleFailure(Un, r?.onError) : setTimeout(s, Wo));
				};
				s();
			}
			_getEventHandler(t, r) {
				return async (n) => {
					if (n.origin !== t.origin) return;
					let o = n.data;
					switch (o.kind) {
						case 'authorize-ready': {
							let s = {
								kind: 'authorize-client',
								sessionPublicKey: new Uint8Array(this._key?.getPublicKey().toDer()),
								maxTimeToLive: r?.maxTimeToLive,
								allowPinAuthentication: r?.allowPinAuthentication,
								derivationOrigin: r?.derivationOrigin?.toString(),
								...r?.customValues
							};
							this._idpWindow?.postMessage(s, t.origin);
							break;
						}
						case 'authorize-client-success':
							try {
								await this._handleSuccess(o, r?.onSuccess);
							} catch (s) {
								this._handleFailure(s.message, r?.onError);
							}
							break;
						case 'authorize-client-failure':
							this._handleFailure(o.text, r?.onError);
							break;
					}
				};
			}
			_handleFailure(t, r) {
				(this._idpWindow?.close(), r?.(t), this._removeEventListener(), delete this._idpWindow);
			}
			_removeEventListener() {
				(this._eventHandler && window.removeEventListener('message', this._eventHandler),
					(this._eventHandler = void 0));
			}
			async logout(t = {}) {
				if (
					(await xr(this._storage), (this._identity = new qt()), (this._chain = null), t.returnTo)
				)
					try {
						window.history.pushState({}, '', t.returnTo);
					} catch {
						window.location.href = t.returnTo;
					}
			}
		};
	async function xr(e) {
		(await e.remove(V), await e.remove(M), await e.remove(Ln));
	}
	function Jo(e, t) {
		if (!e && !t) return;
		let r =
			e?.customValues || t?.customValues ? { ...e?.customValues, ...t?.customValues } : void 0;
		return { ...e, ...t, customValues: r };
	}
	function Qo(e) {
		if (e instanceof Dt) return e.getKeyPair();
		if (e instanceof Bt) return JSON.stringify(e.toJSON());
		throw new Error('Unsupported key type');
	}
	async function Rn(e, t) {
		let r = Qo(t);
		await e.set(V, r);
	}
	var xa = BigInt(144e11);
	var Pn = 1e3;
	var Mn = (e) => e == null;
	var we = class e {
		static #t;
		#e;
		constructor() {}
		static getInstance() {
			return (Mn(this.#t) && (this.#t = new e()), this.#t);
		}
		createAuthClient = async () => (
			(this.#e = await Wt.create({
				idleOptions: { disableIdle: !0, disableDefaultIdleCallback: !0 }
			})),
			this.#e
		);
		safeCreateAuthClient = async () => {
			let t = new Q();
			return (await Promise.all([t.remove(V), t.remove(M)]), await this.createAuthClient());
		};
		getAuthClient = () => this.#e;
		logout = async () => {
			(await this.#e?.logout(), (this.#e = null));
		};
		setAuthClientStorage = async ({ delegationChain: t, sessionKey: r }) => {
			let n = new Q();
			await Promise.all([n.set(V, r.getKeyPair()), n.set(M, JSON.stringify(t.toJSON()))]);
		};
	};
	var jn = ({ data: e }) => {
			let { msg: t } = e;
			switch (t) {
				case 'junoStartAuthTimer':
					ts();
					return;
				case 'junoStopAuthTimer':
					qn();
			}
		},
		Ee,
		ts = () => (Ee = setInterval(async () => await es(), Pn)),
		qn = () => {
			Ee && (clearInterval(Ee), (Ee = void 0));
		},
		es = async () => {
			let [e, t] = await Promise.all([rs(), ns()]);
			if (e && t.valid && t.delegation !== null) {
				ss(t.delegation);
				return;
			}
			os();
		},
		rs = async () => (await we.getInstance().createAuthClient()).isAuthenticated(),
		ns = async () => {
			let t = await new Q().get(M),
				r = t !== null ? St.fromJSON(t) : null;
			return { valid: r !== null && Zt(r), delegation: r };
		},
		os = () => {
			(qn(), postMessage({ msg: 'junoSignOutAuthTimer' }));
		},
		ss = (e) => {
			let t = e.delegations[0]?.delegation.expiration;
			if (t === void 0) return;
			let r = new Date(Number(t / BigInt(1e6))).getTime() - Date.now();
			postMessage({ msg: 'junoDelegationRemainingTime', data: { authRemainingTime: r } });
		};
	onmessage = (e) => {
		jn(e);
	};
})();
/*! Bundled license information:

@noble/hashes/esm/utils.js:
  (*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) *)

@noble/curves/esm/utils.js:
@noble/curves/esm/abstract/modular.js:
@noble/curves/esm/abstract/curve.js:
@noble/curves/esm/abstract/edwards.js:
@noble/curves/esm/ed25519.js:
  (*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) *)
*/
