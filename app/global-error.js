"use client";
import { site } from "@/config/site";
export default function GlobalError({ reset }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui", padding: "8vw" }}>
        <main>
          <h1>{site.name} is temporarily unavailable</h1>
          <p>Please try again in a moment.</p>
          <button onClick={reset}>Try again</button>
        </main>
      </body>
    </html>
  );
}
