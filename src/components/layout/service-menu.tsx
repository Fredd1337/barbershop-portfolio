import Link from "next/link";
import {
  formatServicePrice,
  type getPublicServices,
} from "../../features/booking/public-catalog";

type Services = Awaited<ReturnType<typeof getPublicServices>>;

export function ServiceMenu({
  services,
  descriptions = false,
}: {
  services: Services;
  descriptions?: boolean;
}) {
  if (!services.length) return <p>Зараз немає доступних послуг.</p>;

  return (
    <ul className="service-menu" aria-label="Доступні послуги">
      {services.map((service) => (
        <li key={service.id}>
          <Link
            className="service-menu__entry"
            href={`/booking?serviceId=${service.id}`}
          >
            <span className="service-menu__copy">
              <span className="service-menu__name">{service.name}</span>
              <span className="service-menu__duration">
                {service.durationLabel}
              </span>
              {descriptions && service.description && (
                <span className="service-menu__description">
                  {service.description}
                </span>
              )}
            </span>
            <span className="service-menu__price">
              {formatServicePrice(service.priceMinor, service.currency)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
