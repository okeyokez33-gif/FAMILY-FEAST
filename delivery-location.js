/* ==========================================
   FAMILY FEAST — DELIVERY LOCATION SYSTEM
   Version 1.0
========================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "familyFeastDeliveryLocation";

  const states = [
    "Abia", "Adamawa", "Akwa Ibom", "Anambra",
    "Bauchi", "Bayelsa", "Benue", "Borno",
    "Cross River", "Delta", "Ebonyi", "Edo",
    "Ekiti", "Enugu", "FCT Abuja", "Gombe",
    "Imo", "Jigawa", "Kaduna", "Kano",
    "Katsina", "Kebbi", "Kogi", "Kwara",
    "Lagos", "Nasarawa", "Niger", "Ogun",
    "Ondo", "Osun", "Oyo", "Plateau",
    "Rivers", "Sokoto", "Taraba", "Yobe",
    "Zamfara"
  ];

  const style = document.createElement("style");

  style.textContent = `
    .ff-location-bar {
      background: #f5f8f2;
      border-bottom: 1px solid #e8eee4;
      padding: 13px 6%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 15px;
      flex-wrap: wrap;
    }

    .ff-location-info {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }

    .ff-location-icon {
      width: 43px;
      height: 43px;
      background: #e4f1df;
      color: #237638;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-size: 21px;
      flex-shrink: 0;
    }

    .ff-location-copy small {
      display: block;
      color: #718071;
      font-size: 11px;
      margin-bottom: 3px;
    }

    .ff-location-copy strong {
      color: #173e25;
      font-size: 13px;
      display: block;
      max-width: 240px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .ff-location-change {
      border: 0;
      background: #187a36;
      color: white;
      border-radius: 8px;
      padding: 12px 19px;
      font-weight: 700;
      cursor: pointer;
      font-size: 12px;
    }

    .ff-location-change:hover {
      background: #105e29;
    }

    .ff-location-modal {
      position: fixed;
      inset: 0;
      z-index: 99999;
      background: rgba(0,0,0,.58);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 18px;
    }

    .ff-location-modal.open {
      display: flex;
    }

    .ff-location-card {
      width: 100%;
      max-width: 480px;
      background: white;
      border-radius: 19px;
      padding: 27px;
      box-shadow: 0 20px 70px rgba(0,0,0,.2);
      max-height: 90vh;
      overflow-y: auto;
    }

    .ff-location-card h2 {
      color: #173e25;
      font-size: 25px;
      margin: 0 0 8px;
    }

    .ff-location-card > p {
      color: #788278;
      font-size: 13px;
      line-height: 1.6;
      margin-bottom: 22px;
    }

    .ff-location-field {
      margin-bottom: 15px;
    }

    .ff-location-field label {
      display: block;
      color: #263b2a;
      font-size: 12px;
      font-weight: 700;
      margin-bottom: 7px;
    }

    .ff-location-field input,
    .ff-location-field select {
      width: 100%;
      height: 47px;
      padding: 0 13px;
      border: 1px solid #dfe7dc;
      border-radius: 9px;
      outline: none;
      background: white;
      color: #243b29;
      font-size: 13px;
    }

    .ff-location-field input:focus,
    .ff-location-field select:focus {
      border-color: #21823c;
      box-shadow: 0 0 0 3px rgba(33,130,60,.09);
    }

    .ff-gps-button {
      width: 100%;
      height: 48px;
      border: 1px solid #20823b;
      border-radius: 9px;
      background: #f0f8ed;
      color: #187435;
      font-weight: 700;
      cursor: pointer;
      margin: 3px 0 19px;
    }

    .ff-gps-button:hover {
      background: #e2f1dc;
    }

    .ff-location-save {
      width: 100%;
      height: 50px;
      border: 0;
      border-radius: 9px;
      background: #ed7b28;
      color: white;
      font-weight: 800;
      font-size: 14px;
      cursor: pointer;
    }

    .ff-location-save:hover {
      background: #d96818;
    }

    .ff-location-close {
      float: right;
      border: 0;
      background: #f1f3ef;
      color: #354536;
      width: 33px;
      height: 33px;
      border-radius: 50%;
      font-size: 20px;
      cursor: pointer;
    }

    .ff-location-status {
      font-size: 12px;
      line-height: 1.5;
      color: #647464;
      margin: 10px 0 0;
    }

    @media(max-width:600px) {
      .ff-location-bar {
        padding: 12px 5%;
      }

      .ff-location-change {
        padding: 10px 13px;
        font-size: 11px;
      }

      .ff-location-copy strong {
        max-width: 170px;
        font-size: 11px;
      }

      .ff-location-card {
        padding: 22px 18px;
      }
    }
  `;

  document.head.appendChild(style);

  const header = document.querySelector(".header");

  if (!header) {
    console.error("Family Feast header was not found.");
    return;
  }

  const locationBar = document.createElement("section");

  locationBar.className = "ff-location-bar";

  locationBar.innerHTML = `
    <div class="ff-location-info">
      <div class="ff-location-icon">⌖</div>

      <div class="ff-location-copy">
        <small>DELIVERING TO</small>
        <strong id="ffCurrentLocation">
          Choose your delivery location
        </strong>
      </div>
    </div>

    <button class="ff-location-change" id="ffOpenLocation">
      Set location
    </button>
  `;

  header.insertAdjacentElement("afterend", locationBar);

  const modal = document.createElement("div");

  modal.className = "ff-location-modal";

  modal.innerHTML = `
    <div class="ff-location-card">

      <button class="ff-location-close"
        id="ffCloseLocation">×</button>

      <h2>Where should we deliver?</h2>

      <p>
        Enter your delivery address so Family Feast
        can check delivery availability.
      </p>

      <button class="ff-gps-button" id="ffUseGPS">
        ⌖ Use my current GPS location
      </button>

      <form id="ffLocationForm">

        <div class="ff-location-field">
          <label for="ffState">State</label>
          <select id="ffState" required>
            <option value="">Select your state</option>
            ${states.map(state =>
              `<option value="${state}">${state}</option>`
            ).join("")}
          </select>
        </div>

        <div class="ff-location-field">
          <label for="ffCity">City / Town</label>
          <input id="ffCity"
            type="text"
            placeholder="Enter your city or town"
            required>
        </div>

        <div class="ff-location-field">
          <label for="ffAddress">Street / Full delivery address</label>
          <input id="ffAddress"
            type="text"
            placeholder="House number, street, landmark..."
            required>
        </div>

        <p class="ff-location-status" id="ffLocationStatus">
          You can enter your address manually or use GPS.
        </p>

        <button type="submit" class="ff-location-save">
          Confirm delivery location
        </button>

      </form>
    </div>
  `;

  document.body.appendChild(modal);

  const $ = id => document.getElementById(id);

  let coordinates = null;

  function loadSavedLocation() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "null"
      );

      if (!saved) return;

      $("ffCurrentLocation").textContent =
        saved.city + ", " + saved.state;

      $("ffState").value = saved.state;
      $("ffCity").value = saved.city;
      $("ffAddress").value = saved.address;

      coordinates = saved.coordinates || null;

    } catch (error) {
      console.error("Could not load saved location.", error);
    }
  }

  function openModal() {
    modal.classList.add("open");
  }

  function closeModal() {
    modal.classList.remove("open");
  }

  $("ffOpenLocation").addEventListener("click", openModal);

  $("ffCloseLocation").addEventListener("click", closeModal);

  modal.addEventListener("click", event => {
    if (event.target === modal) closeModal();
  });

  $("ffUseGPS").addEventListener("click", () => {

    const status = $("ffLocationStatus");

    if (!navigator.geolocation) {
      status.textContent =
        "GPS is not supported by this browser. Enter your address manually.";
      return;
    }

    status.textContent = "Finding your current location...";

    navigator.geolocation.getCurrentPosition(
      position => {

        coordinates = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };

        status.textContent =
          "GPS location captured. Please complete your state, city and street address.";

        $("ffUseGPS").textContent = "✓ GPS location captured";

      },

      error => {

        coordinates = null;

        const messages = {
          1: "Location permission was denied. Please allow location access or enter your address manually.",
          2: "Your location could not be determined. Please try again or enter your address.",
          3: "Location request timed out. Please try again."
        };

        status.textContent =
          messages[error.code] ||
          "Unable to get your location. Enter your address manually.";

      },

      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  });

  $("ffLocationForm").addEventListener("submit", event => {

    event.preventDefault();

    const state = $("ffState").value;
    const city = $("ffCity").value.trim();
    const address = $("ffAddress").value.trim();

    if (!state || !city || !address) {
      $("ffLocationStatus").textContent =
        "Please complete all delivery address fields.";
      return;
    }

    const location = {
      country: "Nigeria",
      state,
      city,
      address,
      coordinates,
      updatedAt: new Date().toISOString()
    };

    try {

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(location)
      );

    } catch (error) {

      $("ffLocationStatus").textContent =
        "Could not save your location on this device.";
      return;

    }

    $("ffCurrentLocation").textContent =
      city + ", " + state;

    closeModal();

    document.dispatchEvent(
      new CustomEvent("familyFeastLocationUpdated", {
        detail: location
      })
    );

  });

  loadSavedLocation();

})();
