// Run independently of the hashed application files. An old Pages document
// can point to a missing module before React or its error boundary can run.
(() => {
  const shell = document.getElementById("ss-start");
  if (!shell) return;

  function freshUrl() {
    const url = new URL(location.href);
    url.searchParams.set("ss_retry", String(Date.now()));
    return url;
  }

  const retry = shell.querySelector("a");
  retry.addEventListener("click", event => {
    event.preventDefault();
    location.replace(freshUrl().href);
  });

  // Read this before the auth SDK can consume the callback parameters.
  const initial = new URL(location.href);
  const callback = (initial.hash && !initial.hash.startsWith("#/")) ||
    ["code", "access_token", "refresh_token", "error"].some(key => initial.searchParams.has(key));
  let recovering = false;
  function missingModule() {
    if (recovering) return;
    if (!callback && !initial.searchParams.has("ss_retry") && navigator.onLine) {
      recovering = true;
      location.replace(freshUrl().href);
      return;
    }
    if (shell.isConnected) {
      shell.classList.add("failed");
      shell.querySelector("p").textContent = "SafeSpace couldn’t load. / โหลด SafeSpace ไม่สำเร็จ";
    }
  }

  function scriptError(event) {
    if (event.target instanceof HTMLScriptElement && event.target.type === "module") missingModule();
  }
  window.addEventListener("error", scriptError, true);
  window.addEventListener("vite:preloadError", missingModule);
  window.addEventListener("safespace:ready", () => {
    // After the first screen, leave retries to the user to protect work in progress.
    window.removeEventListener("error", scriptError, true);
    window.removeEventListener("vite:preloadError", missingModule);
    const url = new URL(location.href);
    if (url.searchParams.has("ss_retry")) {
      url.searchParams.delete("ss_retry");
      history.replaceState(history.state, "", url.href);
    }
  }, { once: true });
})();
