/* FAMILY FEAST — Complete Website Application */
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
  let activeCategory = "All";

  document.querySelectorAll(".year").forEach(el => {
    el.textContent = new Date().getFullYear();
  });

  /* STATUS AND AUTHENTICATION */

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
      reset || recovery ? "ACCOUNT RECOVERY" :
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

  /* FOOD-TO-LOGO ANIMATION */

  function resetFoodAnimation() {
    const stage = $("foodLogoStage");

    if (!stage) return;

    const freshStage = stage.cloneNode(true);
    stage.replaceWith(freshStage);
  }

  function hideIntro() {
    intro.classList.add("finished");
  }

  function showWelcome(name) {
    resetFoodAnimation();

    intro.classList.remove("finished");
    intro.classList.add("welcome-mode");

    $("motionMessage").textContent =
      "Welcome to Family Feast, " + name + "!";

    window.setTimeout(() => {
      intro.classList.add("finished");
      intro.classList.remove("welcome-mode");
    }, 3300);
  }

  window.setTimeout(hideIntro, 5600);

  function showApp(user, withWelcome = false) {
    authScreen.hidden = true;
    appScreen.hidden = false;

    $("welcomeUser").textContent = "Hi, " + displayName(user);

    if (withWelcome) {
      showWelcome(displayName(user));
    }
  }

  /* SIGN-IN FORM */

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
        const { error } = await db.auth.resetPasswordForEmail(email, {
          redirectTo: location.origin + "/?reset=1"
        });

        if (error) throw error;

        setStatus("Password reset link sent. Check your email.");

      } else if (authMode === "recovery") {
        const { error } = await db.auth.updateUser({ password });

        if (error) throw error;

        setStatus("Password updated successfully. You can now sign in.");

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

  /* GOOGLE SIGN-IN */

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
      setStatus(
        error.message || "Google sign-in could not start.",
        true
      );
    }
  });

  /* LOGOUT */

  $("logoutButton").addEventListener("click", async () => {
    const { error } = await db.auth.signOut();

    if (error) {
      showToast(error.message);
      return;
    }

    appScreen.hidden = true;
    authScreen.hidden = false;
    setMode("login");
  });

  /* RESTORE SESSION */

  db.auth.getSession().then(({ data, error }) => {
    if (error) console.error(error);

    if (data.session) {
      const welcome =
        new URLSearchParams(location.search).get("welcome") === "1";

      showApp(data.session.user, welcome);

      if (welcome) {
        history.replaceState({}, document.title, location.pathname);
      } else {
        hideIntro();
      }
    }
  });

  db.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") {
      setMode("recovery");
      setStatus("Choose a new password below.");
    }

    if (event === "SIGNED_OUT") {
      appScreen.hidden = true;
      authScreen.hidden = false;
    }
  });

  /* NOTIFICATIONS */

  function showToast(message) {
    const el = $("toast");

    el.textContent = message;
    el.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      el.classList.remove("show");
    }, 2600);
  }

  /* BASKET */

  function money(value) {
    return "₦" + Number(value).toLocaleString("en-NG");
  }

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
            <button data-change="-1" data-index="${index}">−</button>
            <b>${item.qty}</b>
            <button data-change="1" data-index="${index}">+</button>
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

  /* BASKET DRAWER */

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

  /* MENU FILTERS AND LIVE FOOD SEARCH */

  const foodSearch = $("foodSearch");
  const mealCards = document.querySelectorAll(".meal");
  const categoryButtons = document.querySelectorAll(".categories button");

  function filterMeals() {
    const searchTerm = foodSearch
      ? foodSearch.value.trim().toLowerCase()
      : "";

    mealCards.forEach(card => {
      const category = card.dataset.category || "";
      const name = card.querySelector("h3")?.textContent || "";
      const description = card.querySelector("p")?.textContent || "";

      const matchesCategory =
        activeCategory === "All" ||
        category === activeCategory;

      const matchesSearch =
        name.toLowerCase().includes(searchTerm) ||
        description.toLowerCase().includes(searchTerm) ||
        category.toLowerCase().includes(searchTerm);

      card.hidden = !(matchesCategory && matchesSearch);
    });
  }

  categoryButtons.forEach(button => {
    button.addEventListener("click", () => {
      categoryButtons.forEach(item => {
        item.classList.remove("active");
      });

      button.classList.add("active");
      activeCategory = button.dataset.category;

      filterMeals();
    });
  });

  if (foodSearch) {
    foodSearch.addEventListener("input", filterMeals);
  }

  /* MOBILE NAVIGATION */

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
