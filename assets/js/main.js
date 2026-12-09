/**
 * 印准 · PrintParity 宣传主页交互逻辑 (v1.3.0)
 * 1. 全宽工作台可拖拽分屏画布（Canvas 760x440）
 * 2. 鼠标追踪聚光灯特效（Spotlight Cards）
 * 3. 滚动渐入动效（IntersectionObserver）
 * 4. 五大专业引擎品牌矩阵切换（纯效果表达，隐蔽内部技术细节）
 */

(function () {
  "use strict";

  // =========================================================================
  // 1. 可拖拽分屏对比画布
  // =========================================================================
  const stage = document.getElementById("scanner-stage");
  const canvas = document.getElementById("compare-canvas");
  const splitLine = document.getElementById("split-line");
  const modeButtons = document.querySelectorAll(".wb-btn");

  let splitRatio = 0.52;
  let isDragging = false;
  let animTick = 0;

  function setSplit(ratio) {
    splitRatio = Math.max(0.04, Math.min(0.96, ratio));
    if (splitLine) {
      splitLine.style.left = `${(splitRatio * 100).toFixed(2)}%`;
    }
  }

  function updateSplitFromClientX(clientX) {
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0) return;
    setSplit((clientX - rect.left) / rect.width);
  }

  if (stage) {
    stage.addEventListener("mousedown", (e) => {
      isDragging = true;
      updateSplitFromClientX(e.clientX);
    });
    window.addEventListener("mousemove", (e) => {
      if (isDragging) updateSplitFromClientX(e.clientX);
    });
    window.addEventListener("mouseup", () => {
      isDragging = false;
    });

    stage.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length > 0) {
          isDragging = true;
          updateSplitFromClientX(e.touches[0].clientX);
        }
      },
      { passive: true }
    );
    stage.addEventListener(
      "touchmove",
      (e) => {
        if (isDragging && e.touches.length > 0) {
          updateSplitFromClientX(e.touches[0].clientX);
        }
      },
      { passive: true }
    );
    window.addEventListener("touchend", () => {
      isDragging = false;
    });
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      modeButtons.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");
      setSplit(parseFloat(btn.dataset.split || "0.52"));
    });
  });

  function drawBaseArtwork(ctx, w, h) {
    ctx.fillStyle = "#06080f";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += 38) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += 38) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(18, 22, 32, 0.92)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 1.2;
    ctx.fillRect(46, 52, 668, 344);
    ctx.strokeRect(46, 52, 668, 344);

    ctx.fillStyle = "rgba(250, 250, 250, 0.92)";
    ctx.font = "bold 23px sans-serif";
    ctx.fillText("冷萃植物精粹精华液 · 净含量 250mL", 78, 108);

    ctx.fillStyle = "rgba(161, 161, 170, 0.88)";
    ctx.font = "15px sans-serif";
    ctx.fillText("主要成分：纯净水、天然植物萃取精华、维生素C、柠檬酸钠", 78, 154);
    ctx.fillText("生产批号：LOT-20261209       保质期：24 个月", 78, 190);
    ctx.fillText("执行标准：GB/T 29602-2026     贮存条件：阴凉干燥处避光保存", 78, 226);

    ctx.fillStyle = "rgba(228, 228, 231, 0.9)";
    for (let i = 0; i < 34; i++) {
      const barW = i % 3 === 0 ? 4 : 2;
      ctx.fillRect(78 + i * 7.5, 266, barW, 74);
    }
    ctx.font = "13px monospace";
    ctx.fillText("6 901234 567892", 84, 360);

    ctx.fillStyle = "rgba(59, 130, 246, 0.34)";
    ctx.fillRect(458, 254, 224, 108);
    ctx.strokeStyle = "rgba(96, 165, 250, 0.65)";
    ctx.strokeRect(458, 254, 224, 108);
    ctx.fillStyle = "rgba(250, 250, 250, 0.92)";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText("WHITE OVERPRINT", 498, 314);
  }

  function drawDiffBox(ctx, x, y, w, h, color, label) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    const tagW = label.length * 10 + 18;
    ctx.fillStyle = "rgba(5, 5, 7, 0.92)";
    ctx.fillRect(x, y - 21, tagW, 19);
    ctx.fillStyle = color;
    ctx.font = "bold 11px sans-serif";
    ctx.fillText(label, x + 6, y - 7);
    ctx.restore();
  }

  function renderFrame() {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const splitX = Math.round(w * splitRatio);
    const pulse = 0.7 + 0.3 * Math.sin(animTick * 0.08);

    ctx.clearRect(0, 0, w, h);

    // 左侧：传统像素对比
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, splitX, h);
    ctx.clip();

    drawBaseArtwork(ctx, w, h);

    ctx.fillStyle = "rgba(255, 77, 106, 0.45)";
    const noiseBoxes = [
      [74, 86, 390, 30],
      [74, 138, 456, 20],
      [74, 174, 428, 20],
      [74, 210, 444, 20],
      [44, 50, 672, 4],
      [44, 394, 672, 4],
      [76, 262, 260, 100],
      [456, 252, 228, 112],
    ];
    noiseBoxes.forEach(([bx, by, bw, bh]) => {
      ctx.strokeStyle = "rgba(255, 77, 106, 0.72)";
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, bw, bh);
      for (let sx = bx; sx < bx + bw; sx += 11) {
        ctx.fillRect(sx, by + (Math.sin(sx + animTick * 0.06) > 0 ? 0 : bh - 2), 3, 2);
      }
    });
    ctx.restore();

    // 右侧：印准智检
    ctx.save();
    ctx.beginPath();
    ctx.rect(splitX, 0, w - splitX, h);
    ctx.clip();

    drawBaseArtwork(ctx, w, h);

    drawDiffBox(ctx, 358, 170, 102, 28, `rgba(255, 77, 106, ${pulse})`, "改字 12→24");
    drawDiffBox(ctx, 476, 286, 188, 40, `rgba(255, 176, 32, ${pulse})`, "白色叠印漏印");
    drawDiffBox(ctx, 222, 262, 54, 82, `rgba(0, 229, 255, ${pulse})`, "条码断线");
    ctx.restore();

    animTick += 1;
    requestAnimationFrame(renderFrame);
  }

  if (canvas) {
    setSplit(0.52);
    requestAnimationFrame(renderFrame);
  }

  // =========================================================================
  // 2. 鼠标聚光灯追踪特效
  // =========================================================================
  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  // =========================================================================
  // 3. 滚动渐入动效
  // =========================================================================
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // =========================================================================
  // 4. 五大专业引擎矩阵
  // =========================================================================
  const ENGINES = {
    prismx: {
      code: "适用场景：精品礼盒 · 药包 · 多专色标签",
      title: "棱镜 · PrismX",
      tag: "全维度工艺透视引擎",
      summary:
        "专为高复杂度包装与多专色印刷工艺打造，能够像“光学棱镜”一样拆解复杂画面层次，提前透视肉眼难辨的印刷隐患，在大张超高清稿件下依然稳健如飞。",
      points: [
        ["白色叠印必报预警", "即使两稿表面一致，只要白字压底墨会漏印即第一时间拦截"],
        ["工艺专色智能剥离", "自动过滤刀版、折线、出血、白墨与光油层，聚焦真实图文"],
        ["设备色偏静默校准", "自动吸收跨输出设备的轻微整体色差，清晰锁定局部改色"],
        ["微标点毫厘级精测", "连「...」被替换成「…」等极细微排版变动也能精准捕获"]
      ],
      guarantee: "核心价值：高危工艺零漏检 · 极大降低重印赔付风险"
    },
    raycore: {
      code: "适用场景：日常接单 · 书刊画册 · 常规彩印",
      title: "曜影 · RayCore",
      tag: "毫秒级高精度主力引擎",
      summary:
        "历经海量真实印前样张验证的黄金主力引擎，以极快响应速度完成全版对齐与虚边消噪，兼顾日常大批量接单的高效率与零漏检品质。",
      points: [
        ["转曲虚边一键净化", "彻底告别文字转曲毛刺导致的满屏假差异"],
        ["整体移位智能重核", "局部挪位后自动重新贴合核对，挪位中的改字照常揪出"],
        ["刀版虚线自动归并", "周期性折线、刀版线智能归类，大幅减少无意义弹窗"],
        ["条码与细线同步守卫", "独立解码核对条码数据及细微线条增删"]
      ],
      guarantee: "核心价值：快准稳兼备 · 日常审校提效数倍"
    },
    visionai: {
      code: "适用场景：角标跨页移动 · 严苛防漏检品控",
      title: "智瞳 · VisionAI",
      tag: "多模态语义复核引擎",
      summary:
        "在精密视觉比对之上融合前沿多模态语义理解，像经验丰富的资深审校总监一样进行二次深度复核，大幅减少人工复查工作量。",
      points: [
        ["跨页孤立图标精准配对", "认证标、回收标等跨距离移动也能自动识别关联，不误报"],
        ["疑似高危区域二次抽检", "自动放大复查易漏检的微小差异，只升不降严守底线"],
        ["跨碎片语义智能归组", "将同一物件引发的零散差异框合而为一，审核列表清爽直观"],
        ["企业级安全合规隔离", "独立通道运行，严格守护客户原稿隐私安全"]
      ],
      guarantee: "核心价值：AI 总监级二次把关 · 审核工作量锐减"
    },
    structguard: {
      code: "适用场景：精密表格 · 说明书 · 防伪底纹",
      title: "衡矩 · StructGuard",
      tag: "精密结构守恒引擎",
      summary:
        "针对高密度文字说明书、精密表格与长线条版面设计，牢牢守护页面几何结构，杜绝局部形变带来的误判，让低反差细节无所遁形。",
      points: [
        ["版面结构严格守恒", "全面核查长直线、密集表格线与重复虚线的完整一致性"],
        ["智能防畸变保护", "自动修正不合理局部拉伸，确保线条与版式不失真"],
        ["多维差异分层呈现", "图文、色差与对齐状态清晰分栏，审校重点一眼直达"],
        ["印刷要素全面核验", "兼顾照片方向、裁切边界与独立叠印属性"]
      ],
      guarantee: "核心价值：守护精密版面 · 低反差小字稳稳拿捏"
    },
    origintrace: {
      code: "适用场景：高精度专色 · 复杂表格线 · 细笔画",
      title: "溯源 · OriginTrace",
      tag: "原稿级超精细核验引擎",
      summary:
        "直达原稿矢量级精度基准进行深度比对，专为对细笔画断笔、复杂表格缺线与专色还原有严苛要求的高端印件打造。",
      points: [
        ["原稿级精度对齐", "对照原始版面结构严控采样偏差，细微缺损不放过"],
        ["专色与表格专项强化", "重点打击表格断线、细笔画变浅或丢失等高危问题"],
        ["独立运行互不干扰", "与其余引擎并行协作，支持随时切换交叉验证"],
        ["全链路可追溯归档", "每次核验完整留痕，方便后续品质复盘与追责"]
      ],
      guarantee: "核心价值：直抵原稿精度 · 终结隐蔽断笔缺线隐患"
    }
  };

  const engineTabs = document.querySelectorAll(".engine-tab");
  const engineCode = document.getElementById("engine-code");
  const engineTitle = document.getElementById("engine-title");
  const engineTag = document.getElementById("engine-tag");
  const engineSummary = document.getElementById("engine-summary");
  const enginePoints = document.getElementById("engine-points");
  const engineGuarantee = document.getElementById("engine-guarantee");

  engineTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.dataset.engine;
      const data = ENGINES[key];
      if (!data) return;

      engineTabs.forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");

      engineCode.textContent = data.code;
      engineTitle.textContent = data.title;
      engineTag.textContent = data.tag;
      engineSummary.textContent = data.summary;
      enginePoints.innerHTML = data.points
        .map(([k, v]) => `<div class="ef-item"><strong>${k}</strong><span>${v}</span></div>`)
        .join("");
      if (engineGuarantee) {
        engineGuarantee.textContent = data.guarantee;
      }
    });
  });
})();
