import Link from "next/link";
import { barberPhotoUrl } from "../../features/booking/barber-photo";
import type { getPublicBarbers } from "../../features/booking/public-catalog";
import { HorizontalRail } from "./horizontal-rail";
import { PublicPhoto } from "./public-photo";

type Barbers = Awaited<ReturnType<typeof getPublicBarbers>>;

export function BarberCards({
  barbers,
  heading: Heading = "h2",
  rail = false,
}: {
  barbers: Barbers;
  heading?: "h2" | "h3";
  rail?: boolean;
}) {
  if (barbers.length === 0) return <p>Зараз немає доступних майстрів.</p>;

  const cards = (
    <ul
      className={
        rail ? "barber-cards barber-cards--rail" : "site-cards barber-cards"
      }
      aria-label="Доступні майстри"
    >
      {barbers.map((barber) => (
        <li key={barber.id} className="site-card barber-card">
          {barber.photo && (
            <PublicPhoto
              key={barber.photo.updatedAt.getTime()}
              src={barberPhotoUrl(barber.id, barber.photo.updatedAt)}
              alt={`Фото майстра ${barber.name}`}
              width={112}
              height={140}
              className="barber-card__photo"
            />
          )}
          <div className="barber-card__body">
            <Heading>{barber.name}</Heading>
            {barber.bio &&
              barber.bio !==
                "Демонстраційний профіль майстра, доступного для запису на стрижку." && (
                <p className="site-muted">{barber.bio}</p>
              )}
            <Link
              className="site-button"
              href={`/booking?barberId=${barber.id}`}
            >
              Записатися до майстра
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );

  return rail ? (
    <HorizontalRail
      label="Стрічка майстрів"
      previousLabel="Попередній майстер"
      nextLabel="Наступний майстер"
    >
      {cards}
    </HorizontalRail>
  ) : (
    cards
  );
}
