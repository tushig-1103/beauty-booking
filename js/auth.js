const authTabs = [...document.querySelectorAll("[data-tab]")];
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const registerPassword = document.getElementById("registerPassword");
const registerPasswordRepeat = document.getElementById(
  "registerPasswordRepeat",
);
const registerError = document.getElementById("registerError");
const registerStatus = document.getElementById("registerStatus");

if (
  loginForm instanceof HTMLFormElement &&
  registerForm instanceof HTMLFormElement &&
  registerPassword instanceof HTMLInputElement &&
  registerPasswordRepeat instanceof HTMLInputElement &&
  registerError instanceof HTMLElement &&
  registerStatus instanceof HTMLElement
) {
  authTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const showRegistration = tab.dataset.tab === "register";
      loginForm.classList.toggle("hidden", showRegistration);
      registerForm.classList.toggle("hidden", !showRegistration);
      registerForm.hidden = !showRegistration;

      authTabs.forEach((authTab) => {
        const isSelected = authTab === tab;
        authTab.classList.toggle("active", isSelected);
        authTab.setAttribute("aria-selected", String(isSelected));
        authTab.tabIndex = isSelected ? 0 : -1;
      });
    });
  });

  registerPasswordRepeat.addEventListener("input", () => {
    registerPasswordRepeat.setCustomValidity("");
    registerError.textContent = "";
    registerStatus.hidden = true;
  });

  registerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    registerError.textContent = "";
    registerStatus.hidden = true;
    registerPasswordRepeat.setCustomValidity("");

    if (registerPassword.value !== registerPasswordRepeat.value) {
      registerPasswordRepeat.setCustomValidity("Hasła muszą być identyczne.");
      registerPasswordRepeat.reportValidity();
      registerError.textContent = "Podane hasła nie są takie same.";
      return;
    }

    if (!registerForm.reportValidity()) return;

    registerStatus.textContent =
      "Formularz jest poprawny. Utworzenie konta wymaga połączenia z serwerem.";
    registerStatus.hidden = false;
  });
}
