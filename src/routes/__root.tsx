import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { asset } from "@/lib/asset";
import appCss from "../styles.css?url";

const APP_NAME = "My Games";

export const Route = createRootRoute({
  head: () => {
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
        { title: APP_NAME },
        { name: "theme-color", content: "#0e4a30" },
        {
          name: "description",
          content: "Quiet games for the kitchen table: mahjong, solitaire, and more.",
        },
      ],
      links: [
        { rel: "icon", type: "image/svg+xml", href: asset("favicon.svg") },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@600;700;900&family=Source+Sans+3:wght@400;500;600;700&display=swap",
        },
        { rel: "stylesheet", href: appCss },
        { rel: "apple-touch-icon", href: asset("icon-180.png") },
        // Lets Chrome on Android "Install" the site as a full-screen app.
        { rel: "manifest", href: asset("manifest.webmanifest") },
      ],
    };
  },
  component: () => (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <Outlet />
        <Scripts />
      </body>
    </html>
  ),
});
