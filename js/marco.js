/* Que nadie meta la web dentro de otra página para engañar al visitante (GitHub Pages no deja poner X-Frame-Options). */
(function () { if (window.top === window.self) return; var m = false; try { m = window.top.location.origin === location.origin; } catch (e) {} if (!m) { document.documentElement.style.display = 'none'; try { window.top.location = location.href; } catch (e) {} } })();
