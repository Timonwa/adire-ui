export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      /* React escapes a script's text, which breaks the JSON; escaping "<" keeps a title from closing the script. */
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
