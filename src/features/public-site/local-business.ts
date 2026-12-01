import { galleryPhotoUrl } from "../../lib/photos";
import { business } from "./business";
import type { getPublicContacts } from "./contacts";

type Contacts = Pick<
  Awaited<ReturnType<typeof getPublicContacts>>,
  "addressLabel" | "mapUrl" | "phoneUrl" | "hoursLabel" | "instagramUrl"
>;
const dailyHours =
  /^Щодня з ((?:[01]\d|2[0-3]):[0-5]\d) до ((?:[01]\d|2[0-3]):[0-5]\d)$/u;

export function localBusinessJsonLd(
  base: URL,
  contacts: Contacts,
  photoId?: number,
) {
  const address = contacts.addressLabel.replace(/\s+/g, " ").trim();
  const cityPrefix = `${business.city}, `;
  const streetAddress = address.startsWith(cityPrefix)
    ? address.slice(cityPrefix.length)
    : address;
  const hours = dailyHours.exec(contacts.hoursLabel);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    "@id": new URL("/#business", base).href,
    name: business.name,
    url: base.origin,
    address: {
      "@type": "PostalAddress",
      streetAddress,
      addressLocality: business.city,
      addressCountry: "UA",
    },
    telephone: contacts.phoneUrl.replace(/^tel:/, ""),
    hasMap: contacts.mapUrl,
    sameAs: [contacts.instagramUrl],
    ...(photoId && { image: new URL(galleryPhotoUrl(photoId), base).href }),
    ...(hours && {
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: hours[1],
        closes: hours[2],
      },
    }),
  };

  return JSON.stringify(structuredData).replace(/</g, "\\u003c");
}
