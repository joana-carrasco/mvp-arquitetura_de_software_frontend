(function () {
  if (window.location.port === "8080") {
    window.API_URL = "/api";
    return;
  }

  if (["localhost", "127.0.0.1"].includes(window.location.hostname)) {
    window.API_URL = "http://localhost:5000";
    return;
  }

  // fallback
  window.API_URL = window.location.origin;
})();
