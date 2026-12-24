# Current Tasks

- [Done] Repair layout, editor loading, blog sorting, image, tracking, logo, customer profile, and page-save regressions from `updated Dec 24`.
- [Done] Pass automated tests and browser checks for the main pages, authentication screens, admin editor, and additional public routes.
- [Waiting] The external API needs a working `POST /api/signature-audit` route for signed-document audit writes; the frontend now sends the correct payload.

- [Done] Tighten only the selected record and shared-file access rules.
- [Done] Verify the selected security fixes and update their Security tab status.

- [Done] Remove seven confirmed unused leftovers; build, remaining test, and five-page browser checks pass.

- [Done] Remove two unused Cloud-only app files; supplied API responses, five-page browser checks, automated tests, and build checks pass. No Cloud data/auth/function requests appeared in the checked pages.
- [In progress] Remove five unused Cloud function source files and their deployed copies; preserve migration history and generated configuration.
- [In progress] Verify the supplied API's upload and offer-update contracts, then migrate legacy Cloud-hosted offer photos; keep existing images until replacement links are saved successfully.
