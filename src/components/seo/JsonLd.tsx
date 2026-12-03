/**
 * Renders one JSON-LD graph as a script tag from a Server Component, so the
 * markup is in the initial HTML with no client JavaScript involved.
 */
export function JsonLd({ json }: { json: string }) {
  return (
    <script
      type="application/ld+json"
      // The value is produced by JSON.stringify in lib/schema.ts, never from
      // user input.
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
