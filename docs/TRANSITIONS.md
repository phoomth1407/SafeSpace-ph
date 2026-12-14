# SafeSpace Loading and Navigation Transitions

Last reviewed: 14 December 2026

SafeSpace currently has two separate transition systems. They should not be treated as one generic loading spinner.

## 1. Cinematic first-open preloader

On an ordinary first visit in a tab, `src/components/Preloader/Preloader.jsx` plays a 4.8-second sunrise over a mountain lake. Two light trails meet at the heart of the SafeSpace mark. The app starts underneath the intro. The animation runs on its own timeline and makes no estimate of network progress.

- Before the router mounts, `src/main.jsx` prepares Home underneath the sunrise. Playback, Skip and Escape all reveal the top of Home. First-time visitors choose a language before Home appears.
- Direct account, recovery, language and hotline links, links from the About guide, and startup retries bypass the intro to keep their destinations. Reloads later in the same tab keep their route and normal scroll restoration.
- A soft ring expands from the sun to reveal the page in either theme. Browsers without animated custom property or mask support use a crossfade. Light-mode Home keeps the lake and forest as a still backdrop.
- **Skip** or **Escape** dismisses the intro immediately. The native dialog keeps keyboard focus inside while it plays.
- The opening chime is on by default. If the browser blocks autoplay, tap the scene or press a key during the intro to start it. Muting, skipping or closing the intro stops the chime.
- Low graphics uses a shorter 3.4-second reveal with fixed landscape layers. Reduced motion bypasses the intro.
- `Preloader.css` selects the portrait or landscape WebP pair in `public/intro/` and animates each layer independently. Both layers share a waterline at 73.2% of the viewport height. A gradient stays visible if the images are unavailable.
- `src/App.jsx` stores `safespace:booted=1` in session storage after completion or dismissal. Open the URL in a fresh browser tab to review the sequence.

## 2. In-app route transition

Implementation:

- src/components/RouteTransition/RouteTransition.jsx
- src/components/RouteTransition/RouteTransition.css
- rendered inside the existing HashRouter in src/App.jsx

The transition watches useLocation() and shows a short veil during route changes. It displays the destination name in the current language, a circular progress indicator, the SafeSpace mark, and a thin top progress bar. Route labels cover the main application and authentication paths.

This is a navigation transition, not a substitute for the page's React/Suspense loading state. The existing RouteLoading fallback remains responsible for rendering when lazy-loaded route modules are still loading.

## Integration rules

- Keep HashRouter; do not replace it with BrowserRouter just to add the transition.
- Keep the preloader above the router so it represents cold/session startup.
- Keep the route transition inside the router so it can observe pathname changes.
- Keep safespace:booted as the session key unless the boot contract is intentionally changed everywhere.
- Preserve prefers-reduced-motion behavior.
- Do not add desktop-only canvas/particle work to the mobile path.
- When route labels are changed, update the LABELS map in RouteTransition.jsx.

## About page artwork

The standalone `public/about.html` page uses native scrolling. Its headings, links and demos work independently of the artwork. Keep copy in `public/about-i18n.js` and update the English fallback in the HTML too.

- `public/about/journey.css` pins the opening landscape for three sections and positions the artwork above the copy on portrait phones.
- `public/about/journey.js` reads section positions, so translated text and viewport changes determine when the scenery changes. A shared animation loop stops when all artwork is offscreen or the tab is hidden.
- `public/about/paper.js` projects folded triangles onto a 2D canvas. It also draws the lotus, particles and wireframe crane. No WebGL context is required.

Use the pause button to switch to still artwork. The page starts in this mode when the system requests reduced motion. Test both modes with the keyboard and at phone widths when changing the opening.
