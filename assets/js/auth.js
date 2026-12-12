/* StayHome GH — browser-local accounts (static test version).
   Sign-up saves the account in localStorage with a SHA-256 hash of
   the password (via crypto.subtle); the plain password is never
   stored or sent anywhere. Log-in checks the hash and sets a
   session. Accounts live only in this browser. */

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
}
function shghValidEmail(e) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
}
function shghWelcome(msg) {
  try { sessionStorage.setItem("stayhome-gh-welcome", msg); } catch (e) {}
}

document.addEventListener("DOMContentLoaded", function () {
  var acc = typeof shghCurrentAccount === "function" ? shghCurrentAccount() : null;
  var roleLabel = function (r) {
    return r === "agent" ? "Agent" : r === "landlord" ? "Landlord" : "Renter";
  };

  /* already signed in note */
  var already = document.getElementById("alreadyNote");
  if (already && acc) {
    var isLogin = !!document.getElementById("liForm");
    already.innerHTML = isLogin
      ? "You are already logged in as " + shghEsc(acc.name) + " (" + roleLabel(acc.role) + "). "
        + '<a href="dashboard.html" style="font-weight:900;color:var(--accent)">Go to your dashboard</a>'
        + " — or log in below as someone else."
      : "You already have an account as " + shghEsc(acc.name) + " (" + roleLabel(acc.role) + "). "
        + "Changing anything here updates that account.";
    already.hidden = false;
  }

  /* Google placeholder — honest message only, never signs anyone in */
  var googleBtn = document.getElementById("googleContinue");
  var googleMessage = document.getElementById("googleMessage");
  if (googleBtn && googleMessage) googleBtn.addEventListener("click", function () {
    googleMessage.hidden = false;
  });

  /* log in: email form collapsed behind Continue with email */
  var continueBtn = document.getElementById("emailContinue");
  var emailWrap = document.getElementById("emailFormWrap");
  var lastBadge = document.getElementById("lastUsedBadge");
  try {
    if (lastBadge && localStorage.getItem(SHGH_LAST_METHOD_KEY) === "email") lastBadge.hidden = false;
  } catch (e) {}
  if (continueBtn && emailWrap) continueBtn.addEventListener("click", function () {
    emailWrap.hidden = false;
    continueBtn.parentElement.hidden = true;
    var emailInput = document.getElementById("liEmail");
    if (emailInput) emailInput.focus();
  });

  /* show / hide password */
  document.querySelectorAll("[data-pw-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var inputs = btn.getAttribute("data-pw-toggle").split(",")
        .map(function (id) { return document.getElementById(id.trim()); })
        .filter(Boolean);
      var show = inputs.length && inputs[0].type === "password";
      inputs.forEach(function (input) { input.type = show ? "text" : "password"; });
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
      btn.setAttribute("aria-pressed", show ? "true" : "false");
      btn.innerHTML = shghIcon(show ? "eyeOff" : "eye", 18);
    });
  });

  /* sign-up role cards */
  var selectedRole = "renter";
  var roleBtns = document.querySelectorAll("[data-role-card]");
  var setRole = function (role) {
    selectedRole = role;
    roleBtns.forEach(function (b) {
      var on = b.getAttribute("data-role-card") === role;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      var check = b.querySelector(".role-check");
      if (check) check.hidden = !on;
    });
  };
  roleBtns.forEach(function (b) {
    b.addEventListener("click", function () { setRole(b.getAttribute("data-role-card")); });
  });
  var wanted = new URLSearchParams(window.location.search).get("role");
  if (wanted && ["renter", "landlord", "agent"].indexOf(wanted) !== -1) setRole(wanted);
  else if (acc) setRole(acc.role || "renter");

  var su = document.getElementById("suForm");
  if (su) {
    if (acc) {
      document.getElementById("suName").value = acc.name || "";
      document.getElementById("suEmail").value = acc.email || "";
      document.getElementById("suRegion").value = acc.region || "";
      document.getElementById("suCity").value = acc.city || "";
      var submitLabel = document.getElementById("suSubmitLabel");
      if (submitLabel) submitLabel.textContent = "Save and open my dashboard";
    }
    su.addEventListener("submit", async function (e) {
      e.preventDefault();
      var name = document.getElementById("suName").value.trim();
      var email = document.getElementById("suEmail").value.trim().toLowerCase();
      var pass = document.getElementById("suPass").value;
      var pass2 = document.getElementById("suPass2").value;
      var region = document.getElementById("suRegion").value;
      var city = document.getElementById("suCity").value.trim();
      if (name.length < 2) return shghShowError("Enter your name.");
      if (!shghValidEmail(email)) return shghShowError("Enter a valid email address.");
      if (!acc && pass.length < 8) return shghShowError("Choose a password of 8 or more characters.");
      if (pass && pass.length < 8) return shghShowError("Choose a password of 8 or more characters.");
      if (pass !== pass2) return shghShowError("The two passwords don't match.");
      if (!region) return shghShowError("Select your region.");
      if (!city) return shghShowError("Enter your city or town.");
      var accounts = shghLoadAccounts();
      if (accounts[email] && (!acc || acc.email !== email)) {
        return shghShowError('An account with this email already exists in this browser. <a href="login.html">Log in instead</a>.');
      }
      if (acc && acc.email === email) {
        accounts[email].name = name;
        accounts[email].role = selectedRole;
        accounts[email].region = region;
        accounts[email].city = city;
        if (pass) accounts[email].passHash = await shghHashPassword(pass);
        shghSaveAccounts(accounts);
        var prof = shghGetProfile(email);
        if (prof) { prof.name = name; prof.role = selectedRole; prof.region = region; prof.city = city; shghSaveProfile(email, prof); }
        shghRememberMethod("email");
        shghWelcome("Saved. You are set up as " + (selectedRole === "agent" ? "an" : "a")
          + " " + roleLabel(selectedRole).toLowerCase() + ".");
        window.location.href = "dashboard.html";
        return;
      }
      var hash = await shghHashPassword(pass);
      accounts[email] = { name: name, email: email, role: selectedRole, region: region, city: city, passHash: hash, createdAt: Date.now() };
      if (!shghSaveAccounts(accounts)) {
        return shghShowError("This browser would not save the account (storage is blocked). Please try another browser.");
      }
      shghSetSession(email);
      shghRememberMethod("email");
      shghWelcome("Welcome to StayHome GH, " + name.split(" ")[0] + ". You are set up as "
        + (selectedRole === "agent" ? "an" : "a") + " " + roleLabel(selectedRole).toLowerCase() + ".");
      window.location.href = "dashboard.html";
    });
  }

  var li = document.getElementById("liForm");
  if (li) li.addEventListener("submit", async function (e) {
    e.preventDefault();
    var email = document.getElementById("liEmail").value.trim().toLowerCase();
    var pass = document.getElementById("liPass").value;
    if (!shghValidEmail(email)) return shghShowError("Enter a valid email address.");
    if (!pass) return shghShowError("Enter your password.");
    var accounts = shghLoadAccounts();
    var account = accounts[email];
    if (!account) {
      return shghShowError('No account with this email exists in this browser yet. <a href="signup.html">Sign up to create one</a>.');
    }
    var hash = await shghHashPassword(pass);
    if (hash !== account.passHash) return shghShowError("Wrong password. Please try again.");
    shghSetSession(email);
    shghRememberMethod("email");
    shghWelcome("Welcome back, " + String(account.name || "").split(" ")[0]
      + ". You are logged in as " + (account.role === "agent" ? "an" : "a")
      + " " + roleLabel(account.role).toLowerCase() + ".");
    window.location.href = "dashboard.html";
  });
});
