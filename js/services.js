const serviceCards = document.querySelectorAll(".service-card");
const categoryOptions = document.querySelectorAll("[data-category-filter]");

categoryOptions.forEach((option) => {
  if (!(option instanceof HTMLButtonElement)) return;

  option.addEventListener("click", () => {
    const selectedCategory = option.dataset.categoryFilter;

    categoryOptions.forEach((categoryOption) => {
      if (!(categoryOption instanceof HTMLButtonElement)) return;

      const isSelected = categoryOption === option;
      categoryOption.classList.toggle("active", isSelected);
      categoryOption.setAttribute("aria-pressed", String(isSelected));
    });

    serviceCards.forEach((card) => {
      if (!(card instanceof HTMLElement)) return;

      const matchesCategory =
        selectedCategory === "all" ||
        card.dataset.category === selectedCategory;

      card.hidden = !matchesCategory;
    });
  });
});
