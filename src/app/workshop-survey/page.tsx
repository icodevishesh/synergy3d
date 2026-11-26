'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';

/* ── Config ─────────────────────────────────────────────────────────────
   Responses are stored in the `survey` collection and emailed to the team
   via the /api/survey route (same notification recipient as the Contact
   page). */
const SUBMIT_URL = '/api/survey';

/* Legacy Google Apps Script backend — replaced by the DB-backed API above.
const SUBMIT_URL =
'https://script.google.com/macros/s/AKfycbwm6M4CpgBPk9Xwc1186xgmNmtTXGwTl-cgFbi6JC09IVv3vU9qgYWU0msSShaewgwcgg/exec';
const NOTIFY_EMAIL = 'info@synergy3d.net';
*/

const CITIES = [
  { value: 'New York City', label: 'New York City' },
  { value: 'Long Island', label: 'Long Island' },
  { value: 'Northern New Jersey', label: 'Northern NJ' },
  { value: 'Boston', label: 'Boston' },
  { value: 'Philadelphia', label: 'Philadelphia' },
  { value: 'Washington DC', label: 'Washington DC' },
  { value: 'Atlanta', label: 'Atlanta' },
  { value: 'Miami', label: 'Miami' },
  { value: 'Chicago', label: 'Chicago' },
  { value: 'Dallas', label: 'Dallas' },
  { value: 'Houston', label: 'Houston' },
  { value: 'Phoenix', label: 'Phoenix' },
  { value: 'Los Angeles', label: 'Los Angeles' },
  { value: 'San Francisco Bay Area', label: 'SF Bay Area' },
  { value: 'Other', label: 'Other' },
];

const TRAVEL = [
  { value: 'Under 30 min', label: 'Under 30 minutes' },
  { value: 'Up to 1 hour', label: 'Up to 1 hour' },
  { value: 'Up to 2 hours', label: 'Up to 2 hours' },
  { value: 'Would fly for the right event', label: "I'd fly for the right event" },
];

const DAYS = [
  { value: 'Monday', label: 'Mon' },
  { value: 'Tuesday', label: 'Tue' },
  { value: 'Wednesday', label: 'Wed' },
  { value: 'Thursday', label: 'Thu' },
  { value: 'Friday', label: 'Fri' },
  { value: 'Saturday', label: 'Sat' },
  { value: 'Sunday', label: 'Sun' },
];

const TIMES = [
  { value: 'Early morning (7–9 AM)', label: 'Early morning · 7–9 AM' },
  { value: 'Morning (9 AM–12 PM)', label: 'Morning · 9–12' },
  { value: 'Lunch (12–2 PM)', label: 'Lunch · 12–2 PM' },
  { value: 'Afternoon (2–5 PM)', label: 'Afternoon · 2–5 PM' },
  { value: 'Evening (6–9 PM)', label: 'Evening · 6–9 PM' },
  { value: 'Full day', label: 'Full day' },
];

const LENGTHS = [
  { value: '1–2 hours', label: '1–2 hours', em: '' },
  { value: 'Half day', label: 'Half day', em: '3–4 hrs' },
  { value: 'Full day', label: 'Full day', em: '' },
  { value: 'Two days', label: 'Two days', em: 'e.g. Fri–Sat' },
];

const FORMATS = [
  { value: 'Hands-on CE workshop', label: 'Hands-on CE workshop' },
  { value: 'Lunch & learn', label: 'Lunch & learn' },
  { value: 'Dinner seminar', label: 'Dinner seminar' },
  { value: 'Study club', label: 'Study club' },
  { value: 'Live demo / case presentation', label: 'Live demo / case review' },
  { value: 'Lab tour (New York)', label: 'Lab tour (NY)' },
  { value: 'Networking / social', label: 'Networking night' },
  { value: 'Webinar / virtual', label: 'Webinar / virtual' },
];

const TOPICS = [
  { value: 'Digital workflow & intraoral scanning', label: 'Digital workflow & scanning' },
  { value: 'All-on-X / full-arch', label: 'All-on-X / full-arch' },
  { value: 'Implant restorations', label: 'Implant restorations' },
  { value: 'Guided surgery', label: 'Guided surgery' },
  { value: 'Zirconia & esthetics', label: 'Zirconia & esthetics' },
  { value: '3D printing in-office', label: '3D printing in-office' },
  { value: 'Night guards & sleep', label: 'Night guards & sleep' },
  { value: 'Practice growth & case acceptance', label: 'Practice growth' },
];

const ROLES = [
  'General dentist',
  'Prosthodontist',
  'Oral surgeon',
  'Periodontist',
  'Orthodontist',
  'Practice owner / DSO leader',
  'Dental assistant / hygienist',
  'Office manager',
  'Other',
];

const CE = [
  { value: 'Must have', label: 'Must have' },
  { value: 'Nice to have', label: 'Nice to have' },
  { value: 'Not important', label: 'Not important' },
];

const TOTAL_STEPS = 4;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function WorkshopSurveyPage() {
  const cardRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState(0); // 0-based
  const [showErr, setShowErr] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Step 1
  const [cities, setCities] = useState<string[]>([]);
  const [cityOther, setCityOther] = useState('');
  const [travel, setTravel] = useState('');
  // Step 2
  const [days, setDays] = useState<string[]>([]);
  const [times, setTimes] = useState<string[]>([]);
  const [length, setLength] = useState('');
  // Step 3
  const [formats, setFormats] = useState<string[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [idea, setIdea] = useState('');
  const [ce, setCe] = useState('');
  // Step 4
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [zip, setZip] = useState('');
  const [practice, setPractice] = useState('');
  const [role, setRole] = useState('');
  const [consent, setConsent] = useState(false);

  const toggle = (list: string[], setList: (v: string[]) => void, value: string) =>
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const stepValid = (s: number): boolean => {
    switch (s) {
      case 0:
        return (
          cities.length > 0 &&
          !!travel &&
          (!cities.includes('Other') || cityOther.trim().length > 0)
        );
      case 1:
        return days.length > 0 && times.length > 0 && !!length;
      case 2:
        return formats.length > 0;
      case 3:
        return (
          firstName.trim().length > 0 &&
          lastName.trim().length > 0 &&
          EMAIL_RE.test(email.trim()) &&
          zip.trim().length > 0 &&
          !!role &&
          consent
        );
      default:
        return false;
    }
  };

  const scrollCardIntoView = () => {
    if (window.innerWidth < 900) {
      cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const goNext = () => {
    if (!stepValid(step)) {
      setShowErr(true);
      return;
    }
    setShowErr(false);
    setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
    scrollCardIntoView();
  };

  const goBack = () => {
    setShowErr(false);
    setStep((s) => Math.max(s - 1, 0));
    scrollCardIntoView();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stepValid(3)) {
      setShowErr(true);
      return;
    }
    setShowErr(false);
    setSubmitError('');
    setSubmitting(true);

    const cityList = cities.filter((c) => c !== 'Other');
    if (cityOther.trim()) cityList.push('Other: ' + cityOther.trim());

    const params = new URLSearchParams(window.location.search);

    const data = {
      submittedAt: new Date().toISOString(),
      cities: cityList,
      travel,
      days,
      times,
      length,
      formats,
      topics,
      idea: idea.trim(),
      ceImportance: ce,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      zip: zip.trim(),
      practice: practice.trim(),
      role,
      consent: 'yes',
      utmSource: params.get('utm_source') || '',
      utmMedium: params.get('utm_medium') || '',
      utmCampaign: params.get('utm_campaign') || '',
      utmContent: params.get('utm_content') || '',
      utmTerm: params.get('utm_term') || '',
      fbclid: params.get('fbclid') || '',
      page: window.location.href.split('?')[0],
    };

    try {
      const res = await fetch(SUBMIT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error('Submission failed');
      }
      const fbq = (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq;
      if (typeof fbq === 'function') fbq('track', 'Lead', { content_name: 'Dentist Events Survey' });
      setDone(true);
    } catch {
      setSubmitting(false);
      setSubmitError('Something went wrong sending your answers. Please try again.');
    }
  };

  const progress = ((step + 1) / TOTAL_STEPS) * 100;

  return (
    <div className="s3d-survey">
      <style>{SURVEY_CSS}</style>

      <div className="wrap">
        <section className="hero">
          <div>
            <span className="eyebrow">For American dentists · 2-minute survey</span>
            <h1>
              Tell us where, when and what. We&apos;ll build the <em>event around you.</em>
            </h1>
            <p className="lede">
              Synergy 3D is planning a series of events for dentists across the country. Before we book a
              single venue, we want your input: which city, which days, what time, and what you&apos;d
              actually want to learn or do there.
            </p>
            <a href="#survey" className="mobile-cta">Start the 2-minute survey ↓</a>
            <ul className="asks">
              <li>
                <span className="num">1</span>
                <div>
                  <b>Pick your city</b>
                  <small>Choose the cities you&apos;d happily attend.</small>
                </div>
              </li>
              <li>
                <span className="num">2</span>
                <div>
                  <b>Choose your days and times</b>
                  <small>Weekday evening, Saturday morning? You decide.</small>
                </div>
              </li>
              <li>
                <span className="num">3</span>
                <div>
                  <b>Suggest the event</b>
                  <small>Hands-on workshop, study club, lunch &amp; learn, or something new.</small>
                </div>
              </li>
            </ul>
            <div className="proof">
              <span>Takes about 2 minutes</span>
              <span>No obligation to attend</span>
              <span>First invite goes to respondents</span>
            </div>
          </div>

          <div className="card" id="survey" ref={cardRef}>
            {!done ? (
              <>
                <div className="progress" aria-hidden="true">
                  <div className="bar">
                    <i style={{ width: `${progress}%` }} />
                  </div>
                  <span className="step-label">Step {step + 1} of {TOTAL_STEPS}</span>
                </div>

                <form onSubmit={handleSubmit} noValidate>
                  {/* STEP 1 */}
                  <div className={`step${step === 0 ? ' active' : ''}`}>
                    <h2>Where should we host it?</h2>
                    <p className="hint">Select every city you&apos;d travel to for a worthwhile event.</p>
                    <fieldset>
                      <legend>Preferred cities <small>(choose any)</small></legend>
                      <div className="chips">
                        {CITIES.map((c) => (
                          <label className="chip" key={c.value}>
                            <input
                              type="checkbox"
                              checked={cities.includes(c.value)}
                              onChange={() => toggle(cities, setCities, c.value)}
                            />
                            <span>{c.label}</span>
                          </label>
                        ))}
                      </div>
                      {cities.includes('Other') && (
                        <input
                          className="other-in"
                          type="text"
                          placeholder="Which city?"
                          value={cityOther}
                          onChange={(e) => setCityOther(e.target.value)}
                        />
                      )}
                    </fieldset>
                    <fieldset>
                      <legend>How far would you travel?</legend>
                      <div className="opts">
                        {TRAVEL.map((t) => (
                          <label className="opt" key={t.value}>
                            <input
                              type="radio"
                              name="travel"
                              checked={travel === t.value}
                              onChange={() => setTravel(t.value)}
                            />
                            <span>{t.label}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <p className={`err${showErr && !stepValid(0) ? ' show' : ''}`}>
                      Please pick at least one city and how far you&apos;d travel.
                    </p>
                    <div className="nav">
                      <button type="button" className="btn-primary" onClick={goNext}>Next →</button>
                    </div>
                  </div>

                  {/* STEP 2 */}
                  <div className={`step${step === 1 ? ' active' : ''}`}>
                    <h2>When works best?</h2>
                    <p className="hint">Pick the days and time slots you could realistically make.</p>
                    <fieldset>
                      <legend>Best days <small>(choose any)</small></legend>
                      <div className="chips">
                        {DAYS.map((d) => (
                          <label className="chip" key={d.value}>
                            <input
                              type="checkbox"
                              checked={days.includes(d.value)}
                              onChange={() => toggle(days, setDays, d.value)}
                            />
                            <span>{d.label}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend>Best time of day <small>(choose any)</small></legend>
                      <div className="chips">
                        {TIMES.map((t) => (
                          <label className="chip" key={t.value}>
                            <input
                              type="checkbox"
                              checked={times.includes(t.value)}
                              onChange={() => toggle(times, setTimes, t.value)}
                            />
                            <span>{t.label}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend>Ideal event length</legend>
                      <div className="opts">
                        {LENGTHS.map((l) => (
                          <label className="opt" key={l.value}>
                            <input
                              type="radio"
                              name="length"
                              checked={length === l.value}
                              onChange={() => setLength(l.value)}
                            />
                            <span>{l.label}{l.em && <em>{l.em}</em>}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <p className={`err${showErr && !stepValid(1) ? ' show' : ''}`}>
                      Please choose at least one day, one time slot and an event length.
                    </p>
                    <div className="nav">
                      <button type="button" className="btn-ghost" onClick={goBack}>← Back</button>
                      <button type="button" className="btn-primary" onClick={goNext}>Next: the event →</button>
                    </div>
                  </div>

                  {/* STEP 3 */}
                  <div className={`step${step === 2 ? ' active' : ''}`}>
                    <h2>What should we do?</h2>
                    <p className="hint">You&apos;re designing this. Tell us the kind of event and topics you&apos;d show up for.</p>
                    <fieldset>
                      <legend>Event formats you&apos;d attend <small>(choose any)</small></legend>
                      <div className="chips">
                        {FORMATS.map((f) => (
                          <label className="chip" key={f.value}>
                            <input
                              type="checkbox"
                              checked={formats.includes(f.value)}
                              onChange={() => toggle(formats, setFormats, f.value)}
                            />
                            <span>{f.label}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend>Topics you want covered <small>(choose any)</small></legend>
                      <div className="chips">
                        {TOPICS.map((t) => (
                          <label className="chip" key={t.value}>
                            <input
                              type="checkbox"
                              checked={topics.includes(t.value)}
                              onChange={() => toggle(topics, setTopics, t.value)}
                            />
                            <span>{t.label}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <div className="field">
                      <label htmlFor="idea">
                        Your event idea{' '}
                        <small style={{ color: 'var(--s-muted)', fontWeight: 400 }}>(optional, but we read every one)</small>
                      </label>
                      <textarea
                        id="idea"
                        placeholder="e.g. A Saturday hands-on day on full-arch cases with a lab tech walking through the design live"
                        value={idea}
                        onChange={(e) => setIdea(e.target.value)}
                      />
                    </div>
                    <fieldset>
                      <legend>How important are CE credits?</legend>
                      <div className="opts">
                        {CE.map((c) => (
                          <label className="opt" key={c.value}>
                            <input
                              type="radio"
                              name="ce"
                              checked={ce === c.value}
                              onChange={() => setCe(c.value)}
                            />
                            <span>{c.label}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <p className={`err${showErr && !stepValid(2) ? ' show' : ''}`}>
                      Please choose at least one event format.
                    </p>
                    <div className="nav">
                      <button type="button" className="btn-ghost" onClick={goBack}>← Back</button>
                      <button type="button" className="btn-primary" onClick={goNext}>Last step →</button>
                    </div>
                  </div>

                  {/* STEP 4 */}
                  <div className={`step${step === 3 ? ' active' : ''}`}>
                    <h2>Where should we send your invite?</h2>
                    <p className="hint">When an event matches your answers, you&apos;ll hear first.</p>
                    <div className="grid2">
                      <div className="field">
                        <label htmlFor="fname">First name *</label>
                        <input id="fname" type="text" autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                      </div>
                      <div className="field">
                        <label htmlFor="lname">Last name *</label>
                        <input id="lname" type="text" autoComplete="family-name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
                      </div>
                    </div>
                    <div className="field">
                      <label htmlFor="email">Work email *</label>
                      <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div className="grid2">
                      <div className="field">
                        <label htmlFor="phone">
                          Mobile <small style={{ color: 'var(--s-muted)', fontWeight: 400 }}>(optional)</small>
                        </label>
                        <input id="phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
                      </div>
                      <div className="field">
                        <label htmlFor="zip">Practice ZIP code *</label>
                        <input id="zip" type="text" inputMode="numeric" maxLength={10} autoComplete="postal-code" value={zip} onChange={(e) => setZip(e.target.value)} />
                      </div>
                    </div>
                    <div className="field">
                      <label htmlFor="practice">Practice name</label>
                      <input id="practice" type="text" autoComplete="organization" value={practice} onChange={(e) => setPractice(e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="role">Your role *</label>
                      <select id="role" value={role} onChange={(e) => setRole(e.target.value)}>
                        <option value="">Select…</option>
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </div>
                    <label className="consent">
                      <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                      <span>
                        I agree that Synergy 3D may contact me about events and related updates. You can
                        unsubscribe at any time.
                      </span>
                    </label>
                    <p className={`err${(showErr && !stepValid(3)) || submitError ? ' show' : ''}`}>
                      {submitError || 'Please fill in the required fields, use a valid email, and tick the consent box.'}
                    </p>
                    <div className="nav">
                      <button type="button" className="btn-ghost" onClick={goBack}>← Back</button>
                      <button type="submit" className="btn-primary" disabled={submitting}>
                        {submitting ? 'Sending…' : 'Submit my preferences'}
                      </button>
                    </div>
                    <p className="fine">
                      We never share your details. Survey responses are used only to plan Synergy 3D events.
                    </p>
                  </div>
                </form>
              </>
            ) : (
              <div className="done">
                <div className="tick">✓</div>
                <h2>Thank you, you&apos;re on the list.</h2>
                <p>We&apos;ll use your answers to pick our cities, dates and formats.</p>
                <p>When an event matches your preferences, your invite comes first.</p>
                <p style={{ marginTop: 18 }}>
                  <Link href="/">Back to synergy3d.net →</Link>
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="how">
          <h3>Why we&apos;re asking before we plan</h3>
          <div className="cols">
            <div>
              <b>Events in your city</b>
              <p>We&apos;ll host in the cities with the most interest, not wherever is convenient for us.</p>
            </div>
            <div>
              <b>On your schedule</b>
              <p>Your answers decide whether it&apos;s a Tuesday evening, a Saturday morning or a full-day workshop.</p>
            </div>
            <div>
              <b>Courses you asked for</b>
              <p>From full-arch workflows to in-office printing, the courses come from your suggestions.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

/* All selectors are namespaced under `.s3d-survey` and custom properties are
   prefixed (`--s-*`) so nothing here overrides the site's global tokens. */
const SURVEY_CSS = `
.s3d-survey{
  --s-navy:#07101f; --s-ink:#0a1530; --s-ink-2:#374263; --s-muted:#6b7a99; --s-muted-dark:#8a9abf;
  --s-card:#ffffff; --s-line:#dfe5f1; --s-light:#f0f4fb;
  --s-accent:#1e56d9; --s-accent-hover:#1847b8; --s-accent-light:#5b9aff; --s-accent-ink:#ffffff; --s-accent-soft:#eef3ff;
  --s-warn:#c2412d;
  color:#fff; line-height:1.55;
}
.s3d-survey *{box-sizing:border-box}
.s3d-survey .wrap{max-width:1120px;margin:0 auto;padding:0 20px}
.s3d-survey h1 em{font-style:italic;color:var(--s-accent-light)}

.s3d-survey .hero{display:grid;grid-template-columns:1.05fr .95fr;gap:56px;align-items:start;padding:40px 0 72px}
.s3d-survey .hero{display:grid;grid-template-columns:1.05fr .95fr;gap:56px;align-items:start;padding:120px 0 72px}
.s3d-survey .eyebrow{display:inline-block;font-size:13px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--s-accent-light);margin-bottom:18px;border:1px solid rgba(91,154,255,.35);background:rgba(30,86,217,.12);padding:6px 12px;border-radius:99px;line-height:1.5}
.s3d-survey h1{font-family:var(--font-serif),Georgia,serif;font-weight:600;font-size:clamp(34px,4.6vw,54px);line-height:1.06;letter-spacing:-.02em;margin:0 0 20px}
.s3d-survey .lede{font-size:18px;color:var(--s-muted-dark);max-width:34em;margin:0 0 28px}
.s3d-survey .asks{list-style:none;padding:0;margin:0 0 32px;display:grid;gap:14px}
.s3d-survey .asks li{display:flex;gap:14px;align-items:flex-start;font-size:16px}
.s3d-survey .asks b{display:block;font-weight:600}
.s3d-survey .asks small{color:var(--s-muted-dark);font-size:14.5px}
.s3d-survey .num{flex:0 0 30px;height:30px;border-radius:50%;background:rgba(30,86,217,.22);color:var(--s-accent-light);font-weight:600;font-size:14px;display:grid;place-items:center}
.s3d-survey .proof{display:flex;flex-wrap:wrap;gap:10px 22px;font-size:14px;color:var(--s-muted-dark);border-top:1px solid rgba(255,255,255,.1);padding-top:20px}
.s3d-survey .proof span::before{content:"✓";color:var(--s-accent-light);font-weight:700;margin-right:7px}

.s3d-survey .card{background:var(--s-card);color:var(--s-ink);border:1px solid var(--s-line);border-radius:20px;padding:30px;box-shadow:0 1px 0 rgba(15,27,45,.03),0 24px 60px -20px rgba(0,0,0,.55);position:sticky;top:84px;scroll-margin-top:80px}
.s3d-survey .progress{display:flex;align-items:center;gap:12px;margin-bottom:22px}
.s3d-survey .bar{flex:1;height:6px;background:var(--s-line);border-radius:99px;overflow:hidden}
.s3d-survey .bar i{display:block;height:100%;width:25%;background:var(--s-accent);border-radius:99px;transition:width .35s ease}
.s3d-survey .step-label{font-size:13px;color:var(--s-muted);white-space:nowrap}
.s3d-survey .step{display:none}
.s3d-survey .step.active{display:block;animation:s3dfade .3s ease}
@keyframes s3dfade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.s3d-survey .step h2{font-family:var(--font-serif),Georgia,serif;font-weight:600;font-size:24px;letter-spacing:-.01em;margin:0 0 4px;color:var(--s-ink)}
.s3d-survey .step .hint{color:var(--s-ink-2);font-size:14.5px;margin:0 0 20px}

.s3d-survey fieldset{border:0;padding:0;margin:0 0 22px}
.s3d-survey legend,.s3d-survey .lbl{font-weight:600;font-size:15px;margin-bottom:10px;display:block;padding:0}
.s3d-survey legend small,.s3d-survey .lbl small{font-weight:400;color:var(--s-muted)}
.s3d-survey .chips{display:flex;flex-wrap:wrap;gap:8px}
.s3d-survey .chip{position:relative}
.s3d-survey .chip input{position:absolute;opacity:0;inset:0;cursor:pointer;margin:0}
.s3d-survey .chip span{display:inline-block;padding:9px 14px;border:1.5px solid var(--s-line);border-radius:99px;font-size:14.5px;background:#fff;transition:all .15s ease;user-select:none}
.s3d-survey .chip input:hover + span{border-color:#b7c4de}
.s3d-survey .chip input:checked + span{background:var(--s-accent);border-color:var(--s-accent);color:var(--s-accent-ink)}
.s3d-survey .chip input:focus-visible + span{outline:3px solid rgba(30,86,217,.35);outline-offset:2px}
.s3d-survey .opts{display:grid;gap:8px}
.s3d-survey .opt{position:relative;display:block}
.s3d-survey .opt input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}
.s3d-survey .opt span{display:flex;justify-content:space-between;gap:10px;padding:12px 14px;border:1.5px solid var(--s-line);border-radius:12px;font-size:15px;transition:all .15s ease}
.s3d-survey .opt span em{font-style:normal;color:var(--s-muted);font-size:13.5px}
.s3d-survey .opt input:checked + span{border-color:var(--s-accent);background:var(--s-accent-soft)}
.s3d-survey .opt input:focus-visible + span{outline:3px solid rgba(30,86,217,.35);outline-offset:2px}
.s3d-survey .grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.s3d-survey .field{margin-bottom:14px}
.s3d-survey .field label{display:block;font-size:14px;font-weight:500;margin-bottom:6px;color:var(--s-ink)}
.s3d-survey input[type=text],.s3d-survey input[type=email],.s3d-survey input[type=tel],.s3d-survey select,.s3d-survey textarea{width:100%;font:inherit;font-size:15px;color:var(--s-ink);padding:11px 13px;border:1.5px solid var(--s-line);border-radius:10px;background:#fff;transition:border-color .15s}
.s3d-survey textarea{min-height:84px;resize:vertical}
.s3d-survey input:focus,.s3d-survey select:focus,.s3d-survey textarea:focus{outline:none;border-color:var(--s-accent)}
.s3d-survey .other-in{margin-top:10px}
.s3d-survey .consent{display:flex;gap:10px;align-items:flex-start;font-size:13.5px;color:var(--s-ink-2);margin:6px 0 4px}
.s3d-survey .consent input{margin-top:3px;accent-color:var(--s-accent)}
.s3d-survey .err{color:var(--s-warn);font-size:13.5px;margin:-6px 0 14px;display:none}
.s3d-survey .err.show{display:block}

.s3d-survey .nav{display:flex;gap:10px;justify-content:space-between;margin-top:8px}
.s3d-survey button{font:inherit;font-weight:600;font-size:15.5px;border-radius:12px;padding:13px 22px;cursor:pointer;border:0;transition:transform .05s ease,background .15s}
.s3d-survey button:active{transform:translateY(1px)}
.s3d-survey .btn-primary{background:var(--s-accent);color:var(--s-accent-ink);flex:1}
.s3d-survey .btn-primary:hover{background:var(--s-accent-hover)}
.s3d-survey .btn-primary[disabled]{opacity:.6;cursor:wait}
.s3d-survey .btn-ghost{background:transparent;color:var(--s-ink-2);border:1.5px solid var(--s-line)}
.s3d-survey .fine{font-size:12.5px;color:var(--s-muted);text-align:center;margin:14px 0 0}

.s3d-survey .done{text-align:center;padding:20px 4px}
.s3d-survey .done .tick{width:62px;height:62px;border-radius:50%;background:var(--s-accent-soft);color:var(--s-accent);display:grid;place-items:center;font-size:30px;margin:0 auto 18px}
.s3d-survey .done h2{font-family:var(--font-serif),Georgia,serif;font-size:28px;margin:0 0 10px;color:var(--s-ink)}
.s3d-survey .done p{color:var(--s-ink-2);margin:0 0 8px}
.s3d-survey .done a{color:var(--s-accent)}

.s3d-survey .how{padding:64px 0;background:var(--s-light);color:var(--s-ink);box-shadow:0 0 0 100vmax var(--s-light);clip-path:inset(0 -100vmax)}
.s3d-survey .how h3{font-family:var(--font-serif),Georgia,serif;font-weight:600;font-size:30px;letter-spacing:-.01em;margin:0 0 30px;max-width:20em}
.s3d-survey .cols{display:grid;grid-template-columns:repeat(3,1fr);gap:28px}
.s3d-survey .cols div b{display:block;font-size:17px;margin-bottom:6px}
.s3d-survey .cols div p{margin:0;color:var(--s-ink-2);font-size:15px}

.s3d-survey .mobile-cta{display:none}
@media (max-width:900px){
  .s3d-survey .mobile-cta{display:block;text-align:center;background:var(--s-accent);color:#fff;text-decoration:none;font-weight:600;padding:14px;border-radius:12px;margin:-6px 0 28px}
  .s3d-survey .hero{grid-template-columns:1fr;gap:32px;padding-top:84px;padding-bottom:48px}
  .s3d-survey .card{position:static;padding:22px}
  .s3d-survey .cols{grid-template-columns:1fr}
}
@media (max-width:480px){ .s3d-survey .grid2{grid-template-columns:1fr} }
`;
