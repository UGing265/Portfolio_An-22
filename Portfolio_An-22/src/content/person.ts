import { site } from "./site";

/** The owner, for structured data: only what the site itself says. */
export const person = {
  "@type": "Person",
  name: site.author.name,
  url: site.url,
  jobTitle: site.author.jobTitle,
  address: { "@type": "PostalAddress", addressCountry: site.author.country },
  sameAs: [site.author.github],
};
