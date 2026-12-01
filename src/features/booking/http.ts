export class BookingError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: 400 | 404 | 409 | 503,
  ) {
    super(message);
  }
}

export function bookingJson(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export function bookingRateLimited(retryAfter: number) {
  return Response.json(
    {
      error: {
        code: "RATE_LIMITED",
        message: "Забагато запитів. Спробуй трохи пізніше.",
      },
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfter),
        "Cache-Control": "no-store",
      },
    },
  );
}

export function bookingFailure(error: unknown) {
  if (error instanceof BookingError) {
    return bookingJson(
      { error: { code: error.code, message: error.message } },
      error.status,
    );
  }
  return bookingJson(
    {
      error: {
        code: "BOOKING_UNAVAILABLE",
        message: "Запис тимчасово недоступний.",
      },
    },
    503,
  );
}
