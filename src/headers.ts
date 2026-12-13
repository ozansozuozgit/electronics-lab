// One content policy for the local server and the hosted Worker.
// Frames: YouTube demos and Falstad circuit simulations.
export const CSP =
  "default-src 'self'; img-src 'self' data: blob:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-src https://www.youtube-nocookie.com https://www.falstad.com; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'";
