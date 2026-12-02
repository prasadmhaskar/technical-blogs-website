import { readEnvironment } from "@/lib/env";
import { metadata as makeMetadata } from "@/lib/seo";
import { site } from "@/config/site";

export function generateMetadata() {
  return {
    ...makeMetadata(),
    metadataBase: new URL(readEnvironment().origin),
    applicationName: site.name,
  };
}

const themeInit =
  "try{var t=localStorage.getItem('en-theme');document.documentElement.dataset.theme=['light','dark'].includes(t)?t:'system'}catch(e){}";
export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
