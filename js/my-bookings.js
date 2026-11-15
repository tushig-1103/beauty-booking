const bookingsList = document.getElementById("bookingsList");

if (bookingsList instanceof HTMLElement) {
  try {
    const storedReservations = localStorage.getItem(
      "beautyBookingReservations",
    );
    const reservations = storedReservations
      ? JSON.parse(storedReservations)
      : [];

    if (!Array.isArray(reservations)) {
      throw new Error("Nieprawidłowy format zapisanych rezerwacji.");
    }

    if (reservations.length === 0) {
      const emptyMessage = document.createElement("p");
      emptyMessage.className = "booking-empty";
      emptyMessage.textContent = "Nie masz jeszcze żadnych rezerwacji.";
      bookingsList.append(emptyMessage);
    } else {
      reservations
        .slice()
        .reverse()
        .forEach((reservation) => {
          const card = document.createElement("article");
          card.className = "booking-card";
          const information = document.createElement("div");
          information.className = "booking-card-information";
          const title = document.createElement("h2");
          title.textContent = reservation.service;

          const details = document.createElement("p");
          const date = new Date(`${reservation.date}T12:00:00`);
          details.textContent = `${date.toLocaleDateString("pl-PL")} · ${reservation.time}`;

          const customer = document.createElement("p");
          customer.textContent = `${reservation.firstName} ${reservation.lastName}`;

          information.append(title, details, customer);

          const actions = document.createElement("div");
          actions.className = "booking-card-actions";

          if (reservation.id) {
            const editLink = document.createElement("a");
            editLink.className = "btn btn-secondary";
            editLink.href = `rezerwacja.html?edit=${encodeURIComponent(reservation.id)}`;
            editLink.textContent = "Zmień usługę lub termin";
            actions.append(editLink);

            const cancelButton = document.createElement("button");
            cancelButton.className = "btn btn-danger";
            cancelButton.type = "button";
            cancelButton.textContent = "Anuluj rezerwację";
            cancelButton.addEventListener("click", () => {
              const confirmed = window.confirm(
                `Czy na pewno anulować rezerwację: ${reservation.service}?`,
              );
              if (!confirmed) return;

              try {
                const currentReservations = JSON.parse(
                  localStorage.getItem("beautyBookingReservations") || "[]",
                );
                if (!Array.isArray(currentReservations)) {
                  throw new Error("Nieprawidłowy format zapisanych rezerwacji.");
                }
                const updatedReservations = currentReservations.filter(
                  (entry) => entry.id !== reservation.id,
                );
                localStorage.setItem(
                  "beautyBookingReservations",
                  JSON.stringify(updatedReservations),
                );
                window.location.reload();
              } catch (error) {
                console.error("Nie udało się anulować rezerwacji.", error);
                window.alert(
                  "Nie udało się anulować rezerwacji. Spróbuj ponownie.",
                );
              }
            });
            actions.append(cancelButton);
          }

          card.append(information, actions);
          bookingsList.append(card);
        });
    }
  } catch (error) {
    console.error("Nie udało się wczytać rezerwacji.", error);
    const errorMessage = document.createElement("p");
    errorMessage.className = "error-message";
    errorMessage.textContent =
      "Nie udało się wczytać rezerwacji. Spróbuj odświeżyć stronę.";
    bookingsList.append(errorMessage);
  }
}
