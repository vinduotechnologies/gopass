import { auth, db } from "./firebase.js";
import {
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {
  doc,
  getDocFromServer
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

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
    const citizenRef = doc(db, "citizens", credential.user.uid);
    const citizenSnapshot = await getDocFromServer(citizenRef);

    if (!citizenSnapshot.exists()) {
      console.error("GOPASS citizen document not found", {
        projectId: db.app.options.projectId,
        authUid: credential.user.uid,
        documentPath: citizenRef.path
      });
      const projectId = db.app.options.projectId;
      const authUid = credential.user.uid;
      await signOut(auth);
      loginMessage.textContent =
        `Diagnose: Bürgerdokument nicht gefunden. Projekt: ${projectId} | UID: ${authUid} | Pfad: citizens/${authUid}`;
      return;
    }

    const citizen = citizenSnapshot.data();
    const hasCitizenFlag = citizen.gemCitizen === true;
    const hasApprovedStatus = citizen.status === "approved";

    if (!hasCitizenFlag || !hasApprovedStatus) {
      console.error("GOPASS citizen authorization mismatch", {
        gemCitizenIsBooleanTrue: hasCitizenFlag,
        statusIsApproved: hasApprovedStatus,
        availableFieldNames: Object.keys(citizen)
      });
      await signOut(auth);
      const fieldNames = Object.keys(citizen).join(", ") || "(keine Felder)";
      loginMessage.textContent =
        `Bürgerdokument gefunden, aber Freigabe nicht bestätigt. Felder im Dokument: ${fieldNames}. gemCitizen: Typ ${typeof citizen.gemCitizen}, Wert ${String(citizen.gemCitizen)}, Prüfung ${hasCitizenFlag ? "OK" : "FEHLER"}. status: Typ ${typeof citizen.status}, Prüfung ${hasApprovedStatus ? "OK" : "FEHLER"}.`;
      return;
    }

    loginMessage.textContent =
      "Bürgerfreigabe bestätigt. Du bist angemeldet. Der geschützte GOPASS!-Bereich wird als Nächstes eingerichtet.";
  } catch (error) {
    const messages = {
      "auth/invalid-credential": "E-Mail-Adresse oder Passwort ist falsch.",
      "auth/user-disabled": "Dieses Konto wurde durch die Administration deaktiviert.",
      "auth/too-many-requests": "Zu viele Versuche. Bitte warte kurz und versuche es erneut.",
      "permission-denied": "Die Bürgerfreigabe konnte nicht geprüft werden. Bitte versuche es später erneut."
    };

    loginMessage.textContent =
      messages[error.code] || "Anmeldung derzeit nicht möglich. Bitte versuche es später erneut.";
  }
});
