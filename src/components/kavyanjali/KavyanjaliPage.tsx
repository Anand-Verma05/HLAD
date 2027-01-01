"use client";
/* eslint-disable @next/next/no-img-element -- media is pre-sized WebP with hand-written srcsets */

import { Fragment, useEffect, useRef } from "react";
import Link from "next/link";
import "lenis/dist/lenis.css";
import "./kavyanjali.css";
import { startKavyanjali, hindiDigits } from "./kavyanjali-motion";
import { Silhouette, SilhouetteDefs } from "./Silhouette";
import { ghazalCouplet, highlights, lineups, partnerEmail, partnerStats, pastPartners } from "@/src/data/kavyanjali";

const M = "/kavyanjali/media";
const years = Object.keys(lineups).map(Number).sort((a, b) => a - b);
const daad = [
  ["वाह", "इरशाद", "मुकर्रर", "क्या बात है"],
  ["बहुत ख़ूब", "सुब्हान-अल्लाह", "वाह वाह", "फिर से"],
];
// the jharokha arch, drawn twice (inner and outer outline)
const archPath =
  "M0 134V62L1.28 49.68A7.43 7.43 0 0 1 5.06 37.89A7.43 7.43 0 0 1 11.18 27.12A7.43 7.43 0 0 1 19.38 17.84A7.43 7.43 0 0 1 29.32 10.44Q38.6 8.2 40 0Q41.4 8.2 50.68 10.44A7.43 7.43 0 0 1 60.62 17.84A7.43 7.43 0 0 1 68.82 27.12A7.43 7.43 0 0 1 74.94 37.89A7.43 7.43 0 0 1 78.72 49.68L80 62V134Z";

/** A couplet whose lines slide up from behind a mask as they scroll in. */
function Sher({ lines, className = "sher" }: { lines: string[]; className?: string }) {
  return (
    <p className={className} lang="hi">
      {lines.map((line) => (
        <span key={line} className="clip">
          <span>{line.split(" ").map((w, i) => <Fragment key={i}>{i > 0 && " "}{w.includes("-") ? <span className="nb">{w}</span> : w}</Fragment>)}</span>
        </span>
      ))}
    </p>
  );
}

// each word is its own span so the second line can appear word by word while held
const words = (line: string) => line.split(" ").map((w, i) => <Fragment key={i}><span className="w">{w}</span> </Fragment>);

export function KavyanjaliPage() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => startKavyanjali(root.current!, years), []);

  return (
    <div ref={root} className="kv" data-scene="night" lang="hi">
      <SilhouetteDefs />

      {/* ============ GATE ============ */}
      <div className="gate">
        <canvas className="sky" aria-hidden="true" />
        <p className="ghint">
          <span className="dot" />
          ठहरिए, सितारे क़रीब आएँगे
          <small className="label mouse">Rest your cursor anywhere in the sky</small>
          <small className="label touch">Rest a finger anywhere on the sky</small>
        </p>
        <div className="in">
          <img
            className="wm" src={`${M}/wordmark-900.webp`} srcSet={`${M}/wordmark-500.webp 500w, ${M}/wordmark-900.webp 900w`}
            sizes="(max-width:700px) 62vw, 430px" width={900} height={249} alt="काव्यांजलि" fetchPriority="high"
          />
          <p className="sub">महफ़िल सजी है</p>
          <div className="bar"><i /></div>
          <div className="go">
            <button className="enter">तशरीफ़ रखिए</button>
            <button className="label quiet">enter without sound</button>
          </div>
        </div>
      </div>

      <header className="bar-top">
        <div className="l">
          <a className="name" href="#top">काव्यांजलि</a>
          <Link className="label home" href="/">← HLAD</Link>
        </div>
        <div className="r label">
          <span className="clock">7:58 PM</span>
          <button className="snd label" aria-pressed="false"><i /><span>Sound</span></button>
          <a className="cta" href="#partners">Partner</a>
        </div>
      </header>

      <main id="top">
        {/* ============ 1. THE JHAROKHA ============ */}
        <section className="hero" data-scene="night">
          <canvas className="sky" aria-hidden="true" />
          <div className="photo">
            <video muted loop playsInline preload="auto" disablePictureInPicture />
            <div className="tint" />
          </div>
          <svg className="orn" viewBox="0 0 80 134" preserveAspectRatio="none" aria-hidden="true">
            <path d={archPath} transform="translate(40 134) scale(1.065 1.04) translate(-40 -134)" />
            <path className="o2" d={archPath} transform="translate(40 134) scale(1.12 1.075) translate(-40 -134)" />
          </svg>
          <div className="shade" />
          <p className="tl hf">एक शाम<br />प्रेम, हास्य और<br />ग़ज़लों के नाम।</p>
          <p className="tr label hf">The mushaira<br />NIT Kurukshetra<br />Every autumn</p>
          <h1 className="word"><span>काव्यांजलि</span></h1>
          <span className="cue label hf">Scroll to enter</span>
          <div className="seat">
            <h2>
              <span className="clip"><span>शमा जल चुकी है,</span></span>
              <span className="clip"><span><em>आइए, बैठिए।</em></span></span>
            </h2>
          </div>
        </section>

        {/* ============ 2. MEHFIL ============ */}
        <section className="mehfil" data-scene="paper">
          <div>
            <span className="label hi kicker">महफ़िल</span>
            <Sher lines={["हैं और भी दुनिया में सुख़न-वर बहुत अच्छे", "कहते हैं कि ‘ग़ालिब’ का है अंदाज़-ए-बयाँ और"]} />
            <span className="by" data-rise>— मिर्ज़ा ग़ालिब</span>
            <p className="gist" lang="en" data-rise>The world has many fine poets, they say, but the way Ghalib tells it is something else.</p>
          </div>
          <p className="own" data-rise>शेर काग़ज़ पर अधूरा रहता है।<br />उसे पूरा करती है<br />सुनने वाले की एक “वाह”।</p>
        </section>

        {/* ============ 3. PREM ============ */}
        <section className="ch" data-scene="night">
          <div className="ghost" data-drift>प्रेम</div>
          <div className="head label"><span className="hi">पहला पहर</span><span>Love</span></div>
          <h2><span className="clip"><span>प्रेम</span></span></h2>
          <Sher lines={["पत्ता पत्ता बूटा बूटा हाल हमारा जाने है", "जाने न जाने गुल ही न जाने बाग़ तो सारा जाने है"]} />
          <span className="by" data-rise>— मीर तक़ी मीर</span>
          <div className="wide" data-rise>
            <img
              src={`${M}/lights-1280.webp`} srcSet={`${M}/lights-720.webp 720w, ${M}/lights-1280.webp 1280w`} sizes="100vw"
              loading="lazy" decoding="async" alt="Phone lights across the ground, seen from behind the stage" data-par
            />
          </div>
        </section>

        {/* ============ 4. HASYA ============ */}
        <section className="ch two" data-scene="night">
          <div className="ghost" data-drift>हास्य</div>
          <div className="head label"><span className="hi">दूसरा पहर</span><span>Laughter</span></div>
          <figure data-rise>
            <div className="arch">
              <img
                src={`${M}/laugh-880.webp`} srcSet={`${M}/laugh-560.webp 560w, ${M}/laugh-880.webp 880w`} sizes="(max-width:800px) 70vw, 31vw"
                loading="lazy" decoding="async" alt="Listeners laughing and clapping" data-par
              />
            </div>
          </figure>
          <div>
            <h2><span className="clip"><span>हास्य</span></span></h2>
            <Sher lines={["हम आह भी करते हैं तो हो जाते हैं बदनाम", "वो क़त्ल भी करते हैं तो चर्चा नहीं होता"]} />
            <span className="by" data-rise>— अकबर इलाहाबादी</span>
          </div>
        </section>

        {/* ============ 5. GHAZAL ============ */}
        <section className="ghazal" data-scene="ink">
          <video className="room" muted loop playsInline preload="none" />
          <div className="veil" />
          <div className="wah">वाह</div>
          <span className="kicker label hi">तीसरा पहर · ग़ज़ल</span>
          <p className="misra a">{words(ghazalCouplet.misra1)}</p>
          <p className="misra b">{words(ghazalCouplet.misra2)}</p>
          <div className="holdbox">
            <button className="hold" aria-label="Press and hold to hear the second line">
              <svg viewBox="0 0 132 132"><circle className="track" cx="66" cy="66" r="64" /><circle className="prog" cx="66" cy="66" r="64" /></svg>
              <span>थामे रखिए<small className="label">hold</small></span>
            </button>
          </div>
          <div className="after">
            <span className="by">— {ghazalCouplet.poet}</span>
            <button className="label hi again">मुकर्रर</button>
          </div>
        </section>

        {/* ============ 6. DAAD ============ */}
        <section className="daad" data-scene="paper">
          <div className="top">
            <span className="label hi">दाद</span>
            <p className="own" data-rise>सुनने वालों की भी<br />एक ज़बान होती है।</p>
          </div>
          {daad.map((row, r) => (
            <div key={r} className="mq" data-mq={r === 0 ? 1 : -1} aria-hidden={r > 0}>
              {/* three copies so the loop is seamless */}
              {[0, 1, 2].flatMap((copy) => row.map((w) => (
                <Fragment key={`${copy}-${w}`}><span>{w}</span><i>✦</i></Fragment>
              )))}
            </div>
          ))}
          <div className="gloss">
            <div data-rise><h3>इरशाद</h3><span className="label">irshād</span><p lang="en">“Go on.” Said before the first line, to tell the poet the room is ready.</p></div>
            <div data-rise><h3>वाह</h3><span className="label">wāh</span><p lang="en">Said the instant a line lands, not saved for the end.</p></div>
            <div data-rise><h3>मुकर्रर</h3><span className="label">mukarrar</span><p lang="en">“Once more.” A request to hear the couplet again.</p></div>
            <div data-rise><h3>दाद</h3><span className="label">dād</span><p lang="en">All of the above: the listener&apos;s share of the poem.</p></div>
          </div>
        </section>

        {/* ============ 7. THE YEARS ============ */}
        <section className="years" data-scene="ink">
          <div className="top">
            <h2 data-rise>आवाज़ें बदलती रहीं,<br /><em>महफ़िल वही रही।</em></h2>
            <span className="label hi">साल दर साल</span>
          </div>
          <div className="ywrap">
            <button className="ynav label" data-step="1"><i aria-hidden="true">↑</i>Next<br />year</button>
            <div
              className="year-big" tabIndex={0} role="slider" aria-label="Year" data-lenis-prevent-wheel
              aria-valuemin={years[0]} aria-valuemax={years[years.length - 1]} aria-valuenow={years[years.length - 1]}
            >
              <div className="ystrip">
                {[...years].reverse().map((y) => <span key={y}>{hindiDigits(y)}</span>)}
              </div>
            </div>
            <button className="ynav label" data-step="-1">Previous<br />year<i aria-hidden="true">↓</i></button>
          </div>
          {years.map((y, yi) => (
              <div key={y} className="lineup" hidden>
                {/* Both rows scroll sideways on phones: focusable, so the arrow keys can scroll them too. */}
                <div className="row" tabIndex={0} role="group" aria-label={`Poets of ${y}`}>
                  {lineups[y].map((p, k) => (
                    <div key={k} className={p.lead ? "niche lead" : "niche"}>
                      <div className="fr">
                        <div className="in">{p.img ? <img src={p.img} alt={p.name} /> : <Silhouette variant={k + yi} />}</div>
                      </div>
                      <h3>{p.name}</h3>
                    </div>
                  ))}
                </div>
              </div>
          ))}

          <div className="stars">
            <div className="head label"><span className="hi">इसी मंच से</span><span>Voices this stage has hosted</span></div>
            <h3 className="title" data-rise>कुछ नाम, जो यहाँ पढ़ चुके हैं।</h3>
            <div className="starrow" tabIndex={0} role="group" aria-label="Voices this stage has hosted">
              {highlights.map((h, i) => (
                <article key={i} className="niche star" data-rise>
                  <span className="yr">{hindiDigits(h.year)}</span>
                  <div className="fr">
                    <div className="in">{h.img ? <img src={h.img} alt={h.name} /> : <Silhouette variant={i * 2 + 1} />}</div>
                  </div>
                  <h3>{h.name}</h3>
                  <p>{h.note}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ============ 8. PARTNERS ============ */}
        <section className="partners" id="partners" data-scene="night" lang="en">
          <div>
            <span className="label">For partners</span>
            <h2 data-rise>Partner with Kavyanjali.</h2>
            <p className="lead" data-rise>
              Kavyanjali is the mushaira of Confluence, the annual cultural festival of NIT Kurukshetra. Once a year it fills the
              Sports Ground with people who have come to listen.
            </p>
            <a className="pill" href={`mailto:${partnerEmail}?subject=Partnering%20with%20Kavyanjali`} data-rise>
              Get in touch <span aria-hidden="true">→</span>
            </a>
            <p className="backed label" data-rise>Past partners · {pastPartners.join(" · ")}</p>
          </div>
          <div className="nums">
            {partnerStats.map(({ value, label }) => (
              <div key={label.join(" ")} data-rise>
                <b>{value.toLocaleString("en-IN")}+</b>
                <span className="label">{label[0]}<br />{label[1]}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ============ 9. END ============ */}
        <section className="end" data-scene="paper">
          <div>
            <Sher lines={["अब तो जाते हैं बुत-कदे से ‘मीर’", "फिर मिलेंगे अगर ख़ुदा लाया"]} />
            <span className="by" data-rise>— मीर तक़ी मीर</span>
            <h2><span className="clip"><span>फिर मिलेंगे।</span></span></h2>
          </div>
          <footer className="label">
            <span>Kavyanjali · Confluence</span>
            <Link href="/">Hindi Literary &amp; Debating Club, NIT Kurukshetra</Link>
          </footer>
        </section>
      </main>

      <audio src={`${M}/crowd-audio.mp3`} preload="none" />
    </div>
  );
}
