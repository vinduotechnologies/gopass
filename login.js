import { auth, db } from "./firebase.js";
import { signInWithEmailAndPassword, sendPasswordResetEmail, signOut } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { doc, getDocFromServer } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const loginMethod = document.getElementById("loginMethod");
const identifier = document.getElementById("identifier");
const identifierLabel = document.getElementById("identifierLabel");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const passwordInput = document.getElementById("password");
const gemidLogin = document.getElementById("gemidLogin");
const forgotPassword = document.getElementById("forgotPassword");
gemidLogin.addEventListener("click", () => {
  const switchingToGemId = loginMethod.value !== "gemid";
  loginMethod.value = switchingToGemId ? "gemid" : "email";
  updateIdentifier();
  loginMessage.textContent = "";
  gemidLogin.textContent = switchingToGemId ? "Mit E-Mail-Adresse anmelden" : "Mit GEM-ID Codex anmelden";
  gemidLogin.setAttribute("aria-pressed", String(switchingToGemId));
  identifier.focus();
});
let language = "de";

const translations = {
  de: {
    eyebrow:"GEM CITIZEN ACCESS", title:"Willkommen zurück.",
    description:"",
    methodLabel:"Anmeldemethode", emailOption:"E-Mail-Adresse", gemidOption:"GEM-ID Codex",
    emailLabel:"E-Mail-Adresse", gemidLabel:"GEM-ID Codex",
    emailPlaceholder:"E-Mail-Adresse eingeben", gemidPlaceholder:"GEM-ID Codex eingeben",
    passwordLabel:"Passwort", passwordPlaceholder:"Passwort eingeben", submit:"Anmelden",
    access:"Ausschließlich für registrierte GEM-Bürger.", back:"← Zurück zur Startseite",
    gemidUnavailable:"Die GEM-ID-Anmeldung ist noch nicht verfügbar. Bitte verwende vorerst deine registrierte E-Mail-Adresse.",
    loading:"Anmeldung läuft ...", notFound:"Das Bürgerdokument wurde unter der erwarteten Dokument-ID nicht gefunden.", firestoreReadError:"Firestore konnte das Bürgerdokument nicht lesen. Fehlercode",
    mismatch:"Die Bürgerfreigabe konnte nicht bestätigt werden. Bitte wende dich an die GEM Identity Administration.",
    success:"Bürgerfreigabe bestätigt. Du bist angemeldet. Der geschützte GOPASS!-Bereich wird als Nächstes eingerichtet.",
    resetPrompt:"Gib zuerst deine E-Mail-Adresse ein.", resetSending:"Reset-E-Mail wird gesendet ...", resetSent:"Falls ein Konto zu dieser Adresse gehört, wurde eine E-Mail zum Zurücksetzen versendet.", resetError:"Die Reset-E-Mail konnte nicht versendet werden. Bitte prüfe die Adresse.",
    invalid:"E-Mail-Adresse oder Passwort ist falsch.",
    disabled:"Dieses Konto wurde durch die Administration deaktiviert.",
    throttled:"Zu viele Versuche. Bitte warte kurz und versuche es erneut.",
    permission:"Die Bürgerfreigabe konnte nicht geprüft werden. Bitte versuche es später erneut.",
    generic:"Anmeldung derzeit nicht möglich. Bitte versuche es später erneut."
  },
  en: {
    eyebrow:"GEM CITIZEN ACCESS", title:"Welcome back.",
    description:"",
    methodLabel:"Sign-in method", emailOption:"Email address", gemidOption:"GEM-ID Codex",
    emailLabel:"Email address", gemidLabel:"GEM-ID Codex",
    emailPlaceholder:"Enter your email address", gemidPlaceholder:"Enter your GEM-ID Codex",
    passwordLabel:"Password", passwordPlaceholder:"Enter your password", submit:"Sign in",
    access:"Exclusively for registered GEM citizens.", back:"← Back to homepage",
    gemidUnavailable:"GEM-ID sign-in is not available yet. Please use your registered email address for now.",
    loading:"Signing in ...", notFound:"The citizen record was not found at the expected document ID.", firestoreReadError:"Firestore could not read the citizen record. Error code",
    mismatch:"Citizen authorization could not be confirmed. Please contact the GEM Identity Administration.",
    success:"Citizen authorization confirmed. You are signed in. The protected GOPASS! area will be set up next.",
    resetPrompt:"Enter your email address first.", resetSending:"Sending password reset email ...", resetSent:"If an account exists for this address, a password reset email has been sent.", resetError:"Could not send the reset email. Please check the address.",
    invalid:"The email address or password is incorrect.",
    disabled:"This account has been disabled by the administration.",
    throttled:"Too many attempts. Please wait a moment and try again.",
    permission:"Citizen authorization could not be checked. Please try again later.",
    generic:"Sign-in is currently unavailable. Please try again later."
  }
};
const t = key => translations[language][key] || translations.de[key] || key;

function applyLanguage(nextLanguage) {
  language = nextLanguage;
  document.documentElement.lang = language;
  document.title = language === "de" ? "Anmelden — GOPASS!" : "Sign in — GOPASS!";
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (translations[language][key]) el.textContent = t(key);
  });
  document.querySelectorAll(".language-button").forEach(button => {
    const active = button.dataset.lang === language;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  updateIdentifier();
  loginMessage.textContent = "";
}
document.querySelectorAll(".language-button").forEach(button => {
  button.addEventListener("click", () => applyLanguage(button.dataset.lang));
});

function updateIdentifier() {
  const isGemId = loginMethod.value === "gemid";
  identifierLabel.textContent = t(isGemId ? "gemidLabel" : "emailLabel");
  identifier.placeholder = t(isGemId ? "gemidPlaceholder" : "emailPlaceholder");
  identifier.type = isGemId ? "text" : "email";
  identifier.inputMode = isGemId ? "text" : "email";
  identifier.autocomplete = isGemId ? "off" : "username";
  identifier.removeAttribute("pattern");
  identifier.value = "";
  passwordInput.placeholder = t("passwordPlaceholder");
}
forgotPassword?.addEventListener("click", async () => {
  const email = identifier.value.trim();
  if (loginMethod.value !== "email" || !email) {
    loginMessage.textContent = t("resetPrompt");
    identifier.focus();
    return;
  }
  loginMessage.style.color = "rgba(237,248,255,.9)";
  loginMessage.textContent = t("resetSending");
  try {
    await sendPasswordResetEmail(auth, email);
    loginMessage.textContent = t("resetSent");
  } catch (error) {
    console.error("GOPASS password reset failed", error);
    loginMessage.textContent = t("resetError");
  }
});

loginMethod.addEventListener("change", () => {
  updateIdentifier();
  loginMessage.textContent = "";
});

loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  loginMessage.textContent = "";
  if (loginMethod.value === "gemid") {
    loginMessage.textContent = t("gemidUnavailable");
    return;
  }
  loginMessage.textContent = t("loading");
  try {
    const credential = await signInWithEmailAndPassword(auth, identifier.value.trim(), passwordInput.value);
    const citizenRef = doc(db, "citizens", credential.user.uid);
    let citizenSnapshot;
    try {
      citizenSnapshot = await getDocFromServer(citizenRef);
    } catch (firestoreError) {
      console.error("GOPASS Firestore citizen read failed", {
        code:firestoreError.code || "unknown", message:firestoreError.message || "No message",
        projectId:db.app.options.projectId, databaseId:"(default)", authUid:credential.user.uid,
        documentPath:citizenRef.path
      });
      await signOut(auth);
      loginMessage.style.color = "#ffb8b8";
      loginMessage.textContent = `${t("firestoreReadError")} ${firestoreError.code || "unknown"}`;
      return;
    }
    if (!citizenSnapshot.exists()) {
      console.error("GOPASS citizen document not found", { projectId:db.app.options.projectId, authUid:credential.user.uid, documentPath:citizenRef.path });
      await signOut(auth);
      loginMessage.textContent = `${t("notFound")} (Projekt: ${db.app.options.projectId} | Datenbank: (default) | Pfad: ${citizenRef.path} | UID: ${credential.user.uid})`;
      return;
    }
    const citizen = citizenSnapshot.data();
    const citizenFlagValue = citizen.gemCitizen ?? citizen.gemCitizens;
    const hasCitizenFlag = citizenFlagValue === true;
    const hasApprovedStatus = citizen.status === "approved";
    if (!hasCitizenFlag || !hasApprovedStatus) {
      console.error("GOPASS citizen authorization mismatch", {
        projectId:db.app.options.projectId, authUid:credential.user.uid, documentPath:citizenRef.path,
        gemCitizenValue:citizenFlagValue, gemCitizenType:typeof citizenFlagValue,
        statusValue:citizen.status, statusType:typeof citizen.status, availableFieldNames:Object.keys(citizen)
      });
      await signOut(auth);
      loginMessage.textContent = t("mismatch");
      return;
    }
    loginMessage.textContent = t("success");
    loginMessage.style.color = "#b9f4d0";
  } catch (error) {
    const keyByCode = {
      "auth/invalid-credential":"invalid", "auth/wrong-password":"invalid", "auth/user-not-found":"invalid", "auth/invalid-email":"invalid", "auth/invalid-login-credentials":"invalid", "auth/user-disabled":"disabled",
      "auth/too-many-requests":"throttled", "permission-denied":"permission"
    };
    loginMessage.style.color = "#ffb8b8";
    loginMessage.textContent = t(keyByCode[error.code] || "generic");
  }
});
