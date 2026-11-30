import {
  bookingInput,
  createBooking,
} from "../../../../features/booking/appointments";
import { bookingDatabase } from "../../../../features/booking/database";
import { scheduleCalendarDelivery } from "../../../../features/calendar/delivery";
import {
  BookingError,
  bookingFailure,
  bookingJson,
} from "../../../../features/booking/http";

export async function POST(request: Request) {
  try {
    const input = bookingInput.safeParse(
      await request.json().catch(() => null),
    );
    if (!input.success) {
      throw new BookingError(
        "INVALID_BOOKING",
        "Перевір контактні дані та обраний час.",
        400,
      );
    }
    const appointment = await createBooking(bookingDatabase(), input.data);
    scheduleCalendarDelivery(appointment.id);
    return bookingJson(appointment, 201);
  } catch (error) {
    return bookingFailure(error);
  }
}
