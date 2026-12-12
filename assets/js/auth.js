/* StayHome GH — browser-local accounts (test version).
   Sign-up saves the account in localStorage with a SHA-256 hash of
   the password (via crypto.subtle); the plain password is never
   stored or sent anywhere. Log-in checks the hash and sets a
   session. No network, no backend — everything runs in this browser. */

var SHGH_ACCOUNTS_KEY = "shgh_accounts_v1";
var SHGH_SESSION_KEY = "shgh_session_v1";
var SHGH_LAST_METHOD_KEY = "shgh_last_signin_method_v1";

function shghRememberMethod(method) {
  try { localStorage.setItem(SHGH_LAST_METHOD_KEY, method); } catch (e) {}
}

function shghLoadAccounts() {
  try {
    var raw = localStorage.getItem(SHGH_ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) { return {}; }
}

function shghSaveAccounts(obj) {
  try {
    localStorage.setItem(SHGH_ACCOUNTS_KEY, JSON.stringify(obj));
    return true;
  } catch (e) { return false; }
}

function shghSetSession(email) {
  try { localStorage.setItem(SHGH_SESSION_KEY, email); } catch (e) {}
}

async function shghHashPassword(pw) {
  if (window.crypto && crypto.subtle && crypto.subtle.digest) {
    var data = new TextEncoder().encode(pw);
    var buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf)).map(function (b) {
      return ("0" + b.toString(16)).slice(-2);
    }).join("");
  }
  /* Fallback for non-secure contexts (e.g. plain file:// in some
     browsers): a fast non-cryptographic hash, only so sign-up and
     log-in keep working while testing. Not a real password hash. */
  var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (var i = 0; i < pw.length; i++) {
    var ch = pw.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return "fb-" + (h2 >>> 0).toString(16) + (h1 >>> 0).toString(16);
}

function shghShowError(msgHtml) {
  var box = document.getElementById("authError");
  if (!box) return;
  box.innerHTML = msgHtml;
  box.hidden = false;
  box.scrollIntoView({ block: "nearest" });
}

function shghValidEmail(e) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
}

document.addEventListener("DOMContentLoaded", function () {
  var continueBtn = document.getElementById("emailContinue");
  var emailWrap = document.getElementById("emailFormWrap");
  var lastBadge = document.getElementById("lastUsedBadge");
  try {
    if (lastBadge && localStorage.getItem(SHGH_LAST_METHOD_KEY) === "email") lastBadge.hidden = false;
  } catch (e) {}
  if (continueBtn && emailWrap) continueBtn.addEventListener("click", function () {
    emailWrap.hidden = false;
    continueBtn.hidden = true;
    continueBtn.setAttribute("aria-expanded", "true");
    var emailInput = document.getElementById("liEmail");
    if (emailInput) emailInput.focus();
  });

  var googleBtn = document.getElementById("googleContinue");
  var googleMessage = document.getElementById("googleMessage");
  if (googleBtn && googleMessage) googleBtn.addEventListener("click", function () {
    googleMessage.hidden = false;
    googleMessage.scrollIntoView({ block: "nearest" });
  });

  var su = document.getElementById("suForm");
  if (su) su.addEventListener("submit", async function (e) {
    e.preventDefault();
    var name = document.getElementById("suName").value.trim();
    var email = document.getElementById("suEmail").value.trim().toLowerCase();
    var pass = document.getElementById("suPass").value;
    var pass2 = document.getElementById("suPass2").value;
    var roleEl = document.querySelector('input[name="role"]:checked');
    var role = roleEl ? roleEl.value : "renter";
    if (!name) return shghShowError("Please enter your full name.");
    if (!shghValidEmail(email)) return shghShowError("Please enter a valid email address.");
    if (pass.length < 8) return shghShowError("Your password needs to be 8 characters or more.");
    if (pass !== pass2) return shghShowError("The two passwords do not match. Please type them again.");
    var accounts = shghLoadAccounts();
    if (accounts[email]) {
      return shghShowError('An account with this email already exists in this browser. <a href="login.html">Log in instead</a>.');
    }
    var hash = await shghHashPassword(pass);
    accounts[email] = { name: name, email: email, role: role, passHash: hash, createdAt: Date.now() };
    if (!shghSaveAccounts(accounts)) {
      return shghShowError("This browser would not save the account (storage is blocked). Please try another browser.");
    }
    shghSetSession(email);
    shghRememberMethod("email");
    if (role === "agent" || role === "landlord") {
      window.location.href = "profile.html?setup=1";
    } else {
      window.location.href = "index.html";
    }
  });

  var li = document.getElementById("liForm");
  if (li) li.addEventListener("submit", async function (e) {
    e.preventDefault();
    var email = document.getElementById("liEmail").value.trim().toLowerCase();
    var pass = document.getElementById("liPass").value;
    if (!shghValidEmail(email)) return shghShowError("Please enter a valid email address.");
    var accounts = shghLoadAccounts();
    var acc = accounts[email];
    if (!acc) {
      return shghShowError('No account with this email exists in this browser yet. <a href="signup.html">Sign up to create one</a>.');
    }
    var hash = await shghHashPassword(pass);
    if (hash !== acc.passHash) return shghShowError("Wrong password. Please try again.");
    shghSetSession(email);
    shghRememberMethod("email");
    window.location.href = "index.html";
  });
});
