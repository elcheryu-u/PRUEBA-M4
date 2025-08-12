import { loadAllTables } from "./utils";

const routes = {
    '/': { html: 'pages/dashboard.html' },
    '/table': { 
        html: 'pages/tableView.html', 
        callback: () => import('./services/tableView.js').then(m => m[`default`]).catch(() => null),
    }
};

let app;

const navigate = (path, pushState = true) => {
    if (pushState) history.pushState(null, '', path);

    const routePath = new URL(`${window.location.href.slice(0, -1)}${path}`);

    loadRoute(routePath.pathname);
};

const loadCallback = (callback) => {
    try {
        if (typeof callback === "function") {
            callback();
        }
    } catch (err) {
        console.error(err);
    }
}

const loadRoute = async (path) => {
    const route = routes[path] || { html: 'pages/404.html', js: null };

    try {
        const htmlRes = await fetch(route.html, { cache: 'no-cache' });
        if (!htmlRes.ok) throw new Error(`No se pudo cargar ${route.html}`);

        app.innerHTML = await htmlRes.text();

        if (route.callback) {
            const callbackFn = route.callback() ? await route.callback() : null;
            loadCallback(callbackFn)
        }

        loadAllTables();
    } catch (err) {
        console.error(err);
        app.innerHTML = '<h1>Error al cargar la página</h1>';
    }
};

document.addEventListener('click', (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    let link = e.target.closest('a');

    if (!link || !link.href) return;

    const url = new URL(link.href);
    const origin = window.location.origin;

    if (url.origin === origin) {
        e.preventDefault();
        navigate(`${url.pathname}${url.search}`);
    }
});

window.addEventListener('popstate', () => {
    loadRoute(location.pathname);
});

document.addEventListener('DOMContentLoaded', () => {
    app = document.getElementById('app');
    if (!app) {
        console.error('No se encontró el contenedor #app');
        return;
    }
    loadRoute(location.pathname || '/');
});

window.navigate = navigate;
