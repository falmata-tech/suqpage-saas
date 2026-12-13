# Complete copy and visual follow-up

December 13, 2026. Baseline `3095b962`; local review batch, publication held.
FE-049 owns language/clarity, FE-026 focused staff tasks, FE-070 the showroom
narrative, FE-071 directory eligibility and FE-053 native presentation.

## Review method

The source inventory covers 635 TypeScript/TSX files and the original 2,251
interface catalog entries. Review includes English wording, punctuation, actions,
statuses, hidden panels, accessibility labels, validation, empty states and
recovery. Catalog/alias references are separated from retained designs, private
operational diagnostics and literal business/customer content. Merchant names,
stories, contacts, options and quantities are not rewritten or translated.

The standard is concrete task language: visitors explore a producer's showroom
and ask about products; owners prepare and publish their presence; staff handle
specific work. Avoid treating Ethiopia/East Africa as one language, literacy level
or purchasing habit. Keep optional supply facts and the inquiry/sale boundary
truthful. Preserve familiar, already-clear wording rather than restyling it for
novelty. Read labels in context, including return paths and failure states.

All four active languages retain authored catalogs. Revised English labels reuse
existing natural translations when the meaning is unchanged; missing or changed
meaning gets authored translations. Interpolation, catalog parity, control
characters and client/server availability are checked separately from fluency.
There is no independent first-language or customer review in this task. Catalog
and layout checks do not establish that kind of approval.

## Fixed findings

| Finding | Result |
| --- | --- |
| The homepage and About repeated the same broad introduction. The producer section implied an inquiry reply inside the inbox. | One compact showroom headline and a desktop explanation of what buyers can check. About gives buyers the account-free browsing and contact path. Producers get a clear sequence to publish, share one link, and follow up with the buyer using their contact details. |
| Staff location editing squeezed a form beside duplicate saved details; seven category labels collided. | One bounded edit form, summary on the read screen, wrapping category tracks and clear focus/selection. Stored category/theme values and authority checks remain intact. |
| Owner invitations used client jargon; an acceptance action translated as creating another invitation. Error messages bypassed localization. | Owner/account wording, translated errors including safe unknown-query fallback, localized expiry with timezone, same invitation/security rules. |
| Showroom/page/handle/booth terms drifted across owner and staff tasks. | Clear showroom/link labels, preview and publication wording, sponsor/schedule terminology and navigation names. |
| Quantity, preparation and highlight labels were hard to read. “Offered by” sounded like seller attribution. | Price unit, Quantity unit, Quantity for this price, Usual preparation time and One highlight per line. Public product details distinguish a seller's price label from the unit used to count an order. |
| Unchecked native filter options looked like ordinary text. | Visible boxes and check marks retain full-row targets, keyboard/checkbox semantics, selections and Clear. |
| Real-business directory empty text contradicted visible examples on the map. | Explains that business showrooms appear as published and offers Explore example showrooms. Existing real-business-only SEO eligibility is preserved. |
| Staff views repeated city/zone/region names. | Existing normalized display formatter removes repeated labels without rewriting geography. |
| Staff preview-image choices exposed raw internal theme names. | Descriptive translated choices, explicit original option values and submission-value regression checks. |
| Date formatting forced English or the OS language in several related views. | Selected interface language for invitations, inquiries, reports, staff records and alerts; existing timezone rules preserved. |
| File/photo and support recovery text had translation gaps; backend denials/conflicts exposed client/key jargon. | Authored recovery labels and plain owner/inquiry wording, with the same error codes and denial/conflict behavior. |
| Progress punctuation was inconsistent; counted filter names differed from visible Amharic/Oromo actions. | Consistent ellipses and matching filter action words in all active locales. |

The counted-name fix follows [W3C's Label in Name guidance](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html):
visible control wording belongs in its accessible name. This does not qualify
whole-product WCAG conformance or actual speech-recognition support.

## Source and evidence

Frozen runtime/UI digest:
`688a6c9ee18ab0f35f5cb3cbab155525052e94aa36951634ac5e148a9c48ce4a`
over 713 sorted inputs. Protected inventories, source hashes and gate receipts
are in `.local/text-visual-review/`; screenshots remain outside watched source
under `/tmp/africmade-text-*`.

The broad Chrome pass covers 78 maintained role/query states at 1440/390/320px:
zero page failures, page exceptions, document overflow or main-content Axe
violations. Four canonical report role captures and 20 denied/retired boundaries
also pass. This is route/render evidence, distinct from completed saved jobs.
Late corrections to affected surfaces require the focused current-source review.

The four-language review passes 168 form, dialog and viewport states. The 42
Expo states include visitor and owner routes, retired routes with safe fallbacks,
and real local email-code sign-in. The 36 focused owner states confirm the
account, add-product and pricing captions. Four Expo filter journeys confirm
selection, retained state, Clear and return. The four public product views
confirm the corrected quantity-unit caption at 320px.

The editorial follow-up checks 36 production Chrome and 24 Expo Chrome states
across English, Amharic, Afaan Oromo and Somali. These checks cover the homepage,
both About tabs, page metadata and entry to the map and producer sign-in.
Desktop web shows the supporting homepage paragraph. Phone web and native give
that space to the map.

Android QA runs the current app code in the existing development client. All
four active languages pass the supply sheet, quantity input, keyboard dismissal,
Apply, counted filter action, Clear, and return to the business map. The owner
checks cover sign-in, pricing fields, unit selection, Cancel, Discard and sign-out.
Local PostgreSQL readback confirms all four baseline products match and the
discarded price-unit text was never saved. The original Android settings were
restored and the owned emulator was closed. The 36 focused layout regressions
pass. The final Android session renders the new homepage and both About
audiences, opens producer sign-in and returns buyers to the map. It refreshes
the two listing frames that show the revised copy. The other three genuine
frames retain the matching showroom, product and sign-in states. All five image
hashes are verified. Display size and font settings were restored before the
emulator closed.

The orchestration source guard preserves a stop after two late caption changes;
both constituent preview jobs pass. Receipts qualify the unaffected views and
repeat affected owner screens. The checkbox, price-unit and public product
corrections have focused follow-up checks tied to the final source. In seven
backend files only reviewed display-string literals
change; guards, queries, error codes and transaction behavior remain identical.

## Workflow and performance checks

All 82 local quality stages have passing evidence across the main runs and
focused replays. The final source passes the homepage precheck, localization,
mobile type check, production compile and privacy inspection of 111 build
traces. The local Android Hermes export passes against the final source.
Mobile rendering, configuration and links pass with the same relevant inputs.
The release checks before the editorial follow-up pass, including the dependency
audit. The final build and the changed public screens are checked again after
the follow-up.

The production browser run against disposable local Supabase passes 34 of 35
tests on the pre-editorial source. The unfinished search case passes an exact
replay against the final local production build with the original assertions.
The replay waits on a product-page append, enters a replacement search, checks
the new results, and proves the obsolete response and hidden pane cannot add
another page. The final editorial changes are shared text, catalogs and install
metadata. The current-source production Chrome and Expo checks cover the
changed copy, viewport fit and destinations.

The workflow UI suite passes 531 of 532 checks on its full run. The remaining
staff location test used a fixture without the real location formatter or its
required region and zone fields. The corrected fixture uses the real formatter.
All four tests in that file pass on replay with the original assertions.

The local performance fixture contains 500 businesses and 10,000 products.
Two early runs exceeded the 2.5-second single-query limit. The isolated rerun
passes the original thresholds with a 1.10-second worst single query, a 5.55-second
maximum among 100 varied searches, and 3.49 seconds for 100 searches alongside
100 verified owner setups. PostgreSQL confirms the owner setups are distinct
and complete, and discovery excludes their private records. These are local
fixture measurements.

## Classified stops

Initial component fixtures omitted newly imported locale/formatter ports; they
now supply the locale boundary and re-export the real location formatter. Tests
also retained an old quantity-control regex and assumed a text node could not
have multiple children. Updated checks retain the selection, focus, saved-value
and legal-credit assertions. No application permission or outcome assertion is
removed to make a gate pass.

Review-driver stops include looking for a nested supply field before opening its
task, matching a label without its visible optional marker, and treating two
legitimate definition lists as one. Corrected drivers follow the actual controls.
Changing the Android font scale restarted the activity during the scripted owner
journey. A focused follow-up resumed the owner job and completed Cancel and
sign-out. An initial homepage precheck retained the old TikTok button caption.
The test now checks the actual localized action, with schedule and live-claim
assertions retained. One initial Expo session loses its memory-only browser Auth during
in-flight development refreshes; its run is stopped and preserved. Final preview
reviews run sequentially against frozen source. The language pass separately
finds genuine category clipping and counted-name mismatches; those reopen the
visual checkpoint and are fixed before expensive gates.

## Delivery boundary

Disposable browser containers and test schemas were removed. The local demo
product readback matches the original four records. The web preview on port
3102 and Expo preview on port 8082 respond successfully.

Changes stay on the local review branch. No push, remote CI, hosted write,
deployment, EAS cloud build, Google Play upload or external message is performed.
Existing Gmail SMTP, external map-provider, paused-monitor and physical-device
deferrals remain. Synthetic tiles prove application layout/interaction, not
external map-provider availability. Native QA/current JavaScript, Expo preview,
signed releases and human linguistic review remain separate evidence categories.
