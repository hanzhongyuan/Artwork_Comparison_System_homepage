/**
 * 印前智检 · compare_app 宣传主页交互逻辑
 * 1. 实时 Canvas 仿真对比面板（位移容差消噪 vs 传统逐像素噪点）
 * 2. 五大算法引擎 Tab 动态切换
 */

(function () {
  "use strict";

  // =========================================================================
  // 1. 仿真比对画布
  // =========================================================================
  const canvas = document.getElementById("compare-canvas");
  const hudStatus = document.getElementById("hud-status");
  const hudCount = document.getElementById("hud-count");
  const scannerTip = document.getElementById("scanner-tip");
  const modeButtons = document.querySelectorAll(".mode-btn");

  let currentMode = "tolerant"; // 'tolerant' | 'raw'
  let animTick = 0;

  /**
   * 绘制高精度印前局部比对仿真画面
   */
  function drawCompareCanvas() {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // 深色背景与精密标尺网格
    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(0, 229, 255, 0.07)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // 模拟包装盒局部稿件底版
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1.2;
    ctx.fillRect(42, 42, 516, 316);
    ctx.strokeRect(42, 42, 516, 316);

    // 模拟产品标题、成分说明、条码与专色角标轮廓
    ctx.fillStyle = "rgba(226, 232, 240, 0.82)";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("特级冷萃植物提取精华 · 净含量 250mL", 68, 92);

    ctx.fillStyle = "rgba(148, 163, 184, 0.72)";
    ctx.font = "13px sans-serif";
    ctx.fillText("配料表：纯净水、天然植物萃取液、维生素C、柠檬酸钠", 68, 134);
    ctx.fillText("生产批号：LOT-20261207A    保质期：24 个月", 68, 162);
    ctx.fillText("执行标准：GB/T 29602-2026  请置于阴凉干燥处保存", 68, 190);

    // 模拟条码区块
    ctx.fillStyle = "rgba(226, 232, 240, 0.85)";
    for (let i = 0; i < 28; i++) {
      const barW = i % 3 === 0 ? 4 : 2;
      ctx.fillRect(68 + i * 7, 236, barW, 66);
    }
    ctx.font = "12px monospace";
    ctx.fillText("6 901234 567892", 72, 320);

    // 模拟右侧色块与白色叠印区域
    ctx.fillStyle = "rgba(59, 130, 246, 0.35)";
    ctx.fillRect(360, 224, 168, 94);
    ctx.strokeStyle = "rgba(96, 165, 250, 0.65)";
    ctx.strokeRect(360, 224, 168, 94);
    ctx.fillStyle = "rgba(241, 245, 249, 0.85)";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("OVERPRINT CHECK", 376, 276);

    // 若为传统逐像素模式：渲染大量虚边与抗锯齿伪噪点
    if (currentMode === "raw") {
      ctx.fillStyle = "rgba(255, 77, 106, 0.45)";
      const noiseSeeds = [
        [66, 76, 290, 22],
        [66, 120, 340, 16],
        [66, 148, 310, 16],
        [66, 176, 330, 16],
        [40, 40, 520, 4],
        [40, 355, 520, 4],
        [358, 222, 172, 98],
      ];
      noiseSeeds.forEach(([x, y, rw, rh]) => {
        ctx.strokeStyle = "rgba(255, 77, 106, 0.72)";
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, rw, rh);
        // 散落边缘噪点
        for (let sx = x; sx < x + rw; sx += 11) {
          ctx.fillRect(sx, y + (Math.sin(sx + animTick * 0.05) > 0 ? 0 : rh - 2), 3, 2);
        }
      });
    }

    // 3 处真实核心差异高亮（两种模式下均存在，但容差模式下清晰干净）
    const pulse = 0.65 + 0.35 * Math.sin(animTick * 0.08);

    // 差异1：改字（红框）
    drawDiffBox(ctx, 292, 146, 86, 24, `rgba(255, 77, 106, ${pulse})`, "改字 · 12→24");

    // 差异2：白色叠印隐患（琥珀框）
    drawDiffBox(ctx, 368, 254, 152, 34, `rgba(255, 176, 32, ${pulse})`, "白色叠印告警");

    // 差异3：条码局部异常（青框）
    drawDiffBox(ctx, 184, 232, 46, 74, `rgba(0, 229, 255, ${pulse})`, "条码核验");

    animTick += 1;
    requestAnimationFrame(drawCompareCanvas);
  }

  function drawDiffBox(ctx, x, y, w, h, color, label) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = "rgba(5, 8, 17, 0.85)";
    ctx.fillRect(x, y - 18, label.length * 10 + 12, 16);
    ctx.fillStyle = color;
    ctx.font = "11px sans-serif";
    ctx.fillText(label, x + 5, y - 6);
    ctx.restore();
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      modeButtons.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");
      currentMode = btn.dataset.mode;

      if (currentMode === "tolerant") {
        hudStatus.textContent = "NOISE FILTER: ACTIVE";
        hudCount.textContent = "真实差异: 3 处";
        scannerTip.textContent = "已自动滤除转曲虚边噪点";
      } else {
        hudStatus.textContent = "NOISE FILTER: OFF";
        hudCount.textContent = "总计告警: 48+ 处（含虚边误报）";
        scannerTip.textContent = "未开启位移容差，边缘抗锯齿导致满屏误报";
      }
    });
  });

  if (canvas) {
    requestAnimationFrame(drawCompareCanvas);
  }

  // =========================================================================
  // 2. 五大算法引擎 Tab 切换
  // =========================================================================
  const ENGINES = {
    pvgd: {
      code: "engine/algorithms/pvgd/",
      title: "物理分版比对 · 实验版",
      tag: "v2.6.0 最新引擎",
      summary:
        "面向高复杂度包装与多专色印刷工艺，深入 PDF 物理对象流与分块流式色彩校准，在百兆像素大图下保持低内存高精度检测。",
      points: [
        "<strong>白色叠印双稿必报：</strong>核实白字/白块压底墨导致漏印时高优告警",
        "<strong>工艺专色流级剥离：</strong>自动识别刀版、折线、出血、白墨、光油等工艺层",
        "<strong>跨块流式色彩校准：</strong>静默吸收跨 RIP 轻微渲染色差，保留真实局部改色",
        "<strong>持续拓扑与 720 DPI 重绘：</strong>精准识别三句点与省略号互换等微标点差异"
      ],
      cli: "python engine/pvgd_engine.py 原稿.pdf 比对稿.pdf --dpi 300 -o out"
    },
    classic: {
      code: "engine/algorithms/classic/",
      title: "经典比对（无大模型原版）",
      tag: "工作台默认引擎",
      summary:
        "经数百组真实印前样张验证的稳定基线引擎，专注于高精度配准、位移容差消噪与差异定性，执行速度极快且零外部模型依赖。",
      points: [
        "<strong>位移容差逐像素比对：</strong>高效消除转曲毛刺与亚像素栅格化误差",
        "<strong>移位/缩放区域合并复核：</strong>局部整体挪位后按 1:1 原始像素再对齐复核",
        "<strong>共轴虚线独立归并：</strong>刀版线、折线与周期性虚线自动归入多半正常",
        "<strong>完整条码与细线检测：</strong>独立解码核对条码内容及细笔画增删"
      ],
      cli: "python engine/tolerant_compare.py 原稿.pdf 转曲稿.pdf --dpi 600 -o out"
    },
    classic_ai: {
      code: "engine/algorithms/classic_ai/",
      title: "经典比对 + 大模型",
      tag: "智能语义复核",
      summary:
        "在经典引擎基础上引入多模态大模型复核与远距小标识配对，有效抑制跨页角标移动误报并防漏检微小改动。",
      points: [
        "<strong>远距孤立小标识配对：</strong>跨距离移动的认证标、回收标经三道门控精准配对",
        "<strong>纯移位小块二次抽检：</strong>无损放大送入多模态复核，只升不降防漏检",
        "<strong>跨碎片语义归组：</strong>将同一物件引起的分散差异框合理归并，减少审核工作量",
        "<strong>密钥隔离与异常脱敏：</strong>专用环境变量下发 API 凭据，安全可控"
      ],
      cli: "python engine/classic_ai_engine.py 原稿.pdf 比对稿.pdf --dpi 300 -o out"
    },
    paired: {
      code: "engine/algorithms/paired/",
      title: "双向结构比对 · 实验版",
      tag: "结构守恒检测",
      summary:
        "从原稿与比对稿双向结构出发，重点防护局部配准引起的长直线拉弯变形，提升低反差标点与细笔画检出能力。",
      points: [
        "<strong>双向结构核验：</strong>检查原位笔画、长直线与重复虚线一致性",
        "<strong>变形自动回撤：</strong>当局部配准导致直线拉弯时自动撤回非线性形变",
        "<strong>图文/色差/对齐分层：</strong>审核界面分离展示不同维度差异，清晰直观",
        "<strong>原稿坐标重采样：</strong>核验部分 PDF 照片方向、裁切与独立叠印"
      ],
      cli: "python engine/paired_engine.py 原稿.pdf 比对稿.pdf --dpi 300 -o out"
    },
    candidate: {
      code: "engine/algorithms/candidate/",
      title: "原稿复核比对 · 实验版",
      tag: "PDF 原生网格核验",
      summary:
        "直接结合原稿 PDF 底层取样网格与矢量特征，针对专色、细笔画及复杂表格排版变化进行深度复核。",
      points: [
        "<strong>取样网格核对：</strong>对照原稿 PDF 结构核验栅格化后的采样偏移",
        "<strong>专色与表格专项：</strong>强化表格线缺失、细笔画断笔等高危印前问题检出",
        "<strong>独立算法目录隔离：</strong>可随时热插拔，不影响其余引擎及历史档案查看",
        "<strong>严格复现归档：</strong>完整记录选区、参数与版本指纹，支持历史重放"
      ],
      cli: "python engine/candidate_engine.py 原稿.pdf 比对稿.pdf --dpi 300 -o out"
    }
  };

  const engineTabs = document.querySelectorAll(".engine-tab");
  const engineCode = document.getElementById("engine-code");
  const engineTitle = document.getElementById("engine-title");
  const engineTag = document.getElementById("engine-tag");
  const engineSummary = document.getElementById("engine-summary");
  const enginePoints = document.getElementById("engine-points");
  const engineCli = document.getElementById("engine-cli");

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
      enginePoints.innerHTML = data.points.map((item) => `<li>${item}</li>`).join("");
      engineCli.textContent = data.cli;
    });
  });
})();
