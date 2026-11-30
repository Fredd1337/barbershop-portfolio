import {
  availabilityInput,
  getAvailability,
} from "../../../../features/booking/availability";
import { bookingDatabase } from "../../../../features/booking/database";
import {
  bookingFailure,
  bookingJson,
  BookingError,
} from "../../../../features/booking/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const query = new URL(request.url).searchParams;
    const input = availabilityInput.safeParse({
      locationId: query.get("locationId"),
      serviceId: query.get("serviceId"),
      barberId: query.get("barberId") ?? undefined,
      date: query.get("date"),
    });
    if (!input.success) {
      throw new BookingError(
        "INVALID_QUERY",
        "Перевір послугу, локацію, майстра та дату.",
        400,
      );
    }

    return bookingJson(
      await getAvailability(bookingDatabase(), input.data, new Date()),
    );
  } catch (error) {
    return bookingFailure(error);
  }
}
