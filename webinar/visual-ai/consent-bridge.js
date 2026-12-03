(function () {
  if (window.__patternPulseConsentBridgeInitialized) return;
  window.__patternPulseConsentBridgeInitialized = true;

  // Cookie-Script is the only visible CMP. HubSpot documents this flag and
  // setHubSpotConsent for websites that distribute consent from a third party.
  window.disableHubSpotCookieBanner = true;
  var hubSpotBannerStyle = document.createElement("style");
  hubSpotBannerStyle.id = "pattern-pulse-hide-hubspot-cookie-banner";
  hubSpotBannerStyle.textContent =
    "#hs-eu-cookie-confirmation,#hs-banner-parent{display:none!important}";
  document.head.appendChild(hubSpotBannerStyle);
  window._hsp = window._hsp || [];
  window._hsq = window._hsq || [];
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () {
    window.dataLayer.push(arguments);
  };

  var state = {
    analytics: false,
    advertisement: false,
    functionality: true,
  };
  var lastSerializedState = "";
  var hadAnalyticsConsent = false;

  function publishConsent(options) {
    var serializedState = JSON.stringify(state);
    if (serializedState === lastSerializedState && !(options && options.revoke)) return;
    lastSerializedState = serializedState;

    window.gtag("consent", "update", {
      analytics_storage: state.analytics ? "granted" : "denied",
      ad_storage: state.advertisement ? "granted" : "denied",
      ad_user_data: state.advertisement ? "granted" : "denied",
      ad_personalization: state.advertisement ? "granted" : "denied",
      functionality_storage: state.functionality ? "granted" : "denied",
      security_storage: "granted",
    });

    window._hsp.push([
      "setHubSpotConsent",
      {
        analytics: state.analytics,
        advertisement: state.advertisement,
        functionality: state.functionality,
      },
    ]);

    if (state.analytics) {
      window._hsq.push(["doNotTrack", { track: true }]);
    } else {
      window._hsq.push(["doNotTrack"]);
      if ((options && options.revoke) || hadAnalyticsConsent) {
        window._hsp.push(["revokeCookieConsent"]);
      }
    }

    hadAnalyticsConsent = state.analytics;
  }

  function applyCategories(categories) {
    var accepted = Array.isArray(categories) ? categories : [];
    state.analytics = accepted.indexOf("performance") !== -1;
    state.advertisement = accepted.indexOf("targeting") !== -1;
    state.functionality = true;
    publishConsent({ revoke: !state.analytics });
  }

  // Basic Consent Mode v2: Google tags remain blocked by Cookie-Script until
  // consent, while the default state is explicitly denied beforehand.
  window.gtag("consent", "default", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    functionality_storage: "granted",
    security_storage: "granted",
    wait_for_update: 500,
  });
  publishConsent();

  window.addEventListener("CookieScriptAccept", function (event) {
    applyCategories(event.detail && event.detail.categories);
  });

  window.addEventListener("CookieScriptAcceptAll", function () {
    state.analytics = true;
    state.advertisement = true;
    state.functionality = true;
    publishConsent();
  });

  window.addEventListener("CookieScriptReject", function () {
    state.analytics = false;
    state.advertisement = false;
    state.functionality = true;
    publishConsent({ revoke: true });
  });

  // Category events also fire once on page load for a previously saved choice.
  window.addEventListener("CookieScriptCategory-performance", function () {
    state.analytics = true;
    publishConsent();
  });

  window.addEventListener("CookieScriptCategory-targeting", function () {
    state.advertisement = true;
    publishConsent();
  });
})();
