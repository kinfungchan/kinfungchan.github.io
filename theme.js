(function () {
  var root = document.documentElement;
  try {
    var saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") root.dataset.theme = saved;
    else if (window.matchMedia("(prefers-color-scheme: dark)").matches) root.dataset.theme = "dark";
  } catch { /* Use the default theme if storage is unavailable. */ }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelector(".theme-toggle").addEventListener("click", function () {
      var theme = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = theme;
      try { localStorage.setItem("theme", theme); } catch { /* The toggle still works without storage. */ }
    });
  });
})();
