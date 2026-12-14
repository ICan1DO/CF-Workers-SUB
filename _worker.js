
// 部署完成后在网址后面加上这个，获取自建节点和机场聚合节点，/?token=auto或/auto或

let mytoken = 'auto';
let guestToken = ''; //可以随便取，或者uuid生成，https://1024tools.com/uuid
let BotToken = ''; //可以为空，或者@BotFather中输入/start，/newbot，并关注机器人
let ChatID = ''; //可以为空，或者@userinfobot中获取，/start
let TG = 0; //小白勿动， 开发者专用，1 为推送所有的访问信息，0 为不推送订阅转换后端的访问信息与异常访问
let FileName = 'CF-Workers-SUB';
let SUBUpdateTime = 6; //自定义订阅更新时间，单位小时
let total = 99;//TB
let timestamp = 4102329600000;//2099-12-31

//节点链接 + 订阅链接
const MainData = `
https://cfxr.eu.org/getSub
`;

let subConverter = "SUBAPI.cmliussss.net"; //在线订阅转换后端，目前使用CM的订阅转换功能。支持自建psub 可自行搭建https://github.com/bulianglin/psub
let subConfig = "https://raw.githubusercontent.com/cmliu/ACL4SSR/main/Clash/config/ACL4SSR_Online_MultiCountry.ini"; //订阅配置文件
let subProtocol = 'https';

export default {
	async fetch(request, env) {
		const userAgentHeader = request.headers.get('User-Agent');
		const userAgent = userAgentHeader ? userAgentHeader.toLowerCase() : "null";
		const url = new URL(request.url);
		const token = url.searchParams.get('token');
		mytoken = env.TOKEN || mytoken;
		BotToken = env.TGTOKEN || BotToken;
		ChatID = env.TGID || ChatID;
		TG = env.TG || TG;
		subConverter = env.SUBAPI || subConverter;
		if (subConverter.includes("http://")) {
			subConverter = subConverter.split("//")[1];
			subProtocol = 'http';
		} else {
			subConverter = subConverter.split("//")[1] || subConverter;
		}
		subConfig = env.SUBCONFIG || subConfig;
		FileName = env.SUBNAME || FileName;

		const currentDate = new Date();
		currentDate.setHours(0, 0, 0, 0);
		const timeTemp = Math.ceil(currentDate.getTime() / 1000);
		const fakeToken = await MD5MD5(`${mytoken}${timeTemp}`);
		guestToken = env.GUESTTOKEN || env.GUEST || guestToken;
		if (!guestToken) guestToken = await MD5MD5(mytoken);
		const 访客订阅 = guestToken;
		//console.log(`${fakeUserID}\n${fakeHostName}`); // 打印fakeID

		let UD = Math.floor(((timestamp - Date.now()) / timestamp * total * 1099511627776) / 2);
		total = total * 1099511627776;
		let expire = Math.floor(timestamp / 1000);
		SUBUpdateTime = env.SUBUPTIME || SUBUpdateTime;

		if (!([mytoken, fakeToken, 访客订阅].includes(token) || url.pathname == ("/" + mytoken) || url.pathname.includes("/" + mytoken + "?"))) {
			if (TG == 1 && url.pathname !== "/" && url.pathname !== "/favicon.ico") await sendMessage(`#异常访问 ${FileName}`, request.headers.get('CF-Connecting-IP'), `UA: ${userAgent}</tg-spoiler>\n域名: ${url.hostname}\n<tg-spoiler>入口: ${url.pathname + url.search}</tg-spoiler>`);
			if (env.URL302) return Response.redirect(env.URL302, 302);
			else if (env.URL) return await proxyURL(env.URL, url);
			else return new Response(await nginx(), {
				status: 200,
				headers: {
					'Content-Type': 'text/html; charset=UTF-8',
				},
			});
		} else {
			let configuredLinks = MainData;
			let urls = [];
			if (env.KV) {
				await 迁移地址列表(env, 'LINK.txt');
				if (userAgent.includes('mozilla') && !url.search) {
					await sendMessage(`#编辑订阅 ${FileName}`, request.headers.get('CF-Connecting-IP'), `UA: ${userAgentHeader}</tg-spoiler>\n域名: ${url.hostname}\n<tg-spoiler>入口: ${url.pathname + url.search}</tg-spoiler>`);
					return await KV(request, env, 'LINK.txt', 访客订阅);
				} else {
					configuredLinks = await env.KV.get('LINK.txt') || MainData;
				}
			} else {
				configuredLinks = env.LINK || MainData;
				if (env.LINKSUB) urls = await ADD(env.LINKSUB);
			}
			let 重新汇总所有链接 = await ADD(configuredLinks + '\n' + urls.join('\n'));
			let 自建节点 = "";
			let 订阅链接 = "";
			for (let x of 重新汇总所有链接) {
				if (x.toLowerCase().startsWith('http')) {
					订阅链接 += x + '\n';
				} else {
					自建节点 += x + '\n';
				}
			}
			urls = await ADD(订阅链接);
			await sendMessage(`#获取订阅 ${FileName}`, request.headers.get('CF-Connecting-IP'), `UA: ${userAgentHeader}</tg-spoiler>\n域名: ${url.hostname}\n<tg-spoiler>入口: ${url.pathname + url.search}</tg-spoiler>`);
			const isSubConverterRequest = request.headers.get('subconverter-request') || request.headers.get('subconverter-version') || userAgent.includes('subconverter');
			const isInternalRequest = isSubConverterRequest || token === fakeToken;
			let 订阅格式 = 'base64';
			if (!(userAgent.includes('null') || isSubConverterRequest || userAgent.includes('nekobox') || userAgent.includes(('CF-Workers-SUB').toLowerCase()))) {
				if (userAgent.includes('sing-box') || userAgent.includes('singbox') || url.searchParams.has('sb') || url.searchParams.has('singbox')) {
					订阅格式 = 'singbox';
				} else if (userAgent.includes('surge') || url.searchParams.has('surge')) {
					订阅格式 = 'surge';
				} else if (userAgent.includes('quantumult') || url.searchParams.has('quanx')) {
					订阅格式 = 'quanx';
				} else if (userAgent.includes('loon')) {
					订阅格式 = 'loon';
				} else if (userAgent.includes('clash') || userAgent.includes('meta') || userAgent.includes('mihomo') || url.searchParams.has('clash')) {
					订阅格式 = 'clash';
				}
			}
			if (!isInternalRequest) {
				if (url.searchParams.has('honk') || (订阅格式 === 'base64' && /^honk(?:\/|$)/.test(userAgent))) {
					订阅格式 = 'honk';
				} else if (url.searchParams.has('loon')) {
					订阅格式 = 'loon';
				}
			}

			let subConverterUrl;
			let 订阅转换URL = `${url.origin}/${await MD5MD5(fakeToken)}?token=${fakeToken}`;
			//console.log(订阅转换URL);
			let req_data = 自建节点;

			let 追加UA = 'v2rayn';
			if (url.searchParams.has('b64') || url.searchParams.has('base64')) 订阅格式 = 'base64';
			else if (url.searchParams.has('clash')) 追加UA = 'clash';
			else if (url.searchParams.has('singbox')) 追加UA = 'singbox';
			else if (url.searchParams.has('surge')) 追加UA = 'surge';
			else if (url.searchParams.has('quanx')) 追加UA = 'Quantumult%20X';

			const 订阅链接数组 = [...new Set(urls)].filter(item => item?.trim?.()); // 去重
			if (订阅链接数组.length > 0) {
				const 请求订阅响应内容 = await getSUB(订阅链接数组, request, 追加UA, userAgentHeader, ['loon', 'honk'].includes(订阅格式));
				req_data += 请求订阅响应内容[0].join('\n');
				if (请求订阅响应内容[1]) 订阅转换URL += "|" + 请求订阅响应内容[1];
				if (['base64', 'honk'].includes(订阅格式) && !isInternalRequest && 请求订阅响应内容[1].includes('://')) {
					subConverterUrl = `${subProtocol}://${subConverter}/sub?target=mixed&url=${encodeURIComponent(请求订阅响应内容[1])}&insert=false&config=${encodeURIComponent(subConfig)}&emoji=true&list=false&tfo=false&scv=true&fdn=false&sort=false&new_name=true`;
					try {
						const subConverterResponse = await fetch(subConverterUrl, { headers: { 'User-Agent': 'v2rayN/CF-Workers-SUB  (https://github.com/cmliu/CF-Workers-SUB)' } });
						if (subConverterResponse.ok) {
							const subConverterContent = await subConverterResponse.text();
							req_data += '\n' + base64Decode(subConverterContent);
						}
					} catch (error) {
						console.log('订阅转换请回base64失败，检查订阅转换后端是否正常运行');
					}
				}
			}

			if (env.WARP) 订阅转换URL += "|" + (await ADD(env.WARP)).join("|");
			//修复中文错误
			const utf8Encoder = new TextEncoder();
			const encodedData = utf8Encoder.encode(req_data);
			//const text = String.fromCharCode.apply(null, encodedData);
			const utf8Decoder = new TextDecoder();
			const text = utf8Decoder.decode(encodedData);

			//去重
			const uniqueLines = new Set(text.split('\n'));
			const result = [...uniqueLines].join('\n');
			if (订阅格式 === 'honk') {
				const links = result.split(/\r?\n/).map(line => line.trim())
					.filter(line => /^[a-z][a-z0-9+.-]*:\/\//i.test(line));
				const nodes = [...new Set(links.map(normalizeHonkLink))];
				return new Response(nodes.join('\n'), {
					status: nodes.length ? 200 : 502,
					headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Profile-Update-Interval': String(SUBUpdateTime), 'Cache-Control': 'private, no-store' },
				});
			}
			//console.log(result);

			let base64Data;
			try {
				base64Data = btoa(result);
			} catch (e) {
				function encodeBase64(data) {
					const binary = new TextEncoder().encode(data);
					let base64 = '';
					const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

					for (let i = 0; i < binary.length; i += 3) {
						const byte1 = binary[i];
						const byte2 = binary[i + 1] || 0;
						const byte3 = binary[i + 2] || 0;

						base64 += chars[byte1 >> 2];
						base64 += chars[((byte1 & 3) << 4) | (byte2 >> 4)];
						base64 += chars[((byte2 & 15) << 2) | (byte3 >> 6)];
						base64 += chars[byte3 & 63];
					}

					const padding = 3 - (binary.length % 3 || 3);
					return base64.slice(0, base64.length - padding) + '=='.slice(0, padding);
				}

				base64Data = encodeBase64(result)
			}

			// 构建响应头对象
			const responseHeaders = {
				"content-type": "text/plain; charset=utf-8",
				"Profile-Update-Interval": `${SUBUpdateTime}`,
				"Profile-web-page-url": request.url.includes('?') ? request.url.split('?')[0] : request.url,
				//"Subscription-Userinfo": `upload=${UD}; download=${UD}; total=${total}; expire=${expire}`,
			};

			if (订阅格式 == 'base64' || token == fakeToken) {
				return new Response(base64Data, { headers: responseHeaders });
			} else if (订阅格式 == 'clash') {
				subConverterUrl = `${subProtocol}://${subConverter}/sub?target=clash&url=${encodeURIComponent(订阅转换URL)}&insert=false&config=${encodeURIComponent(subConfig)}&emoji=true&list=false&tfo=false&scv=true&fdn=false&sort=false&new_name=true`;
			} else if (订阅格式 == 'singbox') {
				subConverterUrl = `${subProtocol}://${subConverter}/sub?target=singbox&url=${encodeURIComponent(订阅转换URL)}&insert=false&config=${encodeURIComponent(subConfig)}&emoji=true&list=false&tfo=false&scv=true&fdn=false&sort=false&new_name=true`;
			} else if (订阅格式 == 'surge') {
				subConverterUrl = `${subProtocol}://${subConverter}/sub?target=surge&ver=4&url=${encodeURIComponent(订阅转换URL)}&insert=false&config=${encodeURIComponent(subConfig)}&emoji=true&list=false&tfo=false&scv=true&fdn=false&sort=false&new_name=true`;
			} else if (订阅格式 == 'quanx') {
				subConverterUrl = `${subProtocol}://${subConverter}/sub?target=quanx&url=${encodeURIComponent(订阅转换URL)}&insert=false&config=${encodeURIComponent(subConfig)}&emoji=true&list=false&tfo=false&scv=true&fdn=false&sort=false&udp=true`;
			} else if (订阅格式 == 'loon') {
				subConverterUrl = `${subProtocol}://${subConverter}/sub?target=loon&url=${encodeURIComponent(订阅转换URL)}&insert=false&config=${encodeURIComponent(subConfig)}&emoji=true&list=false&tfo=false&scv=true&fdn=false&sort=false`;
			}
			//console.log(订阅转换URL);
			try {
				const subConverterResponse = await fetch(subConverterUrl, { headers: { 'User-Agent': userAgentHeader } });//订阅转换
				if (!subConverterResponse.ok) throw new Error('Subscription conversion failed');
				let subConverterContent = await subConverterResponse.text();
				if (订阅格式 == 'clash') subConverterContent = await clashFix(subConverterContent);
				if (订阅格式 === 'loon') subConverterContent = mergeLoonNodes(result, subConverterContent, base64Data);
				// 只有非浏览器订阅才会返回SUBNAME
				if (!userAgent.includes('mozilla')) responseHeaders["Content-Disposition"] = `attachment; filename*=utf-8''${encodeURIComponent(FileName)}`;
				return new Response(subConverterContent, { headers: responseHeaders });
			} catch (error) {
				const fallback = 订阅格式 === 'loon' ? mergeLoonNodes(result, '', base64Data) : base64Data;
				return new Response(fallback, { headers: responseHeaders });
			}
		}
	}
};

async function ADD(envadd) {
	// Protect inline XHTTP JSON before the list parser splits on quotes and pipes.
	envadd = envadd.replace(/([?&]extra=)(\{[^\r\n]*?\})(?=[&#\r\n|]|$)/gi, (_, prefix, json) =>
		prefix + encodeURIComponent(json).replace(/'/g, '%27'));
	var addtext = envadd.replace(/[	"'|\r\n]+/g, '\n').replace(/\n+/g, '\n');	// 替换为换行
	//console.log(addtext);
	if (addtext.charAt(0) == '\n') addtext = addtext.slice(1);
	if (addtext.charAt(addtext.length - 1) == '\n') addtext = addtext.slice(0, addtext.length - 1);
	const add = addtext.split('\n');
	//console.log(add);
	return add;
}

async function nginx() {
	const text = `
	<!DOCTYPE html>
	<html>
	<head>
	<title>Welcome to nginx!</title>
	<style>
		body {
			width: 35em;
			margin: 0 auto;
			font-family: Tahoma, Verdana, Arial, sans-serif;
		}
	</style>
	</head>
	<body>
	<h1>Welcome to nginx!</h1>
	<p>If you see this page, the nginx web server is successfully installed and
	working. Further configuration is required.</p>
	
	<p>For online documentation and support please refer to
	<a href="http://nginx.org/">nginx.org</a>.<br/>
	Commercial support is available at
	<a href="http://nginx.com/">nginx.com</a>.</p>
	
	<p><em>Thank you for using nginx.</em></p>
	</body>
	</html>
	`
	return text;
}

async function sendMessage(type, ip, add_data = "") {
	if (BotToken !== '' && ChatID !== '') {
		let msg = "";
		const response = await fetch(`http://ip-api.com/json/${ip}?lang=zh-CN`);
		if (response.status == 200) {
			const ipInfo = await response.json();
			msg = `${type}\nIP: ${ip}\n国家: ${ipInfo.country}\n<tg-spoiler>城市: ${ipInfo.city}\n组织: ${ipInfo.org}\nASN: ${ipInfo.as}\n${add_data}`;
		} else {
			msg = `${type}\nIP: ${ip}\n<tg-spoiler>${add_data}`;
		}

		let url = "https://api.telegram.org/bot" + BotToken + "/sendMessage?chat_id=" + ChatID + "&parse_mode=HTML&text=" + encodeURIComponent(msg);
		return fetch(url, {
			method: 'get',
			headers: {
				'Accept': 'text/html,application/xhtml+xml,application/xml;',
				'Accept-Encoding': 'gzip, deflate, br',
				'User-Agent': 'Mozilla/5.0 Chrome/90.0.4430.72'
			}
		});
	}
}

function base64Decode(str) {
	const normalized = str.replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/');
	const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
	const bytes = new Uint8Array(atob(padded).split('').map(c => c.charCodeAt(0)));
	const decoder = new TextDecoder('utf-8');
	return decoder.decode(bytes);
}

function loonNodeKey(line) {
	const match = line.match(/^[^=]+=\s*(vless|vmess|trojan)\s*,(.*)$/i);
	if (!match) return null;
	const protocol = match[1].toLowerCase();
	// 引号内的逗号属于路径、密码或请求头。
	const fields = match[2].match(/(?:"(?:\\.|[^"\\])*"|[^,"])+/g)?.map(field => field.trim());
	if (!fields) return null;
	const credentialIndex = protocol === 'vmess' ? 3 : 2;
	const options = new Map();
	for (const field of fields.slice(credentialIndex + 1)) {
		const index = field.indexOf('=');
		if (index < 0) continue;
		options.set(field.slice(0, index).trim().toLowerCase(), field.slice(index + 1).trim().replace(/^"(.*)"$/, '$1'));
	}
	const transport = options.get('transport')?.toLowerCase();
	if (!['xhttp', 'ws'].includes(transport)) return null;
	return JSON.stringify([protocol, transport, fields[0], fields[1], fields[credentialIndex].replace(/^"(.*)"$/, '$1'),
		options.get('path') || '/', options.get('host'), options.get('sni'), options.get('xhttp-mode') || 'auto']);
}

const loonRegions = {
	HK: '香港', TW: '台湾', JP: '日本', KR: '韩国', SG: '新加坡', US: '美国', DE: '德国',
	CA: '加拿大', GB: '英国', FR: '法国', NL: '荷兰', IN: '印度', AU: '澳大利亚', RU: '俄罗斯',
};

function loonRegion(label) {
	const text = label.replace(/\p{Cf}/gu, '').replace(/臺灣/g, '台湾').replace(/韓國/g, '韩国');
	for (const [code, region] of Object.entries(loonRegions)) {
		if (text.includes(region)) return code;
	}
	const flag = text.match(/\p{Regional_Indicator}{2}/u)?.[0];
	if (flag) return Array.from(flag, c => String.fromCharCode(c.codePointAt(0) - 0x1f1e6 + 65)).join('');
	return text.match(/(?:^|[^a-z])([a-z]{2})(?=[^a-z]|$)/i)?.[1].toUpperCase();
}

function linkLoonGroups(lines, labels) {
	const regions = new Map(labels.map(name => [name, loonRegion(name)]));
	const start = lines.findIndex(line => /^\s*\[Proxy Group\]/i.test(line));
	if (start < 0) {
		lines.push('[Proxy Group]', '自动选择 = url-test,' + labels.join(',') + ',url=http://www.gstatic.com/generate_204,interval=600,tolerance=50',
			'手动选择 = select,自动选择,' + labels.join(','));
		return;
	}
	for (let i = start + 1; i < lines.length && !/^\s*\[/.test(lines[i]); i++) {
		const match = lines[i].match(/^(\s*([^#;=]+?)\s*=\s*(select|url-test|fallback)\s*)(?:,(.*))?$/i);
		if (!match) continue;
		const title = match[2].trim();
		const region = loonRegion(title);
		const general = /(?:手动选择|节点选择|自动选择(?:FB)?|自动测速|故障转移)$/.test(title);
		const candidates = general ? labels : labels.filter(name => region && regions.get(name) === region);
		if (!candidates.length) continue;
		const fields = (match[4] || '').split(',').map(field => field.trim()).filter(Boolean);
		const option = fields.findIndex(field => /^[\w-]+\s*=/.test(field));
		const options = option < 0 ? [] : fields.splice(option);
		if (fields.length === 1 && /^DIRECT$/i.test(fields[0])) fields.pop();
		const members = new Set(fields);
		for (const name of candidates) members.add(name);
		lines[i] = [match[1], ...members, ...options].join(',');
	}
}

function mergeLoonNodes(content, converted, base64Data) {
	const lines = converted.split(/\r?\n/);
	const section = /^\s*\[[^\]]+\]/;
	const proxy = lines.findIndex(line => /^\s*\[proxy\]/i.test(line));
	const hasSections = lines.some(line => section.test(line));
	const local = !hasSections && !lines.some(line => /^[^#;=]+\s*=\s*[\w-]+\s*,|^[\w+.-]+:\/\//.test(line));
	const existing = new Set();
	const names = new Set();
	const labels = [];
	for (const line of lines) {
		if (/^[^#;=]+=\s*(select|url-test|fallback|load-balance)\s*,/i.test(line)) names.add(line.split('=')[0].trim());
	}
	let insert = proxy + 1;
	if (!hasSections || proxy >= 0) {
		while (insert < lines.length && !section.test(lines[insert])) {
			const line = lines[insert++];
			const key = loonNodeKey(line);
			if (key) {
				existing.add(key);
				labels.push(line.split('=')[0].trim());
			}
			names.add(line.split('=', 1)[0].trim());
		}
	}
	const additions = [];
	const otherLinks = [];
	for (const link of new Set(content.split(/\r?\n/).map(line => line.trim()))) {
		if (!/^[\w+.-]+:\/\//.test(link)) continue;
		let node;
		try {
			if (/^(vless|vmess|trojan):\/\//i.test(link)) node = toLoonStreamNode(link);
		} catch {
			// 单条链接解析失败时保留其余节点。
		}
		if (!node) {
			otherLinks.push(link);
			continue;
		}
		const key = loonNodeKey(node);
		if (existing.has(key)) continue;
		existing.add(key);
		const label = node.split('=', 1)[0];
		let name = label;
		let suffix = 2;
		while (names.has(name)) name = label + ' ' + suffix++;
		names.add(name);
		labels.push(name);
		additions.push(name + node.slice(label.length));
	}
	if (local) {
		if (!additions.length) return base64Data;
		const fallback = ['[Proxy]', ...additions, ...otherLinks];
		if (!otherLinks.length) linkLoonGroups(fallback, labels);
		return fallback.join('\n');
	}
	if (!labels.length) return converted;
	if (hasSections && proxy < 0) lines.push('[Proxy]', ...additions);
	else lines.splice(insert, 0, ...additions);
	if (hasSections) linkLoonGroups(lines, labels);
	return lines.join(converted.includes('\r\n') ? '\r\n' : '\n');
}

function honkRange(value, lower, upper) {
	if (value && typeof value === 'object') {
		if (!Number.isInteger(value.min) || !Number.isInteger(value.max)) return;
		value = value.min + '-' + value.max;
	}
	const match = /^(\d+)(?:-(\d+))?$/.exec(String(value).trim());
	if (!match) return;
	const min = Number(match[1]);
	const max = Number(match[2] ?? match[1]);
	if (min >= lower && min <= max && max <= upper) return min === max ? min : min + '-' + max;
}

function honkDownload(download) {
	if (!download || !['string', 'number'].includes(typeof download.port)) return;
	const port = Number(download.port);
	if (!Number.isInteger(port) || port < 1 || port > 65535 || typeof download.address !== 'string' ||
		!/^[-\w.]+$/.test(download.address.trim()) || download.security !== 'tls' ||
		!['xhttp', 'splithttp'].includes(download.network)) return;
	const result = { address: download.address.trim(), port, network: 'xhttp', security: 'tls' };
	if (download.alpn != null) result.alpn = ['h2'];
	const tls = download.tlsSettings;
	if (tls) {
		result.tlsSettings = {};
		if (typeof tls.serverName === 'string') result.tlsSettings.serverName = tls.serverName;
		if (tls.alpn != null) result.tlsSettings.alpn = ['h2'];
	}
	const settings = download.xhttpSettings;
	if (settings) {
		result.xhttpSettings = {};
		for (const key of ['host', 'path']) {
			if (typeof settings[key] === 'string') result.xhttpSettings[key] = settings[key];
		}
	}
	return result;
}

function parseXhttpExtra(value) {
	try {
		for (let depth = 0; depth < 3 && typeof value === 'string'; depth++) {
			const text = value.trim();
			if (!text) return;
			value = text.startsWith('%') ? decodeURIComponent(text) : JSON.parse(text);
		}
	} catch {
		return;
	}
	if (!value || typeof value !== 'object' || Array.isArray(value)) return;
	return value;
}

// Honk 自行填充 Referer。自定义 queryInHeader 只能用固定请求头表达。
function honkPaddingHeader(value, extra, endpoint) {
	if (value.xPaddingObfsMode !== true || (value.xPaddingPlacement || 'queryInHeader') !== 'queryInHeader') return;
	const name = String(value.xPaddingHeader || 'X-Padding').toLowerCase();
	const key = value.xPaddingKey || 'x_padding';
	if (!/^[a-z0-9_-]+$/.test(name) || !/^[a-zA-Z0-9_.~-]+$/.test(key)) return;
	if (/^(host|content-type|content-length|referer|connection|transfer-encoding|keep-alive|proxy-connection|upgrade|te|trailer|authorization|cookie|user-agent)$/.test(name)) return;
	const host = endpoint.host || extra.host || endpoint.sni || endpoint.server;
	if (!host || !/^[a-zA-Z0-9.:[\]_-]+$/.test(host)) return;
	const path = (endpoint.path || extra.path || '/').split('?')[0];
	const prefix = '/' + path.replace(/^\/+|\/+$/g, '');
	const base = encodeURI(prefix === '/' ? '/' : prefix + '/');
	const [min, max = min] = String(extra.xPaddingBytes ?? '100-1000').split('-').map(Number);
	const length = Math.min(max, Math.max(min, 256));
	// X 和 Z 的 HPACK Huffman 编码均为 8 位。保持内容稳定以免刷新时节点 ID 改变。
	const pattern = value.xPaddingMethod === 'tokenish' ? 'XZZXZXXZ' : 'X';
	const padding = pattern.repeat(Math.ceil(length / pattern.length)).slice(0, length);
	return [name, 'https://' + host + base + '?' + key + '=' + padding];
}

function normalizeHonkExtra(raw, mode, security, endpoint) {
	const value = parseXhttpExtra(raw);
	if (!value) return;
	const extra = {};
	for (const key of ['host', 'path']) {
		if (typeof value[key] === 'string') extra[key] = value[key];
	}
	if (['auto', 'packet-up', 'stream-up', 'stream-one'].includes(value.mode)) extra.mode = value.mode;
	const headers = new Map();
	const sourceHeaders = value.headers && typeof value.headers === 'object' && !Array.isArray(value.headers) ? value.headers : {};
	for (const [name, content] of Object.entries(sourceHeaders)) {
		if (typeof content !== 'string' || /[\x00-\x1f\x7f]/.test(content)) continue;
		const key = name.toLowerCase();
		if (key === 'host') extra.host ??= content;
		if (/^(host|content-type|content-length|referer|connection|transfer-encoding|keep-alive|proxy-connection|upgrade|te|trailer)$/.test(key)) continue;
		if (/^[a-z0-9!#$%&'*+.^_|~-]+$/.test(key)) headers.set(key, content);
	}
	for (const [key, min, max] of [['xPaddingBytes', 1, 8192], ['scMaxEachPostBytes', 1, 16777216], ['scMinPostsIntervalMs', 0, 60000]]) {
		const range = honkRange(value[key], min, max);
		if (range !== undefined) extra[key] = range;
	}
	if (security === 'tls') {
		const padding = honkPaddingHeader(value, extra, endpoint);
		if (padding && !headers.has(padding[0])) headers.set(...padding);
	}
	if (headers.size) extra.headers = Object.fromEntries(headers);
	if ([true, false, 'true', 'false'].includes(value.noGRPCHeader)) extra.noGRPCHeader = String(value.noGRPCHeader) === 'true';
	if ((mode ?? extra.mode) !== 'stream-one' && security !== 'reality') {
		const download = honkDownload(value.downloadSettings);
		if (download) extra.downloadSettings = download;
	}
	return Object.keys(extra).length ? extra : undefined;
}

function normalizeHonkLink(link) {
	if (!/^(vless|trojan|vmess):\/\//i.test(link)) return link;
	const xhttp = /^(xhttp|splithttp)$/i;
	if (/^vmess:\/\//i.test(link) && !link.split(/[?#]/, 1)[0].includes('@')) {
		const payload = link.slice(8).split(/[?#]/, 1)[0];
		let config;
		try {
			config = JSON.parse(base64Decode(payload));
		} catch {
			return link;
		}
		if (!xhttp.test(config?.net)) return link;
		config.net = 'xhttp';
		if (config.alpn != null) config.alpn = 'h2';
		config.extra = normalizeHonkExtra(config.extra, config.mode ?? config.type, config.tls, { ...config, server: config.add });
		const bytes = new TextEncoder().encode(JSON.stringify(config));
		const encoded = btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''));
		return 'vmess://' + encoded + link.slice(8 + payload.length);
	}

	let url;
	try {
		url = new URL(link);
	} catch {
		return link;
	}
	// 静态 ECH 的字面加号属于 Base64，URLSearchParams 会将其当作空格。
	url.search = url.search.replace(/([?&](?:ech|echconfig|ech_config)=)([^&]*)/g,
		(_, prefix, value) => prefix + value.replace(/\+/g, '%2B'));
	const params = url.searchParams;
	// Honk accepts DNS discovery or a static ECHConfigList, not a resolver URL.
	if (/^(?:[^\s+]+[+ ])?https?:\/\//i.test(params.get('ech') || '')) params.set('ech', '1');
	const transports = ['type', 'network', 'net'].flatMap(key => params.getAll(key)).filter(Boolean);
	if (!transports.length || !transports.every(value => xhttp.test(value))) return url.href;
	params.set('type', 'xhttp');
	params.delete('net');
	params.delete('network');
	if (params.has('alpn')) params.set('alpn', 'h2');
	// Honk rejects exporter metadata even when the value is empty.
	for (const key of ['remarks', 'ps', 'name', 'group', 'tag', 'tfo', 'delay']) {
		params.delete(key);
	}
	const extras = params.getAll('extra');
	params.delete('extra');
	for (const raw of extras) {
		const extra = normalizeHonkExtra(raw, params.get('mode'), params.get('security'), {
			host: params.get('host'), path: params.get('path'), sni: params.get('sni'), server: url.hostname,
		});
		if (extra) params.append('extra', JSON.stringify(extra));
	}
	for (const key of ['service_name', 'obfs', 'seed', 'quicKey', 'authority']) {
		if (params.getAll(key).every(value => value === '')) params.delete(key);
	}
	return url.href;
}

function toLoonStreamNode(link) {
	let protocol;
	let server;
	let port;
	let credential;
	let name;
	let parameters;
	let extras = {};
	let vmessConfig;

	if (link.toLowerCase().startsWith('vmess://')) {
		const payload = link.slice('vmess://'.length).split(/[?#]/, 1)[0];
		vmessConfig = JSON.parse(base64Decode(payload));
		protocol = 'vmess';
		server = vmessConfig.add;
		port = Number(vmessConfig.port);
		credential = vmessConfig.id;
		name = vmessConfig.ps;
		parameters = new URLSearchParams(
			Object.entries(vmessConfig).map(([key, value]) => [key, String(value)]),
		);
	} else {
		const url = new URL(link);
		protocol = url.protocol.slice(0, -1).toLowerCase();
		server = url.hostname;
		port = Number(url.port || 443);
		credential = decodeURIComponent(
			protocol === 'trojan' ? url.password || url.username : url.username,
		);
		try {
			name = decodeURIComponent(url.hash.slice(1));
		} catch {
			name = url.hash.slice(1);
		}
		parameters = url.searchParams;
	}

	const transport = (
		protocol === 'vmess' ? parameters.get('net') : parameters.get('type')
	) || parameters.get('network') || parameters.get('net') || 'tcp';
	if (!['vless', 'vmess', 'trojan'].includes(protocol)) return null;
	const ws = transport.toLowerCase() === 'ws';
	if (!ws && !['xhttp', 'splithttp'].includes(transport.toLowerCase())) return null;
	if (!server || !Number.isInteger(port) || port < 1 || port > 65535 || !credential) return null;

	if (ws && protocol === 'vless' && parameters.get('encryption') && parameters.get('encryption') !== 'none') return null;
	if (!ws) extras = parseXhttpExtra(vmessConfig?.extra ?? parameters.get('extra')) || {};

	const headers = extras.headers && typeof extras.headers === 'object'
		? extras.headers
		: {};
	const modes = ['auto', 'packet-up', 'stream-up', 'stream-one'];
	const vmessMode = vmessConfig?.type;
	const mode = ws ? 'auto' : parameters.get('mode') || extras.mode || (modes.includes(vmessMode) ? vmessMode : 'auto');
	if (!modes.includes(mode) || /[\s,]/.test(server)) return null;
	if (protocol === 'vmess' && Number(vmessConfig.aid || 0) !== 0) return null;
	const path = parameters.get('path') || extras.path || '/';
	const hostHeader = Object.entries(headers)
		.find(([key]) => key.toLowerCase() === 'host')?.[1];
	const host = parameters.get('host') || extras.host || hostHeader;
	const security = (
		parameters.get('security') || parameters.get('tls') || 'none'
	).toLowerCase();
	const tls = protocol === 'trojan' || ['tls', 'reality'].includes(security);
	const options = [ws ? 'transport=ws' : 'transport=xhttp', 'path=' + formatLoonNodeValue(path)];
	if (host) options.push('host=' + formatLoonNodeValue(host));

	const alpn = (parameters.get('alpn') || '')
		.split(',')
		.map(value => value.trim())
		.filter(Boolean);
	if (alpn.length) {
		options.push('alpn=' + formatLoonNodeValue(alpn.join(','), true));
	}
	options.push('over-tls=' + tls);

	const sni = parameters.get('sni') || parameters.get('servername') || parameters.get('peer');
	if (sni) options.push('sni=' + formatLoonNodeValue(sni));
	const tlsProfile = parameters.get('fp');
	const supportedTlsProfiles = [
		'global', 'default', 'safari-ios18', 'safari-ios-26', 'chrome', 'chrome147',
	];
	if (supportedTlsProfiles.includes(tlsProfile)) {
		options.push('tls-profile=' + tlsProfile);
	}
	if (
		parameters.get('allowInsecure') === '1' ||
		parameters.get('insecure') === '1'
	) {
		options.push('skip-cert-verify=true');
	}
	if (!ws) options.push('xhttp-mode=' + formatLoonNodeValue(mode));

	const optionMap = [
		['uplinkHTTPMethod', 'uplink-method'],
		['scMinPostsIntervalMs', 'min-post-interval-ms'],
		['scMaxEachPostBytes', 'max-post-bytes'],
		['noGRPCHeader', 'no-grpc-header'],
		['uplinkDataPlacement', 'uplink-data-placement'],
		['uplinkDataKey', 'uplink-data-key'],
		['uplinkChunkSize', 'uplink-chunk-size'],
		['xPaddingBytes', 'padding-bytes'],
		['xPaddingObfsMode', 'padding-obfs-mode'],
		['xPaddingPlacement', 'padding-placement'],
		['xPaddingKey', 'padding-key'],
		['xPaddingHeader', 'padding-header'],
		['xPaddingMethod', 'padding-method'],
		['sessionPlacement', 'session-id-placement'],
		['sessionKey', 'session-id-key'],
		['sessionTable', 'session-id-table'],
		['sessionLength', 'session-id-length'],
		['seqPlacement', 'seq-placement'],
		['seqKey', 'seq-key'],
	];
	const rangeOptions = new Set([
		'scMinPostsIntervalMs', 'scMaxEachPostBytes', 'xPaddingBytes', 'sessionLength',
	]);
	for (const [source, target] of optionMap) {
		if (extras[source] == null) continue;
		options.push(
			'xhttp-' + target + '=' +
			formatLoonXhttpValue(extras[source], rangeOptions.has(source)),
		);
	}

	const xmux = extras.xmux;
	if (xmux && typeof xmux === 'object') {
		const xmuxFields = [
			['maxConcurrency', 'xmux-max-concurrency'],
			['maxConnections', 'xmux-max-connections'],
			['cMaxReuseTimes', 'xmux-max-reuse-times'],
			['hMaxRequestTimes', 'xmux-http-max-requests'],
			['hMaxReusableSecs', 'xmux-http-max-reusable-secs'],
			['hKeepAlivePeriod', 'xmux-http-keepalive-secs'],
		];
		for (const [source, target] of xmuxFields) {
			if (xmux[source] == null) continue;
			options.push(
				'xhttp-' + target + '=' + formatLoonXhttpValue(xmux[source], true),
			);
		}
	}

	for (const [header, value] of Object.entries(headers)) {
		if (header.toLowerCase() === 'host' || value == null) continue;
		options.push(
			'xhttp-header=' + formatLoonNodeValue(header + ': ' + value, true),
		);
	}

	const download = extras.downloadSettings;
	if (download && typeof download === 'object') {
		const downloadPort = Number(download.port);
		if (
			!download.address || !Number.isInteger(downloadPort) ||
			downloadPort < 1 || downloadPort > 65535 ||
			download.network !== 'xhttp' || download.security !== 'tls'
		) {
			throw new Error('Unsupported XHTTP download settings');
		}

		const downloadXhttp = download.xhttpSettings || {};
		const downloadTls = download.tlsSettings || {};
		const downloadHeaders = downloadXhttp.headers &&
			typeof downloadXhttp.headers === 'object'
			? downloadXhttp.headers
			: {};
		const downloadHost = downloadXhttp.host || Object.entries(downloadHeaders)
			.find(([key]) => key.toLowerCase() === 'host')?.[1];

		options.push('xhttp-download-server=' + formatLoonNodeValue(download.address));
		options.push('xhttp-download-port=' + downloadPort);
		options.push('xhttp-download-over-tls=true');
		options.push('xhttp-download-path=' + formatLoonNodeValue(downloadXhttp.path || '/'));
		if (downloadHost) {
			options.push('xhttp-download-host=' + formatLoonNodeValue(downloadHost));
		}
		if (downloadTls.serverName) {
			options.push('xhttp-download-sni=' + formatLoonNodeValue(downloadTls.serverName));
		}
		const downloadAlpn = download.alpn || downloadTls.alpn;
		if (Array.isArray(downloadAlpn) && downloadAlpn.length) {
			options.push(
				'xhttp-download-alpn=' + formatLoonNodeValue(downloadAlpn.join(','), true),
			);
		}
		if (downloadTls.allowInsecure === true) {
			options.push('xhttp-download-skip-cert-verify=true');
		}
		if (downloadTls.fingerprint) {
			options.push(
				'xhttp-download-tls-profile=' + formatLoonNodeValue(downloadTls.fingerprint),
			);
		}
		for (const [header, value] of Object.entries(downloadHeaders)) {
			if (header.toLowerCase() === 'host' || value == null) continue;
			options.push(
				'xhttp-download-header=' +
				formatLoonNodeValue(header + ': ' + value, true),
			);
		}
	}

	if (security === 'reality') {
		if (parameters.get('pbk')) {
			options.push(
				'public-key=' + formatLoonNodeValue(parameters.get('pbk'), true),
			);
		}
		if (parameters.get('sid')) {
			options.push('short-id=' + formatLoonNodeValue(parameters.get('sid')));
		}
	}
	if (protocol === 'vless' && parameters.get('flow')) {
		options.push('flow=' + formatLoonNodeValue(parameters.get('flow')));
	}
	if (parameters.get('udp') === '1' || parameters.get('udp') === 'true') {
		options.push('udp=true');
	}

	const label = name?.replace(/\p{Cf}/gu, '').replace(/[=,\r\n]/g, '_').trim() ||
		(ws ? 'WS-' : 'XHTTP-') + server + '-' + port;
	const quotedCredential = formatLoonNodeValue(credential, true);
	let prefix;
	if (protocol === 'vless') {
		prefix = label + '=vless,' + server + ',' + port + ',' + quotedCredential;
	} else if (protocol === 'trojan') {
		prefix = label + '=trojan,' + server + ',' + port + ',' + quotedCredential;
	} else {
		prefix = label + '=vmess,' + server + ',' + port + ',' +
			formatLoonNodeValue(parameters.get('scy') || 'auto') + ',' +
			quotedCredential + ',alterId=0';
	}
	return prefix + ',' + options.join(',');
}

function formatLoonNodeValue(value, forceQuote = false) {
	const text = String(value);
	if (/[\r\n]/.test(text)) throw new Error('XHTTP option contains a newline');
	const escaped = text.replace(/["\\]/g, '\\$&');
	return forceQuote || !text || /[,=\s]/.test(text)
		? '"' + escaped + '"'
		: escaped;
}

function formatLoonXhttpValue(value, isRange = false) {
	let normalized = value;
	if (Array.isArray(value)) {
		normalized = value.join('-');
	} else if (value && typeof value === 'object') {
		if (Number.isFinite(value.min) && Number.isFinite(value.max)) {
			normalized = value.min + '-' + value.max;
		} else {
			throw new Error('Unsupported XHTTP option value');
		}
	}
	return formatLoonNodeValue(normalized, typeof normalized === 'string' && !isRange);
}

async function MD5MD5(text) {
	const encoder = new TextEncoder();

	const firstPass = await crypto.subtle.digest('MD5', encoder.encode(text));
	const firstPassArray = Array.from(new Uint8Array(firstPass));
	const firstHex = firstPassArray.map(b => b.toString(16).padStart(2, '0')).join('');

	const secondPass = await crypto.subtle.digest('MD5', encoder.encode(firstHex.slice(7, 27)));
	const secondPassArray = Array.from(new Uint8Array(secondPass));
	const secondHex = secondPassArray.map(b => b.toString(16).padStart(2, '0')).join('');

	return secondHex.toLowerCase();
}

function clashFix(content) {
	if (content.includes('wireguard') && !content.includes('remote-dns-resolve')) {
		let lines;
		if (content.includes('\r\n')) {
			lines = content.split('\r\n');
		} else {
			lines = content.split('\n');
		}

		let result = "";
		for (let line of lines) {
			if (line.includes('type: wireguard')) {
				const 备改内容 = `, mtu: 1280, udp: true`;
				const 正确内容 = `, mtu: 1280, remote-dns-resolve: true, udp: true`;
				result += line.replace(new RegExp(备改内容, 'g'), 正确内容) + '\n';
			} else {
				result += line + '\n';
			}
		}

		content = result;
	}
	return content;
}

async function proxyURL(proxyURL, url) {
	const URLs = await ADD(proxyURL);
	const fullURL = URLs[Math.floor(Math.random() * URLs.length)];

	// 解析目标 URL
	let parsedURL = new URL(fullURL);
	console.log(parsedURL);
	// 提取并可能修改 URL 组件
	let URLProtocol = parsedURL.protocol.slice(0, -1) || 'https';
	let URLHostname = parsedURL.hostname;
	let URLPathname = parsedURL.pathname;
	let URLSearch = parsedURL.search;

	// 处理 pathname
	if (URLPathname.charAt(URLPathname.length - 1) == '/') {
		URLPathname = URLPathname.slice(0, -1);
	}
	URLPathname += url.pathname;

	// 构建新的 URL
	let newURL = `${URLProtocol}://${URLHostname}${URLPathname}${URLSearch}`;

	// 反向代理请求
	let response = await fetch(newURL);

	// 创建新的响应
	let newResponse = new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers: response.headers
	});

	// 添加自定义头部，包含 URL 信息
	//newResponse.headers.set('X-Proxied-By', 'Cloudflare Worker');
	//newResponse.headers.set('X-Original-URL', fullURL);
	newResponse.headers.set('X-New-URL', newURL);

	return newResponse;
}

async function getSUB(api, request, 追加UA, userAgentHeader, rawLinks) {
	const headers = rawLinks ? new Headers() : new Headers(request.headers);
	headers.set('User-Agent', rawLinks ? 'v2rayN/6.45' :
		'v2rayN/6.45 cmliu/CF-Workers-SUB ' + 追加UA + '(' + userAgentHeader + ')');
	const responses = await Promise.allSettled(api.map(url => fetchSubscription(url, headers)));
	const links = [];
	const convert = [];
	for (const [index, response] of responses.entries()) {
		if (response.status === 'rejected') {
			console.warn('上游订阅读取失败', index + 1);
			continue;
		}
		const content = response.value.trim();
		if (content.includes('proxies:') || (content.includes('outbounds"') && content.includes('inbounds"'))) {
			convert.push(api[index]);
		} else if (content.includes('://')) {
			links.push(content);
		} else if (isValidBase64(content)) {
			links.push(base64Decode(content));
		} else if (!rawLinks) {
			links.push('trojan://CMLiussss@127.0.0.1:8888?security=tls&allowInsecure=1&type=tcp&headerType=none#%E5%BC%82%E5%B8%B8%E8%AE%A2%E9%98%85%20' + new URL(api[index]).host);
		}
	}
	return [await ADD(links.join('\n')), convert.join('|')];
}

async function fetchSubscription(url, headers) {
	for (let attempt = 0; attempt < 2; attempt++) {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), 10000);
		try {
			const response = await fetch(new Request(url, { headers, signal: controller.signal }));
			if (response.ok) return await response.text();
			await response.body?.cancel();
			if (response.status < 500 && response.status !== 408) break;
		} catch (error) {
			if (attempt === 1) throw error;
		} finally {
			clearTimeout(timer);
		}
	}
	throw new Error('Subscription unavailable');
}

function isValidBase64(str) {
	const cleanStr = str.replace(/\s/g, '');
	if (!cleanStr || cleanStr.length % 4 === 1 || !/^[A-Za-z0-9+/_=-]+$/.test(cleanStr)) return false;
	try {
		base64Decode(cleanStr);
		return true;
	} catch {
		return false;
	}
}

async function 迁移地址列表(env, txt = 'ADD.txt') {
	const 旧数据 = await env.KV.get(`/${txt}`);
	const 新数据 = await env.KV.get(txt);

	if (旧数据 && !新数据) {
		// 写入新位置
		await env.KV.put(txt, 旧数据);
		// 删除旧数据
		await env.KV.delete(`/${txt}`);
		return true;
	}
	return false;
}

async function KV(request, env, txt = 'ADD.txt', guest) {
	const url = new URL(request.url);
	try {
		// POST请求处理
		if (request.method === "POST") {
			if (!env.KV) return new Response("未绑定KV空间", { status: 400 });
			try {
				const content = await request.text();
				await env.KV.put(txt, content);
				return new Response("保存成功");
			} catch (error) {
				console.error('保存KV时发生错误:', error);
				return new Response("保存失败: " + error.message, { status: 500 });
			}
		}

		// GET请求部分
		let content = '';
		let hasKV = !!env.KV;

		if (hasKV) {
			try {
				content = await env.KV.get(txt) || '';
			} catch (error) {
				console.error('读取KV时发生错误:', error);
				content = '读取数据时发生错误: ' + error.message;
			}
		}

		const html = `
			<!DOCTYPE html>
			<html>
				<head>
					<title>${FileName} 订阅编辑</title>
					<meta charset="utf-8">
					<meta name="viewport" content="width=device-width, initial-scale=1">
					<style>
						body {
							margin: 0;
							padding: 15px; /* 调整padding */
							box-sizing: border-box;
							font-size: 13px; /* 设置全局字体大小 */
						}
						.editor-container {
							width: 100%;
							max-width: 100%;
							margin: 0 auto;
						}
						.editor {
							width: 100%;
							height: 300px; /* 调整高度 */
							margin: 15px 0; /* 调整margin */
							padding: 10px; /* 调整padding */
							box-sizing: border-box;
							border: 1px solid #ccc;
							border-radius: 4px;
							font-size: 13px;
							line-height: 1.5;
							overflow-y: auto;
							resize: none;
						}
						.save-container {
							margin-top: 8px; /* 调整margin */
							display: flex;
							align-items: center;
							gap: 10px; /* 调整gap */
						}
						.save-btn, .back-btn {
							padding: 6px 15px; /* 调整padding */
							color: white;
							border: none;
							border-radius: 4px;
							cursor: pointer;
						}
						.save-btn {
							background: #4CAF50;
						}
						.save-btn:hover {
							background: #45a049;
						}
						.back-btn {
							background: #666;
						}
						.back-btn:hover {
							background: #555;
						}
						.save-status {
							color: #666;
						}
					</style>
					<script src="https://cdn.jsdelivr.net/npm/@keeex/qrcodejs-kx@1.0.2/qrcode.min.js"></script>
				</head>
				<body>
					################################################################<br>
					Subscribe / sub 订阅地址, 点击链接自动 <strong>复制订阅链接</strong> 并 <strong>生成订阅二维码</strong> <br>
					---------------------------------------------------------------<br>
					自适应订阅地址:<br>
					<a href="javascript:void(0)" onclick="copyToClipboard('https://${url.hostname}/${mytoken}?sub','qrcode_0')" style="color:blue;text-decoration:underline;cursor:pointer;">https://${url.hostname}/${mytoken}</a><br>
					<div id="qrcode_0" style="margin: 10px 10px 10px 10px;"></div>
					Base64订阅地址:<br>
					<a href="javascript:void(0)" onclick="copyToClipboard('https://${url.hostname}/${mytoken}?b64','qrcode_1')" style="color:blue;text-decoration:underline;cursor:pointer;">https://${url.hostname}/${mytoken}?b64</a><br>
					<div id="qrcode_1" style="margin: 10px 10px 10px 10px;"></div>
					clash订阅地址:<br>
					<a href="javascript:void(0)" onclick="copyToClipboard('https://${url.hostname}/${mytoken}?clash','qrcode_2')" style="color:blue;text-decoration:underline;cursor:pointer;">https://${url.hostname}/${mytoken}?clash</a><br>
					<div id="qrcode_2" style="margin: 10px 10px 10px 10px;"></div>
					singbox订阅地址:<br>
					<a href="javascript:void(0)" onclick="copyToClipboard('https://${url.hostname}/${mytoken}?sb','qrcode_3')" style="color:blue;text-decoration:underline;cursor:pointer;">https://${url.hostname}/${mytoken}?sb</a><br>
					<div id="qrcode_3" style="margin: 10px 10px 10px 10px;"></div>
					surge订阅地址:<br>
					<a href="javascript:void(0)" onclick="copyToClipboard('https://${url.hostname}/${mytoken}?surge','qrcode_4')" style="color:blue;text-decoration:underline;cursor:pointer;">https://${url.hostname}/${mytoken}?surge</a><br>
					<div id="qrcode_4" style="margin: 10px 10px 10px 10px;"></div>
					loon订阅地址:<br>
					<a href="javascript:void(0)" onclick="copyToClipboard('https://${url.hostname}/${mytoken}?loon','qrcode_5')" style="color:blue;text-decoration:underline;cursor:pointer;">https://${url.hostname}/${mytoken}?loon</a><br>
					<div id="qrcode_5" style="margin: 10px 10px 10px 10px;"></div>
					Honk订阅地址:<br>
					<a href="javascript:void(0)" onclick="copyToClipboard('https://${url.hostname}/${mytoken}?honk','qrcode_6')" style="color:blue;text-decoration:underline;cursor:pointer;">https://${url.hostname}/${mytoken}?honk</a><br>
					<div id="qrcode_6" style="margin: 10px 10px 10px 10px;"></div>
					&nbsp;&nbsp;<strong><a href="javascript:void(0);" id="noticeToggle" onclick="toggleNotice()">查看访客订阅∨</a></strong><br>
					<div id="noticeContent" class="notice-content" style="display: none;">
						---------------------------------------------------------------<br>
						访客订阅只能使用订阅功能，无法查看配置页！<br>
						GUEST（访客订阅TOKEN）: <strong>${guest}</strong><br>
						---------------------------------------------------------------<br>
						自适应订阅地址:<br>
						<a href="javascript:void(0)" onclick="copyToClipboard('https://${url.hostname}/sub?token=${guest}','guest_0')" style="color:blue;text-decoration:underline;cursor:pointer;">https://${url.hostname}/sub?token=${guest}</a><br>
						<div id="guest_0" style="margin: 10px 10px 10px 10px;"></div>
						Base64订阅地址:<br>
						<a href="javascript:void(0)" onclick="copyToClipboard('https://${url.hostname}/sub?token=${guest}&b64','guest_1')" style="color:blue;text-decoration:underline;cursor:pointer;">https://${url.hostname}/sub?token=${guest}&b64</a><br>
						<div id="guest_1" style="margin: 10px 10px 10px 10px;"></div>
						clash订阅地址:<br>
						<a href="javascript:void(0)" onclick="copyToClipboard('https://${url.hostname}/sub?token=${guest}&clash','guest_2')" style="color:blue;text-decoration:underline;cursor:pointer;">https://${url.hostname}/sub?token=${guest}&clash</a><br>
						<div id="guest_2" style="margin: 10px 10px 10px 10px;"></div>
						singbox订阅地址:<br>
						<a href="javascript:void(0)" onclick="copyToClipboard('https://${url.hostname}/sub?token=${guest}&sb','guest_3')" style="color:blue;text-decoration:underline;cursor:pointer;">https://${url.hostname}/sub?token=${guest}&sb</a><br>
						<div id="guest_3" style="margin: 10px 10px 10px 10px;"></div>
						surge订阅地址:<br>
						<a href="javascript:void(0)" onclick="copyToClipboard('https://${url.hostname}/sub?token=${guest}&surge','guest_4')" style="color:blue;text-decoration:underline;cursor:pointer;">https://${url.hostname}/sub?token=${guest}&surge</a><br>
						<div id="guest_4" style="margin: 10px 10px 10px 10px;"></div>
						loon订阅地址:<br>
						<a href="javascript:void(0)" onclick="copyToClipboard('https://${url.hostname}/sub?token=${guest}&loon','guest_5')" style="color:blue;text-decoration:underline;cursor:pointer;">https://${url.hostname}/sub?token=${guest}&loon</a><br>
						<div id="guest_5" style="margin: 10px 10px 10px 10px;"></div>
						Honk订阅地址:<br>
						<a href="javascript:void(0)" onclick="copyToClipboard('https://${url.hostname}/sub?token=${guest}&honk','guest_6')" style="color:blue;text-decoration:underline;cursor:pointer;">https://${url.hostname}/sub?token=${guest}&honk</a><br>
						<div id="guest_6" style="margin: 10px 10px 10px 10px;"></div>
					</div>
					---------------------------------------------------------------<br>
					################################################################<br>
					订阅转换配置<br>
					---------------------------------------------------------------<br>
					SUBAPI（订阅转换后端）: <strong>${subProtocol}://${subConverter}</strong><br>
					SUBCONFIG（订阅转换配置文件）: <strong>${subConfig}</strong><br>
					---------------------------------------------------------------<br>
					################################################################<br>
					${FileName} 汇聚订阅编辑: 
					<div class="editor-container">
						${hasKV ? `
						<textarea class="editor" 
							placeholder="${decodeURIComponent(atob('TElOSyVFNyVBNCVCQSVFNCVCRSU4QiVFRiVCQyU4OCVFNCVCOCU4MCVFOCVBMSU4QyVFNCVCOCU4MCVFNCVCOCVBQSVFOCU4QSU4MiVFNyU4MiVCOSVFOSU5MyVCRSVFNiU4RSVBNSVFNSU4RCVCMyVFNSU4RiVBRiVFRiVCQyU4OSVFRiVCQyU5QQp2bGVzcyUzQSUyRiUyRjI0NmFhNzk1LTA2MzctNGY0Yy04ZjY0LTJjOGZiMjRjMWJhZCU0MDEyNy4wLjAuMSUzQTEyMzQlM0ZlbmNyeXB0aW9uJTNEbm9uZSUyNnNlY3VyaXR5JTNEdGxzJTI2c25pJTNEVEcuQ01MaXVzc3NzLmxvc2V5b3VyaXAuY29tJTI2YWxsb3dJbnNlY3VyZSUzRDElMjZ0eXBlJTNEd3MlMjZob3N0JTNEVEcuQ01MaXVzc3NzLmxvc2V5b3VyaXAuY29tJTI2cGF0aCUzRCUyNTJGJTI1M0ZlZCUyNTNEMjU2MCUyM0NGbmF0CnRyb2phbiUzQSUyRiUyRmFhNmRkZDJmLWQxY2YtNGE1Mi1iYTFiLTI2NDBjNDFhNzg1NiU0MDIxOC4xOTAuMjMwLjIwNyUzQTQxMjg4JTNGc2VjdXJpdHklM0R0bHMlMjZzbmklM0RoazEyLmJpbGliaWxpLmNvbSUyNmFsbG93SW5zZWN1cmUlM0QxJTI2dHlwZSUzRHRjcCUyNmhlYWRlclR5cGUlM0Rub25lJTIzSEsKc3MlM0ElMkYlMkZZMmhoWTJoaE1qQXRhV1YwWmkxd2IyeDVNVE13TlRveVJYUlFjVzQyU0ZscVZVNWpTRzlvVEdaVmNFWlJkMjVtYWtORFVUVnRhREZ0U21SRlRVTkNkV04xVjFvNVVERjFaR3RTUzBodVZuaDFielUxYXpGTFdIb3lSbTgyYW5KbmRERTRWelkyYjNCMGVURmxOR0p0TVdwNlprTm1RbUklMjUzRCU0MDg0LjE5LjMxLjYzJTNBNTA4NDElMjNERQoKCiVFOCVBRSVBMiVFOSU5OCU4NSVFOSU5MyVCRSVFNiU4RSVBNSVFNyVBNCVCQSVFNCVCRSU4QiVFRiVCQyU4OCVFNCVCOCU4MCVFOCVBMSU4QyVFNCVCOCU4MCVFNiU5RCVBMSVFOCVBRSVBMiVFOSU5OCU4NSVFOSU5MyVCRSVFNiU4RSVBNSVFNSU4RCVCMyVFNSU4RiVBRiVFRiVCQyU4OSVFRiVCQyU5QQpodHRwcyUzQSUyRiUyRnN1Yi54Zi5mcmVlLmhyJTJGYXV0bw=='))}"
							id="content">${content}</textarea>
						<div class="save-container">
							<button class="save-btn" onclick="saveContent(this)">保存</button>
							<span class="save-status" id="saveStatus"></span>
						</div>
						` : '<p>请绑定 <strong>变量名称</strong> 为 <strong>KV</strong> 的KV命名空间</p>'}
					</div>
					<br>
					################################################################<br>
					${decodeURIComponent(atob('dGVsZWdyYW0lMjAlRTQlQkElQTQlRTYlQjUlODElRTclQkUlQTQlMjAlRTYlOEElODAlRTYlOUMlQUYlRTUlQTQlQTclRTQlQkQlQUMlN0UlRTUlOUMlQTglRTclQkElQkYlRTUlOEYlOTElRTclODklOEMhJTNDYnIlM0UKJTNDYSUyMGhyZWYlM0QlMjdodHRwcyUzQSUyRiUyRnQubWUlMkZDTUxpdXNzc3MlMjclM0VodHRwcyUzQSUyRiUyRnQubWUlMkZDTUxpdXNzc3MlM0MlMkZhJTNFJTNDYnIlM0UKLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tJTNDYnIlM0UKZ2l0aHViJTIwJUU5JUExJUI5JUU3JTlCJUFFJUU1JTlDJUIwJUU1JTlEJTgwJTIwU3RhciFTdGFyIVN0YXIhISElM0NiciUzRQolM0NhJTIwaHJlZiUzRCUyN2h0dHBzJTNBJTJGJTJGZ2l0aHViLmNvbSUyRmNtbGl1JTJGQ0YtV29ya2Vycy1TVUIlMjclM0VodHRwcyUzQSUyRiUyRmdpdGh1Yi5jb20lMkZjbWxpdSUyRkNGLVdvcmtlcnMtU1VCJTNDJTJGYSUzRSUzQ2JyJTNFCi0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLSUzQ2JyJTNFCiUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMyUyMw=='))}
					<br><br>UA: <strong>${request.headers.get('User-Agent')}</strong>
					<script>
					function copyToClipboard(text, qrcode) {
						navigator.clipboard.writeText(text).then(() => {
							alert('已复制到剪贴板');
						}).catch(err => {
							console.error('复制失败:', err);
						});
						const qrcodeDiv = document.getElementById(qrcode);
						qrcodeDiv.innerHTML = '';
						new QRCode(qrcodeDiv, {
							text: text,
							width: 220, // 调整宽度
							height: 220, // 调整高度
							colorDark: "#000000", // 二维码颜色
							colorLight: "#ffffff", // 背景颜色
							correctLevel: QRCode.CorrectLevel.Q, // 设置纠错级别
							scale: 1 // 调整像素颗粒度
						});
					}
						
					if (document.querySelector('.editor')) {
						let timer;
						const textarea = document.getElementById('content');
						const originalContent = textarea.value;
		
						function goBack() {
							const currentUrl = window.location.href;
							const parentUrl = currentUrl.substring(0, currentUrl.lastIndexOf('/'));
							window.location.href = parentUrl;
						}
		
						function replaceFullwidthColon() {
							const text = textarea.value;
							textarea.value = text.replace(/：/g, ':');
						}
						
						function saveContent(button) {
							try {
								const updateButtonText = (step) => {
									button.textContent = \`保存中: \${step}\`;
								};
								// 检测是否为iOS设备
								const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
								
								// 仅在非iOS设备上执行replaceFullwidthColon
								if (!isIOS) {
									replaceFullwidthColon();
								}
								updateButtonText('开始保存');
								button.disabled = true;

								// 获取textarea内容和原始内容
								const textarea = document.getElementById('content');
								if (!textarea) {
									throw new Error('找不到文本编辑区域');
								}

								updateButtonText('获取内容');
								let newContent;
								let originalContent;
								try {
									newContent = textarea.value || '';
									originalContent = textarea.defaultValue || '';
								} catch (e) {
									console.error('获取内容错误:', e);
									throw new Error('无法获取编辑内容');
								}

								updateButtonText('准备状态更新函数');
								const updateStatus = (message, isError = false) => {
									const statusElem = document.getElementById('saveStatus');
									if (statusElem) {
										statusElem.textContent = message;
										statusElem.style.color = isError ? 'red' : '#666';
									}
								};

								updateButtonText('准备按钮重置函数');
								const resetButton = () => {
									button.textContent = '保存';
									button.disabled = false;
								};

								if (newContent !== originalContent) {
									updateButtonText('发送保存请求');
									fetch(window.location.href, {
										method: 'POST',
										body: newContent,
										headers: {
											'Content-Type': 'text/plain;charset=UTF-8'
										},
										cache: 'no-cache'
									})
									.then(response => {
										updateButtonText('检查响应状态');
										if (!response.ok) {
											throw new Error(\`HTTP error! status: \${response.status}\`);
										}
										updateButtonText('更新保存状态');
										const now = new Date().toLocaleString();
										document.title = \`编辑已保存 \${now}\`;
										updateStatus(\`已保存 \${now}\`);
									})
									.catch(error => {
										updateButtonText('处理错误');
										console.error('Save error:', error);
										updateStatus(\`保存失败: \${error.message}\`, true);
									})
									.finally(() => {
										resetButton();
									});
								} else {
									updateButtonText('检查内容变化');
									updateStatus('内容未变化');
									resetButton();
								}
							} catch (error) {
								console.error('保存过程出错:', error);
								button.textContent = '保存';
								button.disabled = false;
								const statusElem = document.getElementById('saveStatus');
								if (statusElem) {
									statusElem.textContent = \`错误: \${error.message}\`;
									statusElem.style.color = 'red';
								}
							}
						}
		
						textarea.addEventListener('blur', saveContent);
						textarea.addEventListener('input', () => {
							clearTimeout(timer);
							timer = setTimeout(saveContent, 5000);
						});
					}

					function toggleNotice() {
						const noticeContent = document.getElementById('noticeContent');
						const noticeToggle = document.getElementById('noticeToggle');
						if (noticeContent.style.display === 'none' || noticeContent.style.display === '') {
							noticeContent.style.display = 'block';
							noticeToggle.textContent = '隐藏访客订阅∧';
						} else {
							noticeContent.style.display = 'none';
							noticeToggle.textContent = '查看访客订阅∨';
						}
					}
			
					// 初始化 noticeContent 的 display 属性
					document.addEventListener('DOMContentLoaded', () => {
						document.getElementById('noticeContent').style.display = 'none';
					});
					</script>
				</body>
			</html>
		`;

		return new Response(html, {
			headers: { "Content-Type": "text/html;charset=utf-8" }
		});
	} catch (error) {
		console.error('处理请求时发生错误:', error);
		return new Response("服务器错误: " + error.message, {
			status: 500,
			headers: { "Content-Type": "text/plain;charset=utf-8" }
		});
	}
}
