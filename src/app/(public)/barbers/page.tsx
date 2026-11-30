import { BarberCards } from "../../../components/layout/barber-cards";
import { getPublicBarbers } from "../../../features/booking/public-catalog";
import { publicMetadata } from "../../../features/public-site/seo";

export const metadata = publicMetadata("/barbers");
export const dynamic = "force-dynamic";

export default async function BarbersPage() {
  const barbers = await getPublicBarbers();

  return (
    <main className="site-container site-section">
      <h1 className="site-heading">Майстри</h1>
      <BarberCards barbers={barbers} />
    </main>
  );
}
