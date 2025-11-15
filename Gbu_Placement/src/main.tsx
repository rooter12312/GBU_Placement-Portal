import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Install a global error handler to render a visible message on runtime errors
window.addEventListener("error", (ev) => {
	try {
		const root = document.getElementById("root");
		if (root) {
			root.innerHTML = `<div style="padding:24px;font-family:system-ui,Arial,sans-serif;color:#b91c1c;">
				<h2>Application error</h2>
				<pre style="white-space:pre-wrap;font-size:13px;">${(ev && ev.error && ev.error.message) || ev.message || 'Unknown error'}</pre>
				<p>Open the browser console for more details.</p>
			</div>`;
		}
	} catch (e) {
		// ignore
	}
});

try {
	const rootEl = document.getElementById("root");
	if (!rootEl) {
		console.error('Root element not found: expected <div id="root"></div> in index.html');
		throw new Error('Root element not found');
	}
	const root = createRoot(rootEl);
	root.render(<App />);
} catch (err: any) {
	console.error('Render error', err);
	const root = document.getElementById("root");
	if (root) {
		root.innerHTML = `<div style="padding:24px;font-family:system-ui,Arial,sans-serif;color:#b91c1c;">
			<h2>Render error</h2>
			<pre style="white-space:pre-wrap;font-size:13px;">${err?.message || String(err)}</pre>
			<p>Open the browser console for more details.</p>
		</div>`;
	}
}
