// Import from the corporate website Worker, never from the public form script.
export async function forwardProjectEnquiry(fields, env, submissionId) {
 const endpoint = new URL('/api/v1/website-enquiries', env.CMS_URL);
 const local = ['localhost', '127.0.0.1', '[::1]'].includes(endpoint.hostname);
 if (endpoint.protocol !== 'https:' && !(local && endpoint.protocol === 'http:')) throw new Error('CMS URL must use HTTPS');
 if (!/^[a-f0-9]{64}$/.test(env.CMS_ENQUIRY_SECRET ?? '') || !env.CMS_ENQUIRY_KEY_ID) throw new Error('CMS website signing is unavailable');
 if (!/^[A-Za-z0-9_-]{16,100}$/.test(submissionId)) throw new Error('A stable submission ID is required');

 const text = key => typeof fields[key] === 'string' ? fields[key].trim() : '';
 const details = [
  ['location', 'Location'],
  ['timeline', 'Timeline'],
  ['budget', 'Budget'],
  ['consult-date', 'Requested consultation date'],
  ['consult-time', 'Requested consultation time (WAT)']
 ].flatMap(([key, label]) => text(key) ? [label + ': ' + text(key)] : []);
 const body = JSON.stringify({
  name:text('name'), email:text('email'), phone:text('phone'), service:text('service'),
  message:[text('description'), ...details].join('\n\n'), website:text('website')
 });
 const timestamp = String(Math.floor(Date.now() / 1000));
 const keyBytes = Uint8Array.from(env.CMS_ENQUIRY_SECRET.match(/../g), byte => parseInt(byte, 16));
 const key = await crypto.subtle.importKey('raw', keyBytes, {name:'HMAC', hash:'SHA-256'}, false, ['sign']);
 const signed = new TextEncoder().encode('v1\n' + timestamp + '\n' + submissionId + '\n' + body);
 const signature = Array.from(new Uint8Array(await crypto.subtle.sign('HMAC', key, signed)), byte => byte.toString(16).padStart(2, '0')).join('');
 const requestOptions = {
  method:'POST', body, redirect:'manual', signal:AbortSignal.timeout(10_000),
  headers:{
   'Content-Type':'application/json',
   'X-Cardah-Key-Id':env.CMS_ENQUIRY_KEY_ID,
   'X-Cardah-Timestamp':timestamp,
   'X-Cardah-Signature':signature,
   'Idempotency-Key':submissionId
  }
 };
 const response = await (env.CMS_API
  ? env.CMS_API.fetch(new Request(endpoint, requestOptions))
  : fetch(endpoint, requestOptions));
 if (response.status >= 300 && response.status < 400) throw new Error('CMS enquiry endpoint redirected');
 return response;
}
