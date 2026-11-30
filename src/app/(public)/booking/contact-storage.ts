const key = "barbershop.booking.contacts";
const changed = "barbershop:contacts-changed";

export function getSavedContact() {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function getServerContact() {
  return null;
}

export function subscribeToSavedContact(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(changed, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(changed, listener);
  };
}

export function saveContact(
  contact: { name: string; phone: string; email?: string } | null,
) {
  try {
    if (contact) localStorage.setItem(key, JSON.stringify(contact));
    else localStorage.removeItem(key);
    window.dispatchEvent(new Event(changed));
  } catch {
    // Booking can still succeed when browser storage is unavailable.
  }
}
