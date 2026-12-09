
document.addEventListener("DOMContentLoaded", () => {

  const contactForm = document.getElementById("contactForm");

  if (!contactForm) return;

  const contactSuccess = document.getElementById("contactSuccess");

  function validateContactField(field) {

    const errorElement =
      field.parentElement.querySelector(".field-error");

    let error = "";

    if (!field.value.trim()) {
      error = "This field is required.";
    } else if (
      field.id === "contactName" &&
      field.value.trim().length < 2
    ) {
      error = "Please enter your name.";
    } else if (
      field.id === "contactEmail" &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())
    ) {
      error = "Please enter a valid email address.";
    } else if (
      field.id === "contactMessage" &&
      field.value.trim().length < 10
    ) {
      error = "Please enter at least 10 characters.";
    }

    errorElement.textContent = error;

    field.classList.toggle("invalid-field", Boolean(error));

    return !error;
  }

  contactForm.querySelectorAll("input, select, textarea")
    .forEach(field => {

      field.addEventListener("input", () => {
        validateContactField(field);
      });

      field.addEventListener("change", () => {
        validateContactField(field);
      });

    });

  contactForm.addEventListener("submit", event => {

    event.preventDefault();

    const fields = contactForm.querySelectorAll(
      "input, select, textarea"
    );

    let isValid = true;

    fields.forEach(field => {
      if (!validateContactField(field)) {
        isValid = false;
      }
    });

    if (!isValid) {

      const firstInvalid =
        contactForm.querySelector(".invalid-field");

      if (firstInvalid) firstInvalid.focus();

      return;
    }

    contactForm.reset();

    fields.forEach(field => {
      field.classList.remove("invalid-field");

      const errorElement =
        field.parentElement.querySelector(".field-error");

      if (errorElement) errorElement.textContent = "";
    });

    contactSuccess.hidden = false;

    contactSuccess.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });

  });

});
