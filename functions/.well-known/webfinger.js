// Tailscale looks up any @eggnet.dev login here to find Pocket ID. The subject must match the request.
export function onRequestGet({ request }) {
	const subject = new URL(request.url).searchParams.get('resource') ?? '';
	const links = [{ rel: 'http://openid.net/specs/connect/1.0/issuer', href: 'https://id.eggnet.dev' }];
	return Response.json({ subject, links }, { headers: { 'Content-Type': 'application/jrd+json' } });
}
