# Mentr product brief

Mentr is a working name (it replaces Disa, which means direction: දිශාව in Sinhala, திசை in Tamil). No trademark or domain check has been done.

Research date: 31 October 2026. This is not legal advice. Each legal point below needs a lawyer's sign-off before launch.

## What the product does

Applicants complete a guided profile and get a dated roadmap at once: every step from Sri Lanka to their first weeks in Germany, timed backwards from the month they want to start, each with its source. The plan warns when the start month is too soon and offers the earliest realistic one. They upload documents and see a Match Factor against public requirement benchmarks. Sending the documents opens their matches, ranked by the engine; the candidate swipes, picks one, and works through application, visa, departure and arrival in the plan.

The advisor role (document verification, choosing releases, chat) was removed in December 2026 and parked in `parked/advisor/`. Nobody checks documents now, so the Match Factor stays self-reported.

## Findings that changed the design

| Finding | Source | Effect on the product |
|---|---|---|
| Anabin has no public API. Its imprint bans copying content into databases or other electronic systems, or commercial reuse, without written consent. | [anabin imprint](https://anabin.kmk.org/impressum) | The app links to anabin and advisors check it by hand. Asking KMK/ZAB for written permission is a launch task. |
| The Federal Employment Agency job search works without a signed contract: `rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v6/jobs`, with `angebotsart=4` for Ausbildung. I tested it on 31 Oct 2026 and got 6,698 Mechatroniker results. It is community-documented, not official, and I found no reuse terms. | [bundesAPI/jobsuche-api](https://github.com/bundesAPI/jobsuche-api) | Use it for advisor research only until reuse is cleared. A listing there does not mean the employer will recruit from abroad, so it cannot count as availability. |
| I found no public API or licence for DAAD or Hochschulkompass data. Hochschulkompass offers a data interface to collaborating partners. | [Hochschulkompass](https://www.hochschulkompass.de/en/about-us/collaborative-partners/international/collaborative-partners-with-their-own-search-form.html) | Ask `international-programmes@daad.de` and `hochschulkompass@hrk.de`. Until then, curate degree listings by hand. |
| For placing someone into a training place, a service may charge only the employer. | [§ 296a SGB III](https://www.gesetze-im-internet.de/sgb_3/__296a.html) | Ausbildung must be free for candidates. |
| Job-placement fees are capped at €2,000 including VAT and carry fines for breaches. German rules apply to a provider based in Germany. A provider based abroad is probably outside §§ 296-299. | [Bundestag memo, 1 Jul 2026](https://www.bundestag.de/resource/blob/1194210/EU-6-081-26-WD-6-042-26-WD-3-2026-07-01_Arbeitsvermittlungsagenturen.pdf) | The "free for candidates, employers pay" model avoids this problem entirely. |
| Sri Lanka requires a licence to run a foreign employment agency. Recruiting Sri Lankans for German jobs may need one. No source I found confirmed how it applies here. | [SLBFE](https://www.slbfe.lk/licensed-recruitment-agencies-in-sri-lanka), Foreign Employment Act s.24 | **Biggest legal risk.** Get advice from a Sri Lankan lawyer before placing any worker. Partnering with a licensed agency is a fallback. Students are a separate question. |
| Sri Lanka is not on the § 38 BeschV list of countries where only the Federal Employment Agency may recruit health workers. | [Annex to § 38](https://www.gesetze-im-internet.de/beschv_2013/anlage_1.html) | Private nursing placement from Sri Lanka is not banned by this rule. Recheck yearly. |
| Seasonal work under § 15a depends on agency agreements with partner countries. § 15d allows 8 months in any 12, with collective-pay employers, travel paid, 10 people per site, under a yearly quota. | [§ 15d BeschV](https://www.gesetze-im-internet.de/beschv_2013/__15d.html) | "Seasonal" for Sri Lanka effectively means § 15d, which limits employers to those bound by a collective agreement. Confirm Sri Lankan eligibility with the agency. |
| studyingermany.lk advertises free consultations and publishes no fees or guarantees. Its income sources are not stated. It also runs language schools and a blocked-account partnership. | [studyingermany.lk](https://studyingermany.lk/) | "Agents rip you off" cannot be claimed from public pages. Collect real invoices from applicants before making price claims. Never name competitors in marketing. |

## Research for the roadmap (21 December 2026)

| Finding | Source | Effect |
|---|---|---|
| The Colombo embassy decides long-stay visas in about three months. Students, vocational trainees, Blue Card, §§ 18a/18b, Opportunity Card and family applicants upload to the online portal first, then attend in person (biometrics, originals, €75 fee). Other employment visas are booked on the embassy website. | [Embassy: national visa](https://colombo.diplo.de/lk-en/service/national-visa-1437950), [online portal](https://colombo.diplo.de/lk-en/service/2684748-2684748) | Visa decision is a 12-week step in every plan. |
| The embassy accepts German certificates only from the Goethe-Institut Colombo, and states that "visa agents" cannot speed up or guarantee anything. | [Embassy FAQ](https://colombo.diplo.de/lk-en/service/1589168-1589168) | Language steps name Goethe; Guide entry added. Useful for marketing without naming competitors. |
| anabin rates Sri Lankan O/L plus A/L (from 2002, with the Common General Test) as direct, subject-restricted university access, with minimums: 6 O/L subjects (5 credits, two languages, one maths or science) and 3 A/L subjects. | [anabin](https://anabin.kmk.org/db/schulabschluesse-mit-hochschulzugang) | Resolves the open question below. Wording is ours; anabin content is linked, not copied. |
| Pearson Edexcel and Cambridge International A Levels (rated under the UK, including International A Level) also give direct, subject-restricted access: 3 general A Levels at grade C or better, two from the core list. | anabin, United Kingdom | The profile asks which exam board; the plan's access step changes with it. |
| Sri Lankans leaving for foreign employment must register with SLBFE before departure (Rs 22,027 first time, includes insurance). | [SLBFE](https://www.slbfe.lk/new-renew-registration/) | Step in job, Ausbildung and seasonal plans. Whether an Ausbildung contract counts is unconfirmed, so the step says to ask. |
| uni-assist takes 4 to 6 weeks; apply at least 8 weeks before the deadline. | [uni-assist](https://www.uni-assist.de/en/how-to-apply/plan-your-application/standard-procedure/) | Study plan timing. |
| 2026 figures: blocked account €11,904 a year; Ausbildung allowance €1,048 gross / €822 net; Blue Card €50,700, or €45,934.20 for shortage jobs and recent graduates; fast-track procedure €411 with recognition in about two months and an embassy appointment within three weeks. | [Make it in Germany](https://www.make-it-in-germany.com/en/visa-recognition/visa-types) | Used in plan steps and Guide. |

Step durations are planning estimates built from these sources, not official processing times. DAAD pages could not be read (they redirect to an interim site), so no DAAD deadline is stated as fact.

## Figures in the app

Student proof of money: €11,904 a year (secondary sources agree; confirm with the embassy). Ausbildung: at least B1 German, €1,048 gross or €822 net allowance counts as enough, otherwise €1,091 a month ([Make it in Germany](https://www.make-it-in-germany.com/en/visa-residence/types/training)). Rules change, so every Guide entry shows a check date.

How anabin rates the local A/L and British A Levels is now verified (see above). Still unverified: whether Sri Lankans need an APS certificate; no official source found.

## Decisions taken

1. **Candidates pay, with transparent pricing** (changed December 2026; was "free for candidates, employers pay"). Every fee is shown before payment, and candidates pay only for the services they choose. What is sold is the tailored plan and the 360° preparation guide. Placement into an Ausbildung place must stay free for the candidate (§ 296a SGB III), and job-placement fees are capped at €2,000 (§ 296 SGB III), so keep any placement fee out of what candidates pay and get legal advice before launch.
2. **People decide, software ranks.** The engine only orders openings; the candidate decides and no one is rejected by it. With the advisor gone, check again whether ranking alone raises GDPR Art. 22 questions once employers see candidates.
3. **Matching never sees** age, gender, religion, ethnicity, marital status or photo. The data model has no such fields.
4. **A missing required item caps the Match Factor at 89%,** so a blocked candidate can never look like a near-perfect fit.
5. **Advisor console is English only.** It is staff tooling.

## What is built

- Installable PWA with offline shell: all screens below, in English, Sinhala and Tamil.
- Full candidate journey for all four routes, with a dated roadmap per route (`src/domain/plan.ts`, 8 unit tests).
- Match engine with 11 unit tests.
- Postgres schema with row-level security and 13 access tests (`npm run test:rls`).

## What is not built

- **The app is not connected to the database yet.** It stores everything in the browser, and file uploads keep only the file name. Do not collect real data with this version.
- Login, real file storage with encryption, notifications, consent screens, privacy policy, imprint, and employer-side tools.
- Native-speaker review of the Sinhala and Tamil text. It was machine-written, including all roadmap steps, and visa and legal wording must be checked before real use.
- Browser checks in `e2e/`, which still describe the pre-redesign app.

## Your own legal position

You are on a student residence permit. Running this as your own business counts as self-employment, which generally needs approval from the Ausländerbehörde. Ask them before registering a company or earning from it. Sri Lankan residents could hold the operating role in the meantime, but that puts you back in the SLBFE question above.

## Order of work

1. Interview 20 people who used an agent. Collect invoices and what they actually paid for.
2. Sign one employer willing to hire from Sri Lanka. Without one, matching has nothing to match.
3. Get legal answers: SLBFE licence, your permit, § 296 model, GDPR and Sri Lanka's PDPA.
4. Run a concierge pilot with 5 to 10 people using this prototype and a spreadsheet.
5. Only then connect Supabase, build login and storage, and ask ZAB, DAAD and HRK for data rights.

The pilot should start with **study**, which needs no employer and likely no labour-recruitment licence, then add Ausbildung once an employer signs.
