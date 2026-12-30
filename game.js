(() => {
  const ROUNDS = [
    {
      topic: "คัดกรองข้อมูลฝึกโมเดล",
      prompt:
        "โมเดลแยกภาพผลไม้ถูกฝึกด้วยภาพแอปเปิลสีแดงอย่างเดียว 100 รูป เมื่อส่งภาพแอปเปิลสีเขียวเข้ามา โมเดลมีแนวโน้มทำนายอย่างไร",
      choices: [
        "ทายว่าไม่ใช่แอปเปิล เพราะข้อมูลฝึกขาดความหลากหลายของสี",
        "ทายถูกทันที เพราะระบบรู้จักผลไม้ทุกสีตั้งแต่ต้น",
        "หยุดทำงานและลบข้อมูลฝึกเดิมออกทั้งหมด"
      ],
      answer: 0,
      explain:
        "โมเดลเรียนรู้ตามตัวอย่างที่ได้รับ หากข้อมูลฝึกเอนเอียง ระบบจะคาดการณ์พลาดเมื่อเจอข้อมูลนอกกลุ่มเดิม"
    },
    {
      topic: "จับอาการตอบลวงของ AI",
      prompt:
        "นักเรียนถาม AI ให้สรุปชื่อหนังสือเรียนท้องถิ่นที่เพิ่งจัดทำใหม่ ระบบตอบชื่อผู้แต่งและเลขหน้าอย่างมั่นใจทั้งที่ไม่มีข้อมูล ควรทำอย่างไร",
      choices: [
        "เชื่อคำตอบทันที เพราะสำนวนการเขียนดูเป็นทางการ",
        "ตรวจเทียบชื่อหนังสือและเลขหน้ากับเอกสารต้นฉบับก่อนอ้างอิง",
        "ส่งคำถามเดิมซ้ำอีกครั้งเพื่อดูว่าคำตอบยังเหมือนเดิมหรือไม่"
      ],
      answer: 1,
      explain:
        "โมเดลภาษาสร้างคำตามความน่าจะเป็น ไม่ใช่การค้นข้อเท็จจริง จึงต้องตรวจสอบกับแหล่งต้นทางทุกครั้ง"
    },
    {
      topic: "ปรับคำสั่งให้ตรงโจทย์",
      prompt:
        "ต้องการให้ AI ช่วยสรุปหน้าที่ออร์แกเนลล์ของเซลล์สำหรับนักเรียน ม.4 แบบกระชับ 3 ข้อ คำสั่งใดได้ผลลัพธ์ตรงจุดที่สุด",
      choices: [
        "อธิบายเรื่องเซลล์ให้หน่อย",
        "เขียนรายงานชีววิทยาเรื่องเซลล์ให้ยาวและละเอียดที่สุด",
        "สรุปหน้าที่ออร์แกเนลล์หลัก 3 อย่าง สำหรับ ม.4 ใช้ภาษาง่ายข้อละ 1 บรรทัด"
      ],
      answer: 2,
      explain:
        "การระบุระดับผู้เรียน จำนวนข้อ และรูปแบบคำตอบช่วยลดความกำกวมและทำให้คำตอบนำไปใช้ต่อได้ทันที"
    },
    {
      topic: "เลือกตัวแปรให้โมเดลจำแนก",
      prompt:
        "ต้องการสร้างโมเดลแยกข้อความหลอกลวงออกจากประกาศโรงเรียน ข้อมูลชุดใดช่วยให้ระบบจำแนกได้แม่นยำที่สุด",
      choices: [
        "ชื่อโดเมนผู้ส่ง ลิงก์แนบ และข้อความเร่งรัดให้โอนเงิน",
        "สีพื้นหลังของหน้าจอที่นักเรียนใช้เปิดอ่าน",
        "วันในสัปดาห์ที่นักเรียนเปิดอ่านข้อความ"
      ],
      answer: 0,
      explain:
        "ตัวแปรที่สะท้อนพฤติกรรมหลอกลวงโดยตรงช่วยให้โมเดลสร้างเกณฑ์จำแนกได้ชัดเจนกว่าข้อมูลที่ไม่เกี่ยวข้อง"
    },
    {
      topic: "ใช้ AI อย่างโปร่งใสในชั้นเรียน",
      prompt:
        "เมื่อใช้ AI ช่วยร่างหัวข้อโครงงานวิจัยในชั้นเรียน แนวปฏิบัติใดเหมาะสมและรับผิดชอบต่อการเรียนรู้มากที่สุด",
      choices: [
        "คัดลอกคำตอบทั้งหมดส่งเป็นผลงานของตนเองทันที",
        "ใช้เป็นแนวทางคิดต่อ ตรวจข้อมูลจริง และระบุส่วนที่ใช้ AI ช่วย",
        "สลับคำเชื่อมบางคำเพื่อไม่ให้ครูผู้สอนสังเกตเห็น"
      ],
      answer: 1,
      explain:
        "การใช้ AI อย่างมีจริยธรรมคือใช้ช่วยขยายมุมมอง ตรวจสอบความถูกต้องด้วยตนเอง และเปิดเผยการใช้งานอย่างตรงไปตรงมา"
    }
  ];

  const roundLabel = document.getElementById("game-round");
  const scoreLabel = document.getElementById("game-score");
  const accLabel = document.getElementById("game-accuracy");
  const topicEl = document.getElementById("game-topic");
  const promptEl = document.getElementById("game-prompt");
  const choicesEl = document.getElementById("game-choices");
  const feedbackEl = document.getElementById("game-feedback");
  const nextBtn = document.getElementById("game-next");
  const resetBtn = document.getElementById("game-reset");
  const summaryEl = document.getElementById("game-summary");
  const boardEl = document.getElementById("game-board");
  const summaryScoreEl = document.getElementById("summary-score");
  const summaryListEl = document.getElementById("summary-list");
  const copyBtn = document.getElementById("copy-summary");
  const copyHelpEl = document.getElementById("copy-help");
  const angleInput = document.getElementById("prism-angle");
  const angleOut = document.getElementById("prism-angle-val");

  let index = 0;
  let score = 0;
  let answered = 0;
  let locked = false;
  const results = [];

  if (angleInput && angleOut) {
    angleInput.addEventListener("input", () => {
      const val = Number(angleInput.value);
      angleOut.textContent = `${val}\u00A0องศา`;
      if (typeof window.setPrismAngle === "function") {
        window.setPrismAngle(val);
      }
    });
  }

  function updateHUD() {
    if (roundLabel) {
      roundLabel.textContent = `${Math.min(index + 1, ROUNDS.length)} / ${ROUNDS.length}`;
    }
    if (scoreLabel) {
      scoreLabel.textContent = `${score} / ${ROUNDS.length}`;
    }
    if (accLabel) {
      const pct = answered ? Math.round((score / answered) * 100) : 0;
      accLabel.textContent = `${pct}%`;
    }
  }

  function renderRound() {
    const item = ROUNDS[index];
    locked = false;
    if (summaryEl) summaryEl.hidden = true;
    if (boardEl) boardEl.hidden = false;

    if (topicEl) topicEl.textContent = item.topic;
    if (promptEl) promptEl.textContent = item.prompt;
    if (feedbackEl) {
      feedbackEl.textContent = "";
      feedbackEl.removeAttribute("data-state");
    }
    if (nextBtn) {
      nextBtn.disabled = true;
      nextBtn.textContent =
        index === ROUNDS.length - 1 ? "ดูผลสรุปการทดลอง" : "ไปด่านถัดไป";
    }

    if (choicesEl) {
      choicesEl.innerHTML = "";
      const legend = document.createElement("legend");
      legend.className = "visually-hidden";
      legend.textContent = "เลือกคำตอบสำหรับด่านนี้";
      choicesEl.appendChild(legend);

      item.choices.forEach((text, i) => {
        const label = document.createElement("label");
        label.className = "choice-opt";
        label.dataset.index = String(i);
        const input = document.createElement("input");
        input.type = "radio";
        input.name = "round-choice";
        input.value = String(i);
        input.addEventListener("change", () => handlePick(i, label));
        const span = document.createElement("span");
        span.textContent = text;
        label.append(input, span);
        choicesEl.appendChild(label);
      });
    }

    updateHUD();
  }

  function handlePick(pickIndex, pickedLabel) {
    if (locked) return;
    locked = true;
    answered += 1;

    const item = ROUNDS[index];
    const isCorrect = pickIndex === item.answer;
    if (isCorrect) score += 1;
    results.push({ topic: item.topic, ok: isCorrect });

    const allOpts = choicesEl ? Array.from(choicesEl.querySelectorAll(".choice-opt")) : [];
    allOpts.forEach((opt, i) => {
      opt.dataset.locked = "true";
      const inp = opt.querySelector("input");
      if (inp) inp.disabled = true;
      if (i === item.answer) {
        opt.dataset.result = "correct";
      } else if (opt === pickedLabel && !isCorrect) {
        opt.dataset.result = "wrong";
      }
    });

    if (feedbackEl) {
      feedbackEl.dataset.state = isCorrect ? "correct" : "wrong";
      feedbackEl.textContent = isCorrect
        ? `ถูกต้อง: ${item.explain}`
        : `ยังไม่ตรงเกณฑ์: ${item.explain}`;
    }

    if (typeof window.setPrismAngle === "function") {
      const shift = (index + 1) * 6 * (isCorrect ? 1 : -1);
      window.setPrismAngle(shift);
      if (angleInput && angleOut) {
        angleInput.value = String(shift);
        angleOut.textContent = `${shift}\u00A0องศา`;
      }
    }

    if (nextBtn) {
      nextBtn.disabled = false;
      nextBtn.focus();
    }

    updateHUD();
  }

  function renderSummary() {
    if (boardEl) boardEl.hidden = true;
    if (summaryEl) summaryEl.hidden = false;
    const pct = Math.round((score / ROUNDS.length) * 100);
    if (summaryScoreEl) {
      summaryScoreEl.textContent = `ได้ ${score} จาก ${ROUNDS.length} คะแนน (${pct}%)`;
    }
    if (summaryListEl) {
      summaryListEl.innerHTML = "";
      results.forEach((r) => {
        const li = document.createElement("li");
        const name = document.createElement("span");
        name.textContent = r.topic;
        const status = document.createElement("span");
        status.className = "summary-status";
        status.dataset.ok = String(r.ok);
        status.textContent = r.ok ? "ผ่านเกณฑ์" : "ควรทบทวน";
        li.append(name, status);
        summaryListEl.appendChild(li);
      });
    }
    if (copyHelpEl) copyHelpEl.textContent = "";
  }

  function resetGame() {
    index = 0;
    score = 0;
    answered = 0;
    results.length = 0;
    if (typeof window.setPrismAngle === "function") {
      window.setPrismAngle(0);
    }
    if (angleInput && angleOut) {
      angleInput.value = "0";
      angleOut.textContent = "0\u00A0องศา";
    }
    renderRound();
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      if (index < ROUNDS.length - 1) {
        index += 1;
        renderRound();
      } else {
        renderSummary();
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", resetGame);
  }

  document.querySelectorAll("[data-restart-game]").forEach((el) => {
    el.addEventListener("click", () => {
      resetGame();
    });
  });

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const pct = Math.round((score / ROUNDS.length) * 100);
      const lines = [
        `ผลสรุปการเล่น PrismAI: ${score}/${ROUNDS.length} คะแนน (${pct}%)`,
        ...results.map((r, i) => `${i + 1}. ${r.topic}: ${r.ok ? "ผ่านเกณฑ์" : "ควรทบทวน"}`)
      ];
      const payload = lines.join("\n");
      try {
        await navigator.clipboard.writeText(payload);
        if (copyHelpEl) copyHelpEl.textContent = "คัดลอกผลสรุปสำหรับวางในใบงานแล้ว";
      } catch {
        if (copyHelpEl) copyHelpEl.textContent = "เบราว์เซอร์ไม่อนุญาตให้คัดลอกอัตโนมัติ กรุณาจดคะแนนจากหน้าจอ";
      }
    });
  }

  // Accessible Switcher tabs for Before/After comparison
  document.querySelectorAll("[data-switch]").forEach((root) => {
    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));

    const activate = (targetTab, moveFocus) => {
      tabs.forEach((tab, idx) => {
        const active = tab === targetTab;
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
        if (panels[idx]) panels[idx].hidden = !active;
      });
      if (moveFocus) targetTab.focus();
    };

    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => activate(tab, false));
      tab.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          activate(tabs[(idx + 1) % tabs.length], true);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          activate(tabs[(idx - 1 + tabs.length) % tabs.length], true);
        }
      });
    });
  });

  // One reveal that survives no script
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-in"));
  }

  renderRound();
})();
