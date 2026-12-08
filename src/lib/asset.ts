/**
 * URL for a file in /public, honouring the site's base path
 * (e.g. "/mygames/" on GitHub Pages). Use this instead of hard-coding "/cards/...".
 */
export function asset(path: string): string {
  return import.meta.env.BASE_URL + path.replace(/^\/+/, "");
}
