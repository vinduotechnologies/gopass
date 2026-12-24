const loginMethod = document.getElementById("loginMethod");
const identifier = document.getElementById("identifier");
const identifierLabel = document.getElementById("identifierLabel");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

loginMethod.addEventListener("change", () => {
  if (loginMethod.value === "gemid") {
    identifierLabel.textContent = "GEM-ID Codex";
    identifier.placeholder = "GEM-ID Codex eingeben";
    identifier.type = "text";
  } else {
    identifierLabel.textContent = "E-Mail-Adresse";
    identifier.placeholder = "E-Mail-Adresse eingeben";
    identifier.type = "email";
  }

  identifier.value = "";
  loginMessage.textContent = "";
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  loginMessage.textContent =
    "Die GOPASS! Anmeldung ist noch nicht mit dem staatlichen Authentifizierungssystem verbunden.";
});
