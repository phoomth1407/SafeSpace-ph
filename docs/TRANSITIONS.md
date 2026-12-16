# SafeSpace Loading and Navigation Transitions

[Architecture](ARCHITECTURE.md) · [Frame timing](MOBILE_PERFORMANCE.md) · [Release checks](DEPLOYMENT.md)

## Startup recovery

[The startup script](../public/startup.js) loads independently of the React modules. If an online browser receives a stale document with a missing entry module or first route, the script can request a fresh document once with `ss_retry`. Auth callbacks skip this automatic retry. A manual retry link remains available if recovery fails.

When the first page resolves, [App.jsx](../src/App.jsx) dispatches `safespace:ready`. The startup script removes its retry listeners and cleans up the retry parameter. Later route loads use Suspense and offer **Try again** after ten seconds. A render failure has its own reload screen.

## 1. Cinematic first-open preloader

On an ordinary first visit in a tab, `src/components/Preloader/Preloader.jsx` plays a 4.8-second sunrise over a mountain lake. Two light trails meet at the heart of the SafeSpace mark. The app starts underneath the intro. The animation runs on its own timeline and makes no estimate of network progress.

- Before the router mounts, `src/main.jsx` prepares Home underneath the sunrise. Playback, Skip and Escape all reveal the top of Home. First-time visitors choose a language before Home appears.
- Direct sign-in, registration, password, language and Resources links, recognized same-origin links from the About guide, and startup retries bypass the intro to keep their destinations. Reloads later in the same tab keep their route and normal scroll restoration.
- A soft ring expands from the sun to reveal the page in either theme. Browsers without animated custom property or mask support use a crossfade. Light-mode Home keeps the lake and forest as a still backdrop.
- **Skip** or **Escape** dismisses the intro immediately. The native dialog keeps keyboard focus inside while it plays.
- The opening chime is on by default. If the browser blocks autoplay, tap the scene or press a key during the intro to start it. Muting, skipping or closing the intro stops the chime.
- Low graphics uses a shorter 3.4-second reveal with fixed landscape layers. Reduced motion bypasses the intro.
- `Preloader.css` selects the portrait or landscape WebP pair in `public/intro/` and animates each layer independently. Both layers share a waterline at 73.2% of the viewport height. A gradient stays visible if the images are unavailable.
- `src/App.jsx` stores `safespace:booted=1` in session storage after completion or dismissal. Open the URL in a fresh browser tab to review the sequence.

## 2. In-app route transition

[RouteTransition.jsx](../src/components/RouteTransition/RouteTransition.jsx) and [RouteTransition.css](../src/components/RouteTransition/RouteTransition.css) run inside the hash router. A pathname change also signals the [frame sampler](../src/lib/mobileFrames.js) so it can measure navigation.

The transition watches `useLocation()` and shows a short veil during route changes. It displays the destination name in the current language, a circular progress indicator, the SafeSpace mark, and a thin top progress bar. Route labels cover the main application and authentication paths.

The veil follows its own animation timeline. `RouteLoading` stays visible while the lazy page module loads.

## Integration rules

- Keep `HashRouter` for GitHub Pages routes.
- Keep the preloader outside the router so the first page can mount during the sunrise.
- Keep the route transition inside the router so it can observe pathname changes.
- Keep `safespace:booted` as the session key when updating the opening and its tests.
- Preserve `prefers-reduced-motion` behavior.
- Do not add desktop-only canvas/particle work to the mobile path.
- When route labels are changed, update the `LABELS` map in `RouteTransition.jsx`.

## About page artwork

The standalone `public/about.html` page uses native scrolling. Its headings, links and demos work independently of the artwork. Keep copy in `public/about-i18n.js` and update the English fallback in the HTML too.

- `public/about/journey.css` pins the opening landscape for three sections and positions the artwork above the copy on portrait phones.
- `public/about/journey.js` reads section positions, so translated text and viewport changes determine when the scenery changes. A shared animation loop stops when all artwork is offscreen or the tab is hidden.
- `public/about/paper.js` projects folded triangles onto a 2D canvas. It also draws the lotus, particles and wireframe crane. No WebGL context is required.

Use the pause button to switch to still artwork. The page starts in this mode when the system requests reduced motion. Test both modes with the keyboard and at phone widths when changing the opening.
