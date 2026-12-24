(() => {
  "use strict";

  const SUPABASE_URL = "https://bwgtquozqfdghqaoittn.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_k9FmOmLoywAJRAF3GDqJmA_eNEmlfDx";

  const { createClient } = window.supabase || {};

  if (!createClient) {
    console.error("Supabase library did not load.");
    return;
  }

  const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const $ = id => document.getElementById(id);

  const authScreen = $("authScreen");
  const appScreen = $("appScreen");
  const intro = $("motionIntro");
  const form = $("authForm");
  const status = $("authStatus");
  const submit = $("authSubmit");

  let authMode = "login";
  let basket = [];
  let toastTimer;
  let introTimer;

  document.querySelectorAll(".year").forEach(el => {
    el.textContent = new Date().getFullYear();
  });

  function setStatus(message = "", isError = false) {
    status.textContent = message;
    status.classList.toggle("error", isError);
  }

  function setBusy(busy) {
    submit.disabled = busy;
    submit.textContent = busy
      ? "Please wait…"
      : authMode === "signup"
        ? "Create account →"
        : authMode === "reset"
          ? "Send reset link →"
          : authMode === "recovery"
            ? "Update password →"
            : "Sign in →";
  }

  function setMode(mode) {
    authMode = mode;

    const signup = mode === "signup";
    const reset = mode === "reset";
    const recovery = mode === "recovery";

    $("nameField").hidden = !signup;
    $("passwordField").hidden = reset;
    $("password").required = !reset;

    $("authOptions").hidden = signup || reset || recovery;
    $("email").closest(".field").hidden = recovery;

    $("socialDivider").hidden = reset || recovery;
    $("googleSignIn").hidden = reset || recovery;

    $("authTitle").textContent =
      signup ? "Create account" :
      reset ? "Reset password" :
      recovery ? "Choose a new password" :
      "Sign in";

    $("authEyebrow").textContent =
      signup ? "JOIN OUR TABLE" :
      (reset || recovery) ? "ACCOUNT RECOVERY" :
      "WELCOME BACK";

    $("authDescription").textContent =
      signup ? "Create an account to enjoy Family Feast." :
      reset ? "Enter your email and we'll send you a password reset link." :
      recovery ? "Create a new password for your account." :
      "Sign in to discover your next favourite meal.";

    $("authSwitchText").hidden = reset || recovery;

    $("authSwitchText").innerHTML = signup
      ? 'Already have an account? <button type="button" id="switchAuth">Sign in</button>'
      : 'New to Family Feast? <button type="button" id="switchAuth">Create an account</button>';

    $("switchAuth").addEventListener("click", () => {
      setMode(signup ? "login" : "signup");
    });

    setStatus();
    setBusy(false);
  }

  $("switchAuth").addEventListener("click", () => setMode("signup"));
  $("forgotPassword").addEventListener("click", () => setMode("reset"));

  function displayName(user) {
    const meta = user?.user_metadata || {};

    return meta.full_name ||
      meta.name ||
      (user?.email ? user.email.split("@")[0] : "there");
  }

  function hideIntro() {
    if (intro) intro.classList.add("finished");
  }

  function showWelcome(name) {
    clearTimeout(introTimer);

    const message = $("motionMessage");
    if (message) {
      message.textContent = "Welcome to Family Feast, " + name + "!";
    }

    intro.classList.remove("finished");

    if (typeof window.playFamilyFeastIntro === "function") {
      window.playFamilyFeastIntro();
    } else {
      introTimer = window.setTimeout(hideIntro, 7600);
    }
  }

  function showApp(user, withWelcome = false) {
    authScreen.hidden = true;
    appScreen.hidden = false;

    $("welcomeUser").textContent = "Hi, " + displayName(user);

    if (withWelcome) {
      showWelcome(displayName(user));
    } else {
      hideIntro();
    }
  }

  // First visit: allow the complete scooter animation to finish.
  introTimer = window.setTimeout(hideIntro, 7600);

  // Authentication form.
  form.addEventListener("submit", async event => {
    event.preventDefault();

    setStatus();
    setBusy(true);

    const email = $("email").value.trim();
    const password = $("password").value;

    try {
      if (authMode === "signup") {
        const fullName = $("fullName").value.trim();

        if (!fullName) {
          throw new Error("Please enter your name.");
        }

        const { data, error } = await db.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: location.origin
          }
        });

        if (error) throw error;

        if (data.session && data.user) {
          showApp(data.user, true);
        } else {
          setStatus(
            "Account created. Please check your email to confirm your address, then sign in."
          );
        }

      } else if (authMode === "reset") {
        const { error } = await db.auth.resetPasswordForEmail(
          email,
          {
            redirectTo: location.origin + "/?reset=1"
          }
        );

        if (error) throw error;

        setStatus("Password reset link sent. Check your email.");

      } else if (authMode === "recovery") {
        if (password.length < 6) {
          throw new Error("Your new password must contain at least 6 characters.");
        }

        const { error } = await db.auth.updateUser({ password });

        if (error) throw error;

        setStatus("Password updated successfully. Please sign in.");

        await db.auth.signOut();
        setMode("login");

      } else {
        const { data, error } = await db.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;

        showApp(data.user, true);
      }

    } catch (error) {
      setStatus(
        error.message || "Something went wrong. Please try again.",
        true
      );

    } finally {
      setBusy(false);
    }
  });

  // Google authentication.
  $("googleSignIn").addEventListener("click", async () => {
    setStatus();

    try {
      const { error } = await db.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: location.origin + "/?welcome=1"
        }
      });

      if (error) throw error;

    } catch (error) {
      setStatus(error.message || "Google sign-in could not start.", true);
    }
  });

  // Logout.
  $("logoutButton").addEventListener("click", async () => {
    const { error } = await db.auth.signOut();

    if (error) {
      showToast(error.message);
      return;
    }

    appScreen.hidden = true;
    authScreen.hidden = false;
    setMode("login");
    hideIntro();
  });

  // Restore existing login and handle password recovery.
  db.auth.getSession().then(({ data, error }) => {
    if (error) {
      console.error(error);
      return;
    }

    const recoveryLink =
      new URLSearchParams(location.search).get("reset") === "1";

    if (recoveryLink && data.session) {
      authScreen.hidden = false;
      appScreen.hidden = true;
      setMode("recovery");
      setStatus("Choose a new password below.");

      history.replaceState({}, document.title, location.pathname);
      hideIntro();
      return;
    }

    if (data.session) {
      const welcome =
        new URLSearchParams(location.search).get("welcome") === "1";

      showApp(data.session.user, welcome);

      if (welcome) {
        history.replaceState({}, document.title, location.pathname);
      }
    }
  });

  db.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") {
      authScreen.hidden = false;
      appScreen.hidden = true;

      setMode("recovery");
      setStatus("Choose a new password below.");
      hideIntro();
    }

    if (event === "SIGNED_OUT") {
      appScreen.hidden = true;
      authScreen.hidden = false;
    }
  });

  // Notifications.
  function showToast(message) {
    const el = $("toast");

    el.textContent = message;
    el.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = window.setTimeout(() => {
      el.classList.remove("show");
    }, 2600);
  }

  // Currency.
  function money(value) {
    return "₦" + Number(value).toLocaleString("en-NG");
  }

  // Basket.
  function renderBasket() {
    $("cartCount").textContent = basket.reduce(
      (total, item) => total + item.qty,
      0
    );

    $("cartTotal").textContent = money(
      basket.reduce(
        (total, item) => total + item.price * item.qty,
        0
      )
    );

    $("cartItems").innerHTML = basket.length
      ? basket.map((item, index) => `
          <div class="cart-line">
            <div>
              <b>${item.name}</b>
              <small>${money(item.price)} each</small>
            </div>
            <div class="qty">
              <button data-change="-1" data-index="${index}" aria-label="Decrease">−</button>
              <b>${item.qty}</b>
              <button data-change="1" data-index="${index}" aria-label="Increase">+</button>
            </div>
          </div>
        `).join("")
      : "<p>Your basket is waiting for something delicious.</p>";
  }

  document.querySelectorAll(".food-image button").forEach(button => {
    button.addEventListener("click", () => {
      const name = button.dataset.name;
      const price = Number(button.dataset.price);

      const existing = basket.find(item => item.name === name);

      if (existing) {
        existing.qty++;
      } else {
        basket.push({ name, price, qty: 1 });
      }

      renderBasket();
      showToast(name + " added to your basket.");
    });
  });

  $("cartItems").addEventListener("click", event => {
    const button = event.target.closest("button[data-index]");

    if (!button) return;

    const index = Number(button.dataset.index);
    const item = basket[index];

    item.qty += Number(button.dataset.change);

    if (item.qty <= 0) {
      basket.splice(index, 1);
    }

    renderBasket();
  });

  function openBasket() {
    $("drawer").classList.add("open");
  }

  function closeBasket() {
    $("drawer").classList.remove("open");
  }

  $("cartOpen").addEventListener("click", openBasket);
  $("cartClose").addEventListener("click", closeBasket);
  $("drawerClose").addEventListener("click", closeBasket);

  $("checkout").addEventListener("click", () => {
    showToast("Online checkout will be connected in the next stage.");
  });

  // Food category filtering.
  document.querySelectorAll(".categories button").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".categories button").forEach(item => {
        item.classList.remove("active");
      });

      button.classList.add("active");

      document.querySelectorAll(".meal").forEach(card => {
        card.hidden =
          button.dataset.category !== "All" &&
          card.dataset.category !== button.dataset.category;
      });
    });
  });

  // Mobile navigation.
  $("menuToggle").addEventListener("click", () => {
    $("mainNav").classList.toggle("mobile-open");
  });

  document.querySelectorAll("#mainNav a").forEach(link => {
    link.addEventListener("click", () => {
      $("mainNav").classList.remove("mobile-open");
    });
  });

  renderBasket();

})();
