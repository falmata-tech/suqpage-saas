# Homepage stability and bundled release

December 13, 2026. This batch includes the reviewed workspace, discovery,
layered map and copy changes already on the release branch. The owner requested
web production and the existing Android Internal and Closed Alpha tracks.

Chrome reproduced the repeated loads on localhost with the same normal
homepage link. The development server sent 26 Turbopack restart messages
during the capture. The browser reported reloads immediately after those
messages. A fresh process served the same URL with one document load and
zero restart messages. The read-only probe on the then-current
production homepage and the Expo preview also observed one document load.
The previous review passed production-browser and Expo journeys, but did not
hold the exact development preview long enough after the final build to catch
its continuing reloads. The development spec now includes that idle check
and separates release build output from the owner's preview checkout.
The standalone typecheck also clears generated Next development types and
rewrites framework declarations, so it runs in the isolated test checkout
while the browsing preview is active.

On December 14 the loop returned after a normal preview start with the persisted
Turbopack development cache enabled. Chrome captured a `restart` update followed
by a reload. Disabling the persistent development cache addresses the restart
path reported in [Next.js issue #100251](https://github.com/vercel/next.js/issues/100251).
With the fix, desktop and phone Chrome tabs each reloaded once across a deliberate
server restart, then stayed on that document for 22 seconds while the local API
served demo products. Expo stayed on its initial document through the same check.

Expo also threw an application error when opening a retired filter link.
Web could request a document reload after an invalid browser history entry.
The server and both clients now share the same parser and reject invalid
criteria before starting a search. The localized Clear filters action returns
to the default map. Invalid history clears the previous local URL marker so
a return to the same valid map URL can be applied again.

Actual Chrome checks pass at 1440px and 390px web and 390px Expo. They open an
invalid link, verify no search is issued, clear the link, and leave the valid
page idle through a foreground update interval. Web also recovers from an
invalid in-place history entry without requesting another document. The
production browser acceptance suite covers that history transition. The
mobile component test covers the old link and the feed test covers
cancellation, polling, pagination and recovery.

The actual pre-push gate also caught a stale native sponsor test. Its expected
Back-and-return journey used the retired Market tab label while the native
driver already used Showrooms. The fixture now checks the current label and
still verifies that the sponsored showroom opens inside the app.

The owner added a loading-state requirement before release. Destination route
fallbacks now reserve the expected form, row, card or conversation layout.
Discovery, alerts, inquiries and location maps keep their surroundings visible
as initial data arrives. Android reuses the existing resource placeholders for
Account, owner forms and inquiries. Pending edits and media keep local progress
near the control. The release PR stays in draft while these combined changes
are checked.

Local browser map tiles are synthetic. The live check is a read-only browser
observation. This release leaves provider settings, database schema, tester
membership and the public Play Production track outside its scope.
