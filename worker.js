// One secure address for everyone: anything that isn't https://www.fwgriptruck.com
// (plain http://, the bare domain, fortwaynegriptruck.com) gets a 301 to the same
// path there. Preview links (*.workers.dev) and local testing are left alone.
const HOME = 'www.fwgriptruck.com';

// Tells browsers to always use https for this site from now on (one year),
// so they never try the insecure http:// address again.
const HSTS = 'max-age=31536000';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname;
    const isPreview = host.endsWith('.workers.dev') || host === 'localhost' || host === '127.0.0.1';
    if (!isPreview && (host !== HOME || url.protocol !== 'https:')) {
      return Response.redirect(`https://${HOME}${url.pathname}${url.search}`, 301);
    }
    const response = await env.ASSETS.fetch(request);
    if (isPreview) return response;
    const secured = new Response(response.body, response);
    secured.headers.set('Strict-Transport-Security', HSTS);
    return secured;
  },
};
