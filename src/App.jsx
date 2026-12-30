import { useEffect, useState } from "react";
import LightRays from "./components/reactbits/LightRays.jsx";
import SpotlightCard from "./components/reactbits/SpotlightCard.jsx";
import FadeContent from "./components/reactbits/FadeContent.jsx";
import { ROUNDS, COMPARISONS, SKILLS, FAQS } from "./data/gameData.js";

const STORAGE_KEY = "prismai_student_profile_v1";

function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return { name: "", number: "", classroom: "" };
}

export default function App() {
  const [navRetracted, setNavRetracted] = useState(false);
  const [motionOK, setMotionOK] = useState(false);
  const [lightPaused, setLightPaused] = useState(false);
  const [prismAngle, setPrismAngle] = useState(-14);

  // Student info for classroom research (stored locally only)
  const [profile, setProfile] = useState(loadProfile);

  // Game state
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [picked, setPicked] = useState(null);
  const [hintShown, setHintShown] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [results, setResults] = useState([]);
  const [finished, setFinished] = useState(false);
  const [exportHelp, setExportHelp] = useState("");

  // Switcher tab state
  const [activeTab, setActiveTab] = useState(0);

  // Mount-time reduced-motion detection (React Bits backgrounds.md pattern)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setMotionOK(!mq.matches);
      if (mq.matches) setLightPaused(true);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Retracting nav on downward scroll
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y > 120 && y > lastY + 8) {
          setNavRetracted(true);
        } else if (y < lastY - 8 || y <= 80) {
          setNavRetracted(false);
        }
        lastY = y;
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Persist optional student profile locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  const currentRound = ROUNDS[roundIdx];
  const isLocked = picked !== null;
  const accuracy = answered ? Math.round((score / answered) * 100) : 0;
  const progressPct = Math.round(((finished ? ROUNDS.length : roundIdx + (isLocked ? 1 : 0)) / ROUNDS.length) * 100);

  function handlePick(choiceIndex) {
    if (isLocked) return;
    const isCorrect = choiceIndex === currentRound.answer;
    setPicked(choiceIndex);
    setAnswered((prev) => prev + 1);
    if (isCorrect) setScore((prev) => prev + 1);
    setResults((prev) => [
      ...prev,
      {
        round: currentRound.id,
        topic: currentRound.topic,
        ok: isCorrect,
        usedHint: hintShown
      }
    ]);
    // Shift prism beam angle subtly in response to answer
    const nextAngle = Math.max(-30, Math.min(30, (roundIdx + 1) * 5 * (isCorrect ? 1 : -1)));
    setPrismAngle(nextAngle);
  }

  function handleShowHint() {
    if (hintShown || isLocked) return;
    setHintShown(true);
    setHintsUsed((prev) => prev + 1);
  }

  function handleNext() {
    if (roundIdx < ROUNDS.length - 1) {
      setRoundIdx((prev) => prev + 1);
      setPicked(null);
      setHintShown(false);
    } else {
      setFinished(true);
    }
  }

  function handleReset() {
    setRoundIdx(0);
    setScore(0);
    setAnswered(0);
    setPicked(null);
    setHintShown(false);
    setHintsUsed(0);
    setResults([]);
    setFinished(false);
    setExportHelp("");
    setPrismAngle(-14);
  }

  async function handleCopySummary() {
    const pct = Math.round((score / ROUNDS.length) * 100);
    const header = [
      profile.name ? `ชื่อ: ${profile.name}` : null,
      profile.classroom ? `ห้อง: ${profile.classroom}` : null,
      profile.number ? `เลขที่: ${profile.number}` : null
    ]
      .filter(Boolean)
      .join(" | ");

    const lines = [
      "ผลสรุปการทดลองเกม PrismAI (งานวิจัยในชั้นเรียน)",
      header || null,
      `คะแนนรวม: ${score}/${ROUNDS.length} (${pct}%) | ใช้คำใบ้: ${hintsUsed} ครั้ง`,
      ...results.map(
        (r) =>
          `${r.round}. ${r.topic}: ${r.ok ? "ผ่านเกณฑ์" : "ควรทบทวน"}${r.usedHint ? " (ใช้คำใบ้)" : ""}`
      )
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setExportHelp("คัดลอกผลสรุปสำหรับวางในใบงานแล้ว");
    } catch {
      setExportHelp("เบราว์เซอร์ไม่อนุญาตให้คัดลอกอัตโนมัติ กรุณากดปุ่มดาวน์โหลด CSV แทน");
    }
  }

  function handleDownloadCSV() {
    const pct = Math.round((score / ROUNDS.length) * 100);
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [
      ["ชื่อ-สกุล", "ห้องเรียน", "เลขที่", "คะแนนที่ได้", "คะแนนเต็ม", "ร้อยละ", "จำนวนครั้งที่ใช้คำใบ้", "รายละเอียดรายด่าน"],
      [
        profile.name || "ไม่ระบุ",
        profile.classroom || "ไม่ระบุ",
        profile.number || "ไม่ระบุ",
        score,
        ROUNDS.length,
        `${pct}%`,
        hintsUsed,
        results.map((r) => `ด่าน${r.round}:${r.ok ? "ผ่าน" : "ทบทวน"}`).join(" ; ")
      ]
    ];
    const csv = "\uFEFF" + rows.map((r) => r.map(esc).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `prismai-result-${profile.number || "student"}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setExportHelp("ดาวน์โหลดไฟล์ผลคะแนน (.csv) เรียบร้อยแล้ว");
  }

  function handleTabKeyDown(e, idx) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveTab((idx + 1) % COMPARISONS.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveTab((idx - 1 + COMPARISONS.length) % COMPARISONS.length);
    }
  }

  return (
    <>
      <a className="skip" href="#main">
        ข้ามไปที่เกม
      </a>

      <header className="site-header">
        <div className="research-banner">
          <div className="container research-banner__inner">
            <span>ชิ้นงานเว็บเกมเพื่อการวิจัยในชั้นเรียน ระดับมัธยมศึกษา</span>
            <span>ขับเคลื่อนด้วย React Bits พร้อมเผยแพร่บน GitHub Pages</span>
          </div>
        </div>
        <nav className={`site-nav${navRetracted ? " is-retracted" : ""}`} aria-label="เมนูหลัก">
          <div className="container site-nav__inner">
            <a className="wordmark" href="#top" aria-label="PrismAI หน้าแรก">
              PrismAI
            </a>
            <ul className="nav-links">
              <li><a href="#game">เล่นเกม</a></li>
              <li><a href="#compare">เปรียบเทียบคำสั่ง</a></li>
              <li><a href="#skills">ทักษะที่ฝึก</a></li>
              <li><a href="#faq">คำถามในชั้นเรียน</a></li>
            </ul>
            <div className="nav-actions">
              <a className="btn btn--clear btn--nav" href="#game">
                เข้าสู่ด่านทดลอง
              </a>
            </div>
          </div>
        </nav>
      </header>

      <main id="main">
        <section className="hero" id="top">
          <div className="hero__art" aria-hidden="true">
            {motionOK && (
              <LightRays
                raysOrigin="top-right"
                raysColor="#1982c4"
                raysSpeed={lightPaused ? 0 : 0.45}
                lightSpread={0.75}
                rayLength={2.4}
                rayDensity={1.15}
                tilt={prismAngle}
                raySharpness={0.32}
                glow={0.45}
                haze={0.22}
                atmosphere={0.18}
                intensity={0.9}
                followMouse={!lightPaused}
                mouseInfluence={0.08}
                cursorShadow={false}
                clickPulse={false}
                intro={false}
                lightMode={true}
                opacity={0.72}
                maxDevicePixelRatio={2}
              />
            )}
          </div>

          <div className="container hero__grid">
            <div className="hero__copy">
              <h1>เล่นให้ทันวิธีคิดของ AI</h1>
              <p className="lead">
                เว็บเกมทดลองสำหรับนักเรียนมัธยม ฝึกแยกข้อมูล จับคำตอบลวง และปรับคำสั่ง AI พร้อมบันทึกผลสำหรับงานวิจัยในชั้นเรียน
              </p>
              <div className="hero__actions">
                <a className="btn" href="#game">
                  เริ่มเล่นด่านแรก
                </a>
                <a className="btn btn--clear" href="#compare">
                  ดูตัวอย่างคำสั่ง
                </a>
              </div>
            </div>
            <div className="hero__light-ctl">
              {motionOK && (
                <button
                  className="loop-btn"
                  type="button"
                  aria-pressed={lightPaused}
                  onClick={() => setLightPaused((p) => !p)}
                >
                  {lightPaused ? "เปิดแสงเคลื่อนไหว" : "พักแสงเคลื่อนไหว"}
                </button>
              )}
            </div>
          </div>
        </section>

        <section className="section section--tight" id="game" aria-label="ลานเล่นเกม PrismAI">
          <div className="container">
            <div className="game-stage">
              <div className="student-bar" aria-label="ข้อมูลผู้เรียนสำหรับใบงานวิจัย (ไม่บังคับ)">
                <div className="student-field">
                  <label htmlFor="st-name">ชื่อ-สกุล (ไม่บังคับ)</label>
                  <input
                    id="st-name"
                    type="text"
                    placeholder="เช่น กานดา ใจดี"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  />
                </div>
                <div className="student-field student-field--sm">
                  <label htmlFor="st-room">ห้องเรียน</label>
                  <input
                    id="st-room"
                    type="text"
                    placeholder="ม.4/1"
                    value={profile.classroom}
                    onChange={(e) => setProfile({ ...profile, classroom: e.target.value })}
                  />
                </div>
                <div className="student-field student-field--xs">
                  <label htmlFor="st-num">เลขที่</label>
                  <input
                    id="st-num"
                    type="text"
                    inputMode="numeric"
                    placeholder="12"
                    value={profile.number}
                    onChange={(e) => setProfile({ ...profile, number: e.target.value })}
                  />
                </div>
              </div>

              <div className="game-hud">
                <dl className="hud-metrics">
                  <div className="hud-metric">
                    <dt>ด่านปัจจุบัน</dt>
                    <dd className="num">
                      {Math.min(roundIdx + 1, ROUNDS.length)} / {ROUNDS.length}
                    </dd>
                  </div>
                  <div className="hud-metric">
                    <dt>คะแนนสะสม</dt>
                    <dd className="num">
                      {score} / {ROUNDS.length}
                    </dd>
                  </div>
                  <div className="hud-metric">
                    <dt>ความแม่นยำ</dt>
                    <dd className="num">{accuracy}%</dd>
                  </div>
                </dl>

                <div className="prism-dial">
                  <label htmlFor="prism-angle">มุมแสงปริซึม</label>
                  <input
                    id="prism-angle"
                    type="range"
                    min="-30"
                    max="30"
                    step="2"
                    value={prismAngle}
                    onChange={(e) => setPrismAngle(Number(e.target.value))}
                  />
                  <output htmlFor="prism-angle">{prismAngle}&nbsp;องศา</output>
                </div>
              </div>

              <div className="progress-track" aria-hidden="true">
                <div className="progress-fill" style={{ transform: `scaleX(${progressPct / 100})` }} />
              </div>

              {!finished ? (
                <FadeContent
                  key={`round-${roundIdx}`}
                  trigger="mount"
                  duration={0.38}
                  ease="power2.out"
                  initialOpacity={0}
                >
                  <div className="game-board">
                    <div className="game-board__head">
                      <h2 className="game-topic">{currentRound.topic}</h2>
                      <button
                        className="btn btn--clear btn--nav"
                        type="button"
                        disabled={hintShown || isLocked}
                        onClick={handleShowHint}
                      >
                        {hintShown ? "เปิดคำใบ้แล้ว" : "ขอคำใบ้ (1 ครั้ง)"}
                      </button>
                    </div>

                    <p className="game-prompt">{currentRound.prompt}</p>

                    {hintShown && (
                      <p className="game-hint" role="note">
                        คำใบ้: {currentRound.hint}
                      </p>
                    )}

                    <fieldset className="game-choices">
                      <legend className="visually-hidden">เลือกคำตอบสำหรับด่านนี้</legend>
                      {currentRound.choices.map((text, i) => {
                        let resultState;
                        if (isLocked) {
                          if (i === currentRound.answer) resultState = "correct";
                          else if (i === picked) resultState = "wrong";
                        }

                        return (
                          <SpotlightCard
                            key={i}
                            theme="light"
                            spotlightColor="#1982c4"
                            intensity={0.2}
                            borderGlow={0.55}
                            spotlightSize={260}
                            className="choice-spotlight"
                            data-result={resultState}
                            data-locked={isLocked ? "true" : undefined}
                          >
                            <label className="choice-opt">
                              <input
                                type="radio"
                                name={`round-${roundIdx}`}
                                value={i}
                                checked={picked === i}
                                disabled={isLocked}
                                onChange={() => handlePick(i)}
                              />
                              <span>{text}</span>
                            </label>
                          </SpotlightCard>
                        );
                      })}
                    </fieldset>

                    <p
                      className="game-feedback"
                      role="status"
                      aria-live="polite"
                      data-state={
                        isLocked
                          ? picked === currentRound.answer
                            ? "correct"
                            : "wrong"
                          : undefined
                      }
                    >
                      {isLocked
                        ? picked === currentRound.answer
                          ? `ถูกต้อง: ${currentRound.explain}`
                          : `ยังไม่ตรงเกณฑ์: ${currentRound.explain}`
                        : ""}
                    </p>

                    <div className="game-foot">
                      <button className="btn btn--clear" type="button" onClick={handleReset}>
                        เริ่มรอบใหม่
                      </button>
                      <button
                        className="btn"
                        type="button"
                        disabled={!isLocked}
                        onClick={handleNext}
                      >
                        {roundIdx === ROUNDS.length - 1 ? "ดูผลสรุปการทดลอง" : "ไปด่านถัดไป"}
                      </button>
                    </div>
                  </div>
                </FadeContent>
              ) : (
                <FadeContent
                  key="summary"
                  trigger="mount"
                  duration={0.42}
                  ease="power2.out"
                  initialOpacity={0}
                >
                  <div className="game-summary">
                    <h2 className="game-topic">สรุปผลการทดลองครบทั้ง 5 ด่าน</h2>
                    <p className="summary-score">
                      ได้ {score} จาก {ROUNDS.length} คะแนน ({Math.round((score / ROUNDS.length) * 100)}%)
                    </p>
                    <p className="summary-meta">
                      {profile.name ? `ผู้เรียน: ${profile.name} ` : ""}
                      {profile.classroom ? `ห้อง ${profile.classroom} ` : ""}
                      {profile.number ? `เลขที่ ${profile.number} ` : ""}
                      ใช้คำใบ้ทั้งหมด {hintsUsed} ครั้ง
                    </p>

                    <ul className="summary-list">
                      {results.map((r) => (
                        <li key={r.round}>
                          <span>
                            ด่าน {r.round} {r.topic}
                            {r.usedHint ? " (ใช้คำใบ้)" : ""}
                          </span>
                          <span className="summary-status" data-ok={String(r.ok)}>
                            {r.ok ? "ผ่านเกณฑ์" : "ควรทบทวน"}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="summary-actions">
                      <button className="btn" type="button" onClick={handleReset}>
                        เล่นรอบใหม่อีกครั้ง
                      </button>
                      <button className="btn btn--clear" type="button" onClick={handleCopySummary}>
                        คัดลอกผลสรุปสำหรับใบงาน
                      </button>
                      <button className="btn btn--clear" type="button" onClick={handleDownloadCSV}>
                        ดาวน์โหลดผลคะแนน (.csv)
                      </button>
                    </div>
                    <p className="copy-help" aria-live="polite">
                      {exportHelp}
                    </p>
                  </div>
                </FadeContent>
              )}
            </div>
          </div>
        </section>

        <section className="section" id="compare">
          <div className="container">
            <div className="section-head">
              <h2>ก่อนและหลังปรับคำสั่ง AI</h2>
              <p className="lead">
                เทียบความต่างระหว่างคำสั่งแบบกว้างกับคำสั่งที่ระบุบริบทชัดเจนในงานเรียนจริง
              </p>
            </div>

            <div className="switch">
              <div className="switch-bar" role="tablist" aria-label="หัวข้อเปรียบเทียบคำสั่ง">
                {COMPARISONS.map((item, idx) => (
                  <button
                    key={item.id}
                    role="tab"
                    id={`tab-${item.id}`}
                    aria-selected={activeTab === idx}
                    aria-controls={item.id}
                    tabIndex={activeTab === idx ? 0 : -1}
                    type="button"
                    onClick={() => setActiveTab(idx)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {COMPARISONS.map((item, idx) => (
                <section
                  key={item.id}
                  className="switch-panel"
                  role="tabpanel"
                  id={item.id}
                  aria-labelledby={`tab-${item.id}`}
                  hidden={activeTab !== idx}
                >
                  <div className="switch-panel__col">
                    <span className="switch-panel__label">ก่อนปรับคำสั่ง</span>
                    <p className="switch-panel__quote">{item.beforePrompt}</p>
                    <p className="switch-panel__note">{item.beforeNote}</p>
                  </div>
                  <div className="switch-panel__col">
                    <span className="switch-panel__label">หลังระบุบริบท</span>
                    <p className="switch-panel__quote">{item.afterPrompt}</p>
                    <p className="switch-panel__note">{item.afterNote}</p>
                  </div>
                </section>
              ))}
            </div>
          </div>
        </section>

        <section className="section section--wide-gap" id="skills">
          <div className="container">
            <div className="section-head">
              <h2>สี่ทักษะ AI ที่ฝึกผ่านเกม</h2>
              <p className="lead">
                แต่ละด่านเชื่อมโยงกับหลักการพื้นฐานของปัญญาประดิษฐ์ที่นักเรียนมัธยมใช้ได้จริงในห้องเรียน
              </p>
            </div>
            <ul className="skill-rows">
              {SKILLS.map((s) => (
                <li key={s.title}>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section" id="specs">
          <div className="container">
            <div className="section-head">
              <h2>ความพร้อมสำหรับชั้นเรียนและ GitHub Pages</h2>
              <p className="lead">
                สร้างด้วย React + Vite และ React Bits พร้อมระบบ Deploy อัตโนมัติขึ้น GitHub Pages
              </p>
            </div>
            <div className="table-wrap">
              <table className="spec-table">
                <thead>
                  <tr>
                    <th scope="col">หัวข้อ</th>
                    <th scope="col">รายละเอียดการใช้งาน</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">อุปกรณ์ที่รองรับ</th>
                    <td>คอมพิวเตอร์ห้องปฏิบัติการ แท็บเล็ต และสมาร์ตโฟนผ่านเว็บเบราว์เซอร์สมัยใหม่</td>
                  </tr>
                  <tr>
                    <th scope="row">การเก็บข้อมูลวิจัย</th>
                    <td>ส่งออกเป็นข้อความสำหรับใบงานหรือไฟล์ .csv รองรับภาษาไทยใน Excel และ Google Sheets</td>
                  </tr>
                  <tr>
                    <th scope="row">การอัปเดตโจทย์</th>
                    <td>แก้ไขโจทย์และคำใบ้ในไฟล์ src/data/gameData.js แล้ว push ขึ้นสาขา main</td>
                  </tr>
                  <tr>
                    <th scope="row">ข้อมูลงานวิจัยในชั้นเรียน</th>
                    <td>
                      รายวิชา <span className="fill">ระบุรายวิชาและระดับชั้น</span> โดย{" "}
                      <span className="fill">ระบุชื่อผู้วิจัย</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="section section--wide-gap" id="faq">
          <div className="container">
            <div className="section-head">
              <h2>คำถามที่พบบ่อยในชั้นเรียน</h2>
              <p className="lead">ตอบข้อสงสัยสำคัญก่อนนำลิงก์เว็บเกมไปใช้ทดลองกับนักเรียน</p>
            </div>
            <div className="faq-list">
              {FAQS.map((item, idx) => (
                <details className="faq-item" key={item.q} open={idx === 0}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section section--band" aria-label="เริ่มเล่นรอบใหม่">
          <div className="container close-band">
            <div className="close-band__copy">
              <h2>พร้อมทดลองเล่นรอบใหม่แล้วหรือยัง</h2>
              <p>กลับขึ้นไปที่ลานทดลองเพื่อเริ่มนับคะแนนใหม่ทั้ง 5 ด่าน หรือปรับมุมแสงปริซึมระหว่างเล่น</p>
            </div>
            <div className="close-band__action">
              <a className="btn" href="#game" onClick={handleReset}>
                กลับไปเริ่มเล่นเกม
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <a className="wordmark" href="#top" aria-label="PrismAI กลับด้านบน">
                PrismAI
              </a>
              <p>ชิ้นงานเว็บเกมประกอบงานวิจัยในชั้นเรียนด้านความรู้เท่าทันเทคโนโลยี AI สำหรับนักเรียนมัธยมศึกษา</p>
            </div>
            <div className="footer-col">
              <h3>ส่วนในหน้า</h3>
              <ul>
                <li><a href="#game">ลานเล่นเกม</a></li>
                <li><a href="#compare">เปรียบเทียบคำสั่ง</a></li>
                <li><a href="#skills">ทักษะที่ฝึก</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h3>ข้อมูลประกอบ</h3>
              <ul>
                <li><a href="#specs">ความพร้อมใช้งาน</a></li>
                <li><a href="#faq">คำถามในชั้นเรียน</a></li>
                <li><a href="#top">กลับขึ้นด้านบน</a></li>
              </ul>
            </div>
            <div className="footer-col footer-col--wide">
              <h3>การเผยแพร่</h3>
              <ul>
                <li><a href="#specs">Deploy อัตโนมัติผ่าน GitHub Pages</a></li>
                <li><a href="#faq">วิธีแก้ไขโจทย์ใน src/data/gameData.js</a></li>
              </ul>
            </div>
          </div>
          <div className="footer-colophon">
            <span>PrismAI เว็บเกมเพื่อการศึกษาในชั้นเรียน</span>
            <span>ข้อมูลผู้เรียนเก็บเฉพาะในเบราว์เซอร์ของผู้ใช้</span>
          </div>
        </div>
      </footer>
    </>
  );
}
