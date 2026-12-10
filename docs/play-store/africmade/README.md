# AfricMade Google Play handoff

The Android package is `com.africmade.app` in the MarketVision Technology
developer account. This handoff is for the AfricMade closed test. Use the
[AfricMade release record](../../GOOGLE-PLAY-RELEASE.md) for account selection,
signing and Console readback.

## Current listing review

The admitted expanded English description, new banner and five qualified native
screenshots are saved and independently verified in Console. Exactly those three
listing changes have passed Google review and are published. A fresh Console
reload shows Live, with matching fields/order and all seven pixel-verified image
identities. Internal and closed Alpha remain version 7 with the same 12-person
AfricMade Closed Test list. No new AAB is needed: the scoped security dependency
patch leaves production Android bytecode identical. Public support contact is
published as `africmade.support@gmail.com`. See the [current provider readback](../CURRENT-LISTING-REVIEW.md)
and [branding batch](NARRATIVE-REFRESH.md). Earlier draft metadata is historical
preparation evidence; the linked current readback records completed publication.

## Listing and graphics

- Use the English title, short description and full description in
  [listing-draft.json](listing-draft.json). Amharic copy is a draft for
  in-context language review.
- Upload [icon.png](icon.png) as the Play icon. It is a 512 × 512 RGBA PNG
  derived from the AfricMade launcher artwork. Upload
  [feature-graphic.png](feature-graphic.png) as the feature graphic. It is a
  1024 × 500 opaque PNG with the AfricMade wordmark and campaign line.
  The listing file records the byte counts and SHA-256 digests.
- Prepare current unframed 1080 × 1920 Android phone screenshots with sample
  data and no personal details. Follow the showroom-first order in
  [marketing-en-US.md](marketing-en-US.md). Retain source and
  build identity. Verify the final set against the admitted release before
  uploading. [Google Play preview asset specifications](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en)
- Use [the closed-test release notes](closed-test-notes-en-US.txt) with
  English (United States). Optional campaign copy and screenshot descriptions
  are [ready for review](marketing-en-US.md).

## App content worksheet

| Play Console item | AfricMade evidence for the declaration |
| --- | --- |
| Privacy policy | [AfricMade privacy policy](https://africmade.com/privacy) |
| Account deletion | In Android, open Account → Account settings → Delete account. The public entry point is [Request account deletion](https://africmade.com/account-deletion). |
| App access | Discovery is public. Use a dedicated, restricted reviewer account for authenticated business screens. Test its repeatable sign-in and provide credentials in Play Console’s restricted App access field. Keep credentials in the approved store and out of the repository and testing instructions. |
| Data safety | Review the final app and compiled SDKs. Start with business account identity and contact, product/gallery images and text, inquiry contact and messages, support messages and attachments, public map location chosen by the business, and push registration if enabled. Confirm purposes, retention, optional fields, and provider data handling against the final binary and policy. |
| Content rating and moderation | The public catalog contains business-submitted showrooms, images, descriptions and video links. Review the rating answers and current report flows on the final build; do not advertise a visitor account or blocking workflow. |
| Ads, target audience and distribution | Confirm these choices in the intended app record before saving the applicable declarations. |

[Prepare an app for review](https://support.google.com/googleplay/android-developer/answer/9859455?hl=en)
· [Reviewer sign-in details](https://support.google.com/googleplay/android-developer/answer/15748846)
· [Account deletion requirements](https://support.google.com/googleplay/android-developer/answer/13327111)

## Closed test

1. Match a signed upload bundle to the final source and the existing
   AfricMade upload certificate. Verify the Console’s next available
   version code, Android API 36, 16 KB page support, privacy/deletion,
   and reviewer access. Record hashes and selected account in the release
   record. [Google Play target API requirements](https://support.google.com/googleplay/android-developer/answer/11926878)
   · [Android 16 KB page size support](https://developer.android.com/guide/practices/page-sizes)
2. After publication work starts, confirm the AfricMade closed track in
   Play Console, add consenting testers and share the Console opt-in link
   through the approved channel. Confirm that testers opt in with their
   invited Google accounts and install from Play.
3. Ask testers to find a product, return to their search, and send a test
   inquiry using approved sample data. Ask business testers to save a
   draft, open an inquiry, send a support message with a sample attachment,
   and respond to a reply. Record device, Android version, connection,
   language, task, expected outcome and any reproducible issue.
4. For eligible personal developer accounts, keep at least 12 testers
   continuously opted in for 14 days before applying for production
   access. Track the requirement against this app’s Console dashboard.
   Keep the feedback and the changes made during testing for the
   application. [Google Play’s closed-testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465)

Version 7 has been uploaded to internal and closed Alpha testing; DEP-044 owns
track availability and external testing gates. The saved store images were not
refreshed with that release. Capture/verify replacements against the admitted
artifact and bundle their Console update separately from the binary.
