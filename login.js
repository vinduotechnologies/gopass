import { auth } from "./firebase.js";
import {
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

const loginMethod = document.getElementById("loginMethod");
const identifier = document.getElementById("identifier");
const identifierLabel = document.getElementById("identifierLabel");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const passwordInput = document.getElementById("password");

loginMethod.addEventListener("change", () => {
  const isGemId = loginMethod.value === "gemid";

  identifierLabel.textContent = isGemId ? "GEM-ID Codex" : "E-Mail-Adresse";
  identifier.placeholder = isGemId
    ? "GEM-ID Codex eingeben"
    : "E-Mail-Adresse eingeben";
  identifier.type = isGemId ? "text" : "email";
  identifier.autocomplete = "username";
  identifier.value = "";
  loginMessage.textContent = "";
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  loginMessage.textContent = "";

  if (loginMethod.value === "gemid") {
    loginMessage.textContent =
      "Die GEM-ID-Anmeldung ist noch nicht verfügbar. Bitte verwende vorerst deine registrierte E-Mail-Adresse.";
    return;
  }

  const email = identifier.value.trim();
  const password = passwordInput.value;

  loginMessage.textContent = "Anmeldung läuft ...";

  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);

    // Until the server-side GEM citizen authorization check is connected,
    // do not grant access to any protected citizen data or dashboard.
    await signOut(auth);

    loginMessage.textContent =
      "Die Zugangsdaten wurden bestätigt. Die staatliche Bürgerfreigabe ist noch nicht eingerichtet; deshalb wurde keine Sitzung geöffnet.";
  } catch (error) {
    const messages = {
      "auth/invalid-credential": "E-Mail-Adresse oder Passwort ist falsch.",
      "auth/user-disabled": "Dieses Konto wurde durch die Administration deaktiviert.",
      "auth/too-many-requests": "Zu viele Versuche. Bitte warte kurz und versuche es erneut."
    };

    loginMessage.textContent =
      messages[error.code] || "Anmeldung derzeit nicht möglich. Bitte versuche es später erneut.";
  }
});
