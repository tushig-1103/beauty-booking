const bookingForm = document.getElementById("bookingForm");
const bookingSteps = [...document.querySelectorAll(".booking-steps li")];
const bookingPanels = [...document.querySelectorAll("[data-booking-panel]")];
const bookingSuccess = document.getElementById("bookingSuccess");
const bookingConfirmation = document.getElementById("bookingConfirmation");
const bookingDate = document.getElementById("date");
const timeSlots = document.getElementById("timeSlots");
const timeHint = document.getElementById("timeHint");
const bookingError = document.getElementById("bookingError");
const detailsError = document.getElementById("detailsError");
const reservationStorageKey = "beautyBookingReservations";
const editReservationId = new URLSearchParams(window.location.search).get(
  "edit",
);
let currentStep = 1;
let selectedTime = "";

if (
  bookingForm instanceof HTMLFormElement &&
  bookingDate instanceof HTMLInputElement &&
  timeSlots instanceof HTMLElement &&
  timeHint instanceof HTMLElement &&
  bookingError instanceof HTMLElement &&
  detailsError instanceof HTMLElement &&
  bookingSuccess instanceof HTMLElement &&
  bookingConfirmation instanceof HTMLElement
) {
  const today = new Date();
  const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60_000,
  )
    .toISOString()
    .slice(0, 10);
  bookingDate.min = localToday;

  let reservationToEdit = null;
  let reservationLoadError = "";
  if (editReservationId) {
    try {
      const reservations = JSON.parse(
        localStorage.getItem(reservationStorageKey) || "[]",
      );
      if (!Array.isArray(reservations)) {
        throw new Error("Nieprawidłowy format zapisanych rezerwacji.");
      }
      reservationToEdit = reservations.find(
        (reservation) => reservation.id === editReservationId,
      );
      if (!reservationToEdit) {
        reservationLoadError = "Nie znaleziono rezerwacji do zmiany.";
      }
    } catch (error) {
      console.error("Nie udało się wczytać rezerwacji do zmiany.", error);
      reservationLoadError =
        "Nie udało się wczytać rezerwacji. Wróć do listy i spróbuj ponownie.";
    }
  }

  if (editReservationId && !reservationToEdit) {
    const loadError = document.createElement("p");
    loadError.className = "error-message";
    loadError.setAttribute("role", "alert");
    loadError.textContent = reservationLoadError;
    bookingForm.before(loadError);
    bookingForm.classList.add("hidden");
  }

  const showStep = (step) => {
    currentStep = step;
    bookingPanels.forEach((panel) => {
      if (!(panel instanceof HTMLElement)) return;
      panel.classList.toggle(
        "hidden",
        Number(panel.dataset.bookingPanel) !== step,
      );
    });

    bookingSteps.forEach((stepElement, index) => {
      const stepNumber = index + 1;
      stepElement.classList.toggle("active", stepNumber === step);
      stepElement.classList.toggle("completed", stepNumber < step);
      if (stepNumber === step) {
        stepElement.setAttribute("aria-current", "step");
      } else {
        stepElement.removeAttribute("aria-current");
      }
    });
  };

  const updateTimes = () => {
    timeSlots.replaceChildren();
    selectedTime = "";
    bookingError.textContent = "";

    if (!bookingDate.value) {
      timeHint.textContent = "Najpierw wybierz datę.";
      return;
    }

    timeHint.textContent = "Wybierz jedną z dostępnych godzin.";
    const times = [
      "09:00-10:00",
      "10:30-11:30",
      "12:00-13:00",
      "13:30-14:30",
      "15:00-16:00",
    ];
    times.forEach((time) => {
      const button = document.createElement("button");
      button.className = "time-slot";
      button.type = "button";
      button.textContent = time.replace("-", "–");
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => {
        selectedTime = time;
        bookingError.textContent = "";
        timeSlots.querySelectorAll(".time-slot").forEach((slot) => {
          slot.setAttribute("aria-pressed", String(slot === button));
        });
      });
      timeSlots.append(button);
    });
  };

  const getInputValue = (id) => {
    const input = document.getElementById(id);
    return input instanceof HTMLInputElement ? input.value.trim() : "";
  };

  const showConfirmation = (reservation) => {
    bookingConfirmation.replaceChildren();
    [
      ["Usługa", reservation.service],
      [
        "Data",
        new Date(`${reservation.date}T12:00:00`).toLocaleDateString("pl-PL"),
      ],
      ["Godzina", reservation.time],
    ].forEach(([label, value]) => {
      const row = document.createElement("div");
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = label;
      description.textContent = value;
      row.append(term, description);
      bookingConfirmation.append(row);
    });
  };

  bookingDate.addEventListener("change", updateTimes);

  if (reservationToEdit) {
    const service = document.getElementById("service");
    if (service instanceof HTMLSelectElement) {
      service.value = reservationToEdit.service;
    }
    bookingPanels[0].querySelector("h2").textContent = "Zmień usługę";
    bookingPanels[1].querySelector("h2").textContent =
      "Wybierz nową datę i godzinę";
    bookingPanels[2].querySelector('button[type="submit"]').textContent =
      "Zapisz zmiany";
    bookingSuccess.querySelector("h2").textContent = "Zmiany zapisane!";
    bookingSuccess.querySelector(".booking-hint").textContent =
      "Zaktualizowaliśmy szczegóły wizyty:";
    bookingDate.value = reservationToEdit.date;
    document.getElementById("firstName").value = reservationToEdit.firstName;
    document.getElementById("lastName").value = reservationToEdit.lastName;
    document.getElementById("phone").value = reservationToEdit.phone;
    document.getElementById("email").value = reservationToEdit.email;
    updateTimes();
    showStep(2);
  } else {
    showStep(1);
  }
  bookingForm.querySelectorAll("[data-next-step]").forEach((button) => {
    button.addEventListener("click", () => {
      if (currentStep === 1) {
        const service = document.getElementById("service");
        if (!(service instanceof HTMLSelectElement) || !service.reportValidity()) {
          return;
        }
        showStep(2);
      } else if (currentStep === 2) {
        if (!bookingDate.value) {
          bookingError.textContent = "Wybierz datę wizyty.";
          bookingDate.focus();
          return;
        }
        if (!selectedTime) {
          bookingError.textContent = "Wybierz dostępną godzinę.";
          timeSlots.querySelector(".time-slot")?.focus();
          return;
        }
        showStep(3);
      }
    });
  });

  bookingForm.querySelectorAll("[data-previous-step]").forEach((button) => {
    button.addEventListener("click", () => showStep(currentStep - 1));
  });

  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    detailsError.textContent = "";

    if (!bookingForm.reportValidity()) return;

    const service = document.getElementById("service");
    if (!(service instanceof HTMLSelectElement)) return;

    const reservation = {
      id:
        reservationToEdit?.id ??
        `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      service: service.value,
      date: bookingDate.value,
      time: selectedTime,
      firstName: getInputValue("firstName"),
      lastName: getInputValue("lastName"),
      phone: getInputValue("phone"),
      email: getInputValue("email"),
      createdAt: reservationToEdit?.createdAt ?? new Date().toISOString(),
    };

    try {
      const storedReservations = localStorage.getItem(reservationStorageKey);
      const reservations = storedReservations
        ? JSON.parse(storedReservations)
        : [];
      if (!Array.isArray(reservations)) {
        throw new Error("Nieprawidłowy format zapisanych rezerwacji.");
      }
      if (reservationToEdit) {
        const index = reservations.findIndex(
          (entry) => entry.id === reservationToEdit.id,
        );
        if (index === -1) {
          throw new Error("Nie znaleziono rezerwacji do aktualizacji.");
        }
        reservations[index] = reservation;
      } else {
        reservations.push(reservation);
      }
      localStorage.setItem(reservationStorageKey, JSON.stringify(reservations));
    } catch (error) {
      console.error("Nie udało się zapisać rezerwacji.", error);
      detailsError.textContent =
        "Nie udało się zapisać rezerwacji. Sprawdź ustawienia przeglądarki i spróbuj ponownie.";
      return;
    }

    showConfirmation(reservation);
    bookingForm.classList.add("hidden");
    bookingSuccess.classList.remove("hidden");
    showStep(4);
  });

}
