import { useMemo, useState } from 'react'

const DEMO_SUBJECT = '0x8f3a9c2e41b7d05f6a1c8e93b2d47f0a5c6e21d8'
const DEMO_ISSUER = '0x4c1e77a09d3b52e8f6a4c0d91b7e38f2a5d6c8b1'

const TYPES = {
  builder: {
    label: 'Verified builder',
    schema: 'string role, uint8 score, string evidence',
    icon: '◆',
    fields: ['role = "builder"', 'score = 9', 'evidence = "github.com/acme/shipped-mvp"'],
  },
  delivery: {
    label: 'Work delivered',
    schema: 'string client, uint8 rating, string scope',
    icon: '✓',
    fields: ['client = "Acme Labs"', 'rating = 5', 'scope = "48h gasless integration"'],
  },
  identity: {
    label: 'Identity verified',
    schema: 'string handle, string platform, bool verified',
    icon: '●',
    fields: ['handle = "@alex"', 'platform = "X"', 'verified = true'],
  },
}

function randomHex(bytes = 32) {
  const chars = '0123456789abcdef'
  let out = ''
  for (let i = 0; i < bytes * 2; i++) out += chars[Math.floor(Math.random() * chars.length)]
  return out
}

function makeUID() {
  return `0x${randomHex(32)}`
}

function shortAddr(addr) {
  if (!addr) return ''
  if (addr.length <= 14) return addr
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

function StepRow({ state, children }) {
  return (
    <div className={`step-row ${state}`}>
      <span className={`icon ${state}`}>{state === 'done' ? '✓' : state === 'active' ? '•' : '○'}</span>
      <span>{children}</span>
    </div>
  )
}

function ScoreRing({ score }) {
  const angle = Math.round((score / 100) * 360)
  return (
    <div
      className="ring"
      style={{ background: `conic-gradient(#22d3a7 ${angle}deg, #232838 ${angle}deg)` }}
    >
      <div className="ring-inner">
        <div className="ring-num">{score}</div>
        <div className="ring-label">trust score</div>
      </div>
    </div>
  )
}

function TrustWidget() {
  const [stage, setStage] = useState('form') // form | issuing | issued | verify
  const [subject, setSubject] = useState('')
  const [type, setType] = useState('builder')
  const [steps, setSteps] = useState({ schema: 'pending', sign: 'pending', publish: 'pending' })
  const [uid, setUid] = useState('')
  const [history, setHistory] = useState([])

  const shownSubject = subject.trim() || DEMO_SUBJECT
  const t = TYPES[type]

  async function issue(e) {
    e?.preventDefault?.()
    setStage('issuing')
    setSteps({ schema: 'active', sign: 'pending', publish: 'pending' })
    await sleep(700)
    setSteps({ schema: 'done', sign: 'active', publish: 'pending' })
    await sleep(900)
    setSteps({ schema: 'done', sign: 'done', publish: 'active' })
    await sleep(900)
    const id = makeUID()
    setUid(id)
    setSteps({ schema: 'done', sign: 'done', publish: 'done' })
    setHistory((h) => [{ uid: id, type, at: 'just now' }, ...h])
    await sleep(400)
    setStage('issued')
  }

  function reset() {
    setStage('form')
    setSteps({ schema: 'pending', sign: 'pending', publish: 'pending' })
    setUid('')
  }

  const score = useMemo(() => 72 + Math.min(24, history.length * 6), [history.length])

  return (
    <div className="demo-card">
      <div className="demo-head">
        <div className="title">Live demo: onchain attestations</div>
        <div className="badge">Demo mode (no wallet needed)</div>
      </div>

      <div className="widget">
        {stage === 'form' && (
          <>
            <div className="widget-brand">
              <div className="app">TrustLayer (your app)</div>
              <h3>Attest a builder</h3>
              <p>Issue a verifiable, portable trust signal onchain.</p>
            </div>
            <form onSubmit={issue}>
              <div className="field">
                <label htmlFor="subject">Subject address</label>
                <input
                  id="subject"
                  type="text"
                  placeholder={DEMO_SUBJECT}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>
              <div className="chips">
                {Object.entries(TYPES).map(([key, v]) => (
                  <button
                    key={key}
                    type="button"
                    className={`chip ${type === key ? 'chip-active' : ''}`}
                    onClick={() => setType(key)}
                  >
                    <span className="chip-ic">{v.icon}</span> {v.label}
                  </button>
                ))}
              </div>
              <button className="btn btn-primary btn-full" type="submit">
                Issue attestation
              </button>
            </form>
            <div className="note">
              Signed with EIP-712, stored onchain with <b>EAS</b>. Portable across apps.
            </div>
          </>
        )}

        {stage === 'issuing' && (
          <div className="status-panel">
            <div className="spinner" />
            <h4>Issuing attestation</h4>
            <p>Attesting <b>{shortAddr(shownSubject)}</b> as {t.label.toLowerCase()}.</p>
            <div className="steps-list">
              <StepRow state={steps.schema}>Resolve schema ({t.label})</StepRow>
              <StepRow state={steps.sign}>Sign attestation (EIP-712)</StepRow>
              <StepRow state={steps.publish}>Publish onchain (EAS)</StepRow>
            </div>
            <div className="note" style={{ marginTop: 18 }}>
              The recipient keeps it forever. Any app can verify it.
            </div>
          </div>
        )}

        {stage === 'issued' && (
          <div className="status-panel" style={{ paddingTop: 10 }}>
            <div className="check-bubble">✓</div>
            <h4>Attestation issued</h4>
            <p>A portable trust signal that anyone can verify.</p>
            <div className="success-box">
              <div className="big"><span style={{ color: '#7ee6c8' }}>●</span> Onchain attestation</div>
              <div className="kv"><span className="k">Subject</span><span className="v">{shortAddr(shownSubject)}</span></div>
              <div className="kv"><span className="k">Type</span><span className="v">{t.label}</span></div>
              <div className="kv"><span className="k">Schema</span><span className="v">{t.schema}</span></div>
              <div className="kv"><span className="k">Attestation UID</span><span className="v">{shortAddr(uid)}</span></div>
              <div className="kv"><span className="k">Cost to recipient</span><span className="v free">$0.00</span></div>
            </div>
            <button className="btn btn-primary btn-full" style={{ marginTop: 16 }} onClick={() => setStage('verify')}>
              Verify this attestation
            </button>
            <button className="btn btn-ghost btn-full" style={{ marginTop: 10 }} onClick={reset}>
              Issue another
            </button>
          </div>
        )}

        {stage === 'verify' && (
          <div className="status-panel" style={{ paddingTop: 10 }}>
            <ScoreRing score={score} />
            <h4 style={{ marginTop: 14 }}>Trust card</h4>
            <p>{shortAddr(shownSubject)} looks legit.</p>
            <div className="success-box">
              <div className="big"><span style={{ color: '#7ee6c8' }}>●</span> Verified by attestations</div>
              <div className="kv"><span className="k">Attestations</span><span className="v">{history.length} onchain</span></div>
              <div className="kv"><span className="k">Latest</span><span className="v">{TYPES[history[0]?.type || 'builder'].label}</span></div>
              <div className="kv"><span className="k">Issuer</span><span className="v">{shortAddr(DEMO_ISSUER)}</span></div>
              <div className="kv"><span className="k">Revocable</span><span className="v">yes</span></div>
            </div>
            <div className="badges">
              {history.map((h) => (
                <span className="badge-item" key={h.uid}>
                  {TYPES[h.type].icon} {TYPES[h.type].label}
                </span>
              ))}
            </div>
            <button className="btn btn-ghost btn-full" style={{ marginTop: 16 }} onClick={reset}>
              Run demo again
            </button>
          </div>
        )}
      </div>

      <div className="compare">
        <div>
          <div className="label">Before (typical web3)</div>
          <ul className="bad">
            <li>Anonymous wallets everywhere</li>
            <li>Trust = screenshots in a bio</li>
            <li>Reputation locked in one app</li>
            <li>Sybil accounts farm rewards</li>
            <li>Every app re-verifies by hand</li>
          </ul>
        </div>
        <div>
          <div className="label">With TrustKit</div>
          <ul className="good">
            <li>Signed attestations onchain</li>
            <li>Proof anyone can verify</li>
            <li>Portable across apps & chains</li>
            <li>Human-backed identity signals</li>
            <li>One integration, reusable trust</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <>
      <div className="container">
        <nav className="nav">
          <div className="brand"><div className="logo">T</div> TrustKit</div>
          <div className="nav-links">
            <a className="hide-m" href="#how">How it works</a>
            <a className="hide-m" href="#pricing">Pricing</a>
            <a className="btn btn-primary btn-sm" href="#book">Get it built — $350</a>
          </div>
        </nav>

        <section className="hero">
          <div>
            <div className="pill">Frontier tech: EAS attestations / onchain trust</div>
            <h1>In web3, trust is a <span className="grad">screenshot. Fix it.</span></h1>
            <p className="lead">
              TrustKit adds verifiable attestations to your app: builders, delivered work, identity. Signed onchain, portable across apps, verifiable by anyone. Stop trusting anonymous wallets.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#book">Ship attestations in 48h</a>
              <a className="btn btn-ghost" href="#how">See how it works</a>
            </div>
            <div className="trust">
              <span><span className="dot" />EAS on Base, Optimism, Arbitrum, Ethereum</span>
              <span><span className="dot" />EIP-712 signed</span>
              <span><span className="dot" />Portable reputation</span>
            </div>
          </div>
          <TrustWidget />
        </section>
      </div>

      <div className="container section" id="problem">
        <div className="section-head">
          <h2>The trust gap killing web3 conversion</h2>
          <p>Onchain apps are full of anonymous wallets and zero context. Users can’t tell a serious builder from a bot, and every app rebuilds trust from scratch.</p>
        </div>
        <div className="grid-3">
          <div className="card">
            <div className="ic">1</div>
            <h3>No portable reputation</h3>
            <p>History is trapped inside one app. A great contributor starts at zero in the next one, and a scammer just mints a new wallet.</p>
          </div>
          <div className="card">
            <div className="ic">2</div>
            <h3>Sybil &amp; bot farms</h3>
            <p>Airdrops and grants get farmed by wallets with no real people behind them. You need proofs, not follower counts.</p>
          </div>
          <div className="card">
            <div className="ic">3</div>
            <h3>Manual verification</h3>
            <p>Teams check screenshots, DMs and GitHub links by hand. Slow, inconsistent, and easy to fake.</p>
          </div>
        </div>
      </div>

      <div className="container section" id="how">
        <div className="how">
          <div>
            <div className="section-head">
              <h2>How it works (under the hood)</h2>
              <p>TrustKit uses EAS, the Ethereum Attestation Service, so trust signals are standard, indexable and chain-agnostic.</p>
            </div>
            <div className="steps-list" style={{ gap: 16 }}>
              <StepRow state="done"><b>A schema is defined</b> — what you attest (builder, delivery, identity) and which fields it carries.</StepRow>
              <StepRow state="done"><b>The issuer signs</b> — EIP-712 signature, so the attestation is provably from your app or your users.</StepRow>
              <StepRow state="done"><b>It’s published onchain</b> — stored in the EAS registry with a UID anyone can look up and verify.</StepRow>
              <StepRow state="done"><b>Any app reads it</b> — your next integration checks the same UID and gets instant trust.</StepRow>
            </div>
            <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 20 }}>
              <b style={{ color: 'var(--text)' }}>Your result:</b> fewer fake users, faster manual review, and a reputation layer your product keeps forever.
            </p>
          </div>
          <div className="code-block">
            <div className="code-top"><span>issue-attestation.js</span><span>React / EAS</span></div>
            <pre>{`import { EAS, SchemaEncoder } from "@ethereum-attestation-service/eas-sdk";

const eas = new EAS(EAS_CONTRACT);
eas.connect(signer);

const schemaEncoder = new SchemaEncoder(
  "string role, uint8 score, string evidence"
);
const data = schemaEncoder.encodeData([
  { name: "role", value: "builder", type: "string" },
  { name: "score", value: 9, type: "uint8" },
  { name: "evidence", value: "github.com/acme/shipped-mvp", type: "string" },
]);

const tx = await eas.attest({
  schema: SCHEMA_UID,
  data: {
    recipient: builderAddress,
    data,
    revocable: true,
  },
});
const uid = await tx.wait(); // portable forever`} </pre>
          </div>
        </div>
      </div>

      <div className="container section" id="pricing">
        <div className="section-head">
          <h2>Fixed-scope. Shipped fast.</h2>
          <p>Productized integration so you know the price, the scope, and the delivery date before we start.</p>
        </div>
        <div className="pricing">
          <div className="price-card">
            <div className="plan">Starter</div>
            <div className="price">$250 <span>fixed</span></div>
            <div className="desc">A working attestation demo wired to your app UI.</div>
            <ul>
              <li>1 custom schema</li>
              <li>Issue + verify flow</li>
              <li>Deployed demo + handoff</li>
              <li>Testnet only</li>
            </ul>
            <a className="btn btn-ghost btn-full" href="#book">Choose Starter</a>
          </div>
          <div className="price-card featured">
            <div className="tag">BEST FOR MOST</div>
            <div className="plan">Standard</div>
            <div className="price">$350 <span>fixed</span></div>
            <div className="desc">Production-ready attestations integrated into your app.</div>
            <ul>
              <li>Everything in Starter</li>
              <li>Integrated into your real app</li>
              <li>2 schemas + trust card UI</li>
              <li>Revocation + gating logic</li>
              <li>48h delivery + docs</li>
            </ul>
            <a className="btn btn-primary btn-full" href="#book">Book Standard</a>
          </div>
          <div className="price-card">
            <div className="plan">Plus</div>
            <div className="price">$650 <span>fixed</span></div>
            <div className="desc">Multi-schema reputation system for apps that need depth.</div>
            <ul>
              <li>Everything in Standard</li>
              <li>Up to 4 schemas + scoring</li>
              <li>Sybil-resistance hooks</li>
              <li>Analytics + 14-day support</li>
            </ul>
            <a className="btn btn-ghost btn-full" href="#book">Choose Plus</a>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="cta-band" id="book">
          <div>
            <h2>Ready to give your users portable trust?</h2>
            <p>Get custom EAS attestations built for your app in 48 hours. Fixed price. 50% upfront, 50% on delivery.</p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <a className="btn btn-primary" href="mailto:branhamkola30@gmail.com?subject=TrustKit%20-%20Book%20a%2048h%20build&body=Hi%2C%20I%20want%20an%20attestation%20integration%20for%20my%20app.%0A%0AApp%3A%20%0AChain%3A%20%0AWhat%20to%20attest%3A%20%0ATimeline%3A%20">Book the 48h build</a>
            <a className="btn btn-ghost" href="https://github.com/ty45-cyber/Gaslesskit" target="_blank" rel="noreferrer">See previous work</a>
          </div>
        </div>
        <footer className="footer">
          <div>© {new Date().getFullYear()} TrustKit — portable onchain reputation.</div>
          <div>Built by a React/JS/Python/Rust dev. 1 slot per week.</div>
        </footer>
      </div>
    </>
  )
}
