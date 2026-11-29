# Local SEO (Google Business Profile) — November 2026 baseline

Tracking note for the OpenSEO Local SEO audit run on 2026-11-28. The full report lives in OpenSEO
(private): [Local SEO audit](https://app.openseo.so/p/cab09609-eabd-4588-a4c0-b48be539d22e/reports/54d15d08-97b7-4f9a-ba0c-e00aac00386b).

**Verdict:** the profile basics are fixed (primary category now Proctologista, photos 12 → 26).
What holds the listing back is reviews: 60 against Sonia Time's 122, and Sonia ranks #1 in 15 of
50 grid searches.

## Baseline (2026-11-28)

Listing: cid `7139899311011957532`, place_id `ChIJESZOZpzj3JQRHIvsNJgEFmM`, Rua Bruno Filgueira 489, Batel.

| Signal | Ana Luiza | Sonia Time | Henrique Invitti |
| --- | --- | --- | --- |
| Reviews | 60 (4.9) | 122 | 101 |
| Reviews, last 90 days | 6 (none in Sep/Oct) | — | 12 |
| Unanswered reviews | 13 | — | — |
| Booking link | none | — | — |

Maps rank grid: 5x5, 1.5 km spacing, mobile, centered on the clinic (-25.444975, -49.290097).
Not found counts as 21.

| Keyword | Mean position | Top 3 | Top 10 |
| --- | --- | --- | --- |
| coloproctologista Curitiba | 5.40 | 10 of 25 | 22 of 25 |
| proctologista Curitiba | 6.08 | 8 of 25 | 21 of 25 |
| Combined per-point average | 5.74 | — | — |

Weak spots: the NE corner (Bárbara Piasecki, Juvevê) and 3 km due south (average 10.0).
These grids were taken **before** the category change, so the January re-run shows its effect.

## Open moves (Google Business Profile, not code)

- [ ] **Reviews.** Send each patient the review link once, after the post-op follow-up visit.
      Neutral message, nothing offered in return, no campaign (CFM Resolution 2.336/2023).
      Review link: `https://search.google.com/local/writereview?placeid=ChIJESZOZpzj3JQRHIvsNJgEFmM`
- [ ] **Reply to the 13 unanswered reviews** without confirming the person is a patient or naming a condition.
- [ ] **Booking link** under "Links de agendamento": tracked WhatsApp link (Ops campaign
      `gbp-agendamento`, needs owner OK). Fallback until then: `https://wa.me/5541988645800`.
- [ ] **Website field** →
      `https://www.analuizarocha.com.br/?utm_source=google&utm_medium=organic&utm_campaign=gbp`
      (today it is `http://analuizarocha.com.br/`, which redirects and has no tag).
- [ ] Owner decision: the profile name "– Proctologista Curitiba" adds a keyword to the business
      name, which Google's guidelines don't allow.

## Code follow-ups

- [x] Add the Google Business Profile URL (`https://www.google.com/maps?cid=7139899311011957532`)
      to the physician's `sameAs` (one shared `PHYSICIAN_SAME_AS` list for the home, /sobre and blog
      schema) and to the LocalBusiness `sameAs`/`hasMap`, so the site and the listing are tied to
      the same entity.
- [ ] Align opening hours: the site schema says `Mo-Fr 08:00-19:30` (clinic hours, `CLINICA_NASSIF.openingHours`),
      the profile says Mon–Fri 09:00–18:30. Confirm with the owner which is right, then make both match.

## Re-measure

A one-time scheduled task (`gbp-rank-grid-rerun-2027-01`) re-runs both grids on **2027-01-02**
with the same settings and adds a "January re-measure" section to the OpenSEO report.
Measurement window: 2026-12-26 to 2027-01-09.
