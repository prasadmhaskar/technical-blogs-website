import { readEnvironment } from "@/lib/env";
import { metadata as makeMetadata } from "@/lib/seo";
import { publicationTitle } from "@/lib/metadata";
import { site } from "@/config/site";

export function generateMetadata() {
  const metadata = makeMetadata();
  return {
    ...metadata,
    title: { default: metadata.title.absolute, template: publicationTitle("%s") },
    metadataBase: new URL(readEnvironment().origin),
    applicationName: site.name,
  };
}

const themeInit =
  "try{var t=localStorage.getItem('en-theme');document.documentElement.dataset.theme=['light','dark'].includes(t)?t:'dark'}catch(e){}";
export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
