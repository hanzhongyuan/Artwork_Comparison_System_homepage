/**
 * 印准 · PrintParity 宣传主页交互逻辑
 * 1. 实时 Canvas 仿真对比面板（印准智能消噪 vs 传统像素对比）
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
    ctx.fillRect(36, 36, 528, 328);
    ctx.strokeRect(36, 36, 528, 328);

    // 模拟产品标题、成分说明、条码与白色叠印区域
    ctx.fillStyle = "rgba(226, 232, 240, 0.86)";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("冷萃植物精粹 · 净含量 250mL", 62, 86);

    ctx.fillStyle = "rgba(148, 163, 184, 0.78)";
    ctx.font = "14px sans-serif";
    ctx.fillText("配料表：纯净水、天然植物萃取液、维生素C", 62, 128);
    ctx.fillText("生产批号：LOT-20261209   保质期：24个月", 62, 160);
    ctx.fillText("执行标准：GB/T 29602-2026 请阴凉保存", 62, 192);

    // 模拟条码区块
    ctx.fillStyle = "rgba(226, 232, 240, 0.88)";
    for (let i = 0; i < 28; i++) {
      const barW = i % 3 === 0 ? 4 : 2;
      ctx.fillRect(62 + i * 7, 236, barW, 68);
    }
    ctx.font = "12px monospace";
    ctx.fillText("6 901234 567892", 66, 322);

    // 模拟右侧专色底块与白色叠印区域
    ctx.fillStyle = "rgba(59, 130, 246, 0.35)";
    ctx.fillRect(356, 224, 178, 96);
    ctx.strokeStyle = "rgba(96, 165, 250, 0.65)";
    ctx.strokeRect(356, 224, 178, 96);
    ctx.fillStyle = "rgba(241, 245, 249, 0.9)";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("WHITE OVERPRINT", 374, 276);

    // 若为传统像素对比：渲染大量转曲虚边与抗锯齿伪噪点
    if (currentMode === "raw") {
      ctx.fillStyle = "rgba(255, 77, 106, 0.45)";
      const noiseSeeds = [
        [58, 68, 286, 24],
        [58, 114, 336, 18],
        [58, 146, 320, 18],
        [58, 178, 315, 18],
        [34, 34, 532, 4],
        [34, 361, 532, 4],
        [354, 222, 182, 100],
      ];
      noiseSeeds.forEach(([x, y, rw, rh]) => {
        ctx.strokeStyle = "rgba(255, 77, 106, 0.72)";
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, rw, rh);
        for (let sx = x; sx < x + rw; sx += 11) {
          ctx.fillRect(sx, y + (Math.sin(sx + animTick * 0.05) > 0 ? 0 : rh - 2), 3, 2);
        }
      });
    }

    // 3 处真实高危差异高亮
    const pulse = 0.68 + 0.32 * Math.sin(animTick * 0.08);

    // 差异1：保质期改字（红框）
    drawDiffBox(ctx, 294, 142, 86, 26, `rgba(255, 77, 106, ${pulse})`, "改字 12→24");

    // 差异2：白色叠印漏印（琥珀框）
    drawDiffBox(ctx, 366, 254, 158, 34, `rgba(255, 176, 32, ${pulse})`, "白色叠印漏印");

    // 差异3：条码断线异常（青框）
    drawDiffBox(ctx, 180, 232, 48, 76, `rgba(0, 229, 255, ${pulse})`, "条码核验");

    animTick += 1;
    requestAnimationFrame(drawCompareCanvas);
  }

  function drawDiffBox(ctx, x, y, w, h, color, label) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = "rgba(5, 8, 17, 0.88)";
    ctx.fillRect(x, y - 19, label.length * 10 + 14, 17);
    ctx.fillStyle = color;
    ctx.font = "bold 11px sans-serif";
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
        hudStatus.textContent = "虚边滤除: 已开启";
        hudCount.textContent = "高危真差异: 3 处";
        scannerTip.textContent = "已自动消解转曲虚边与微移位";
      } else {
        hudStatus.textContent = "虚边滤除: 未开启";
        hudCount.textContent = "告警总数: 48+（含虚边误报）";
        scannerTip.textContent = "传统像素对比：边缘毛刺满屏误报，极易掩盖真问题";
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
      code: "适用场景：精品礼盒 · 药包 · 多专色标签",
      title: "物理分版比对（pvgd）",
      tag: "v2.6.0 旗舰引擎",
      summary:
        "面向高复杂度包装与多专色印刷工艺，深入 PDF 物理分版对象流与跨块流式色彩校准，在百兆像素大图下实现低内存高精度检测。",
      points: [
        "<strong>白色叠印双稿必报：</strong>哪怕两稿外观一致，只要白字压底墨会漏印即高优告警",
        "<strong>工艺专色流级剥离：</strong>自动剥离刀版、折线、出血、白墨、光油等工艺层",
        "<strong>跨块流式色彩校准：</strong>静默吸收跨 RIP 轻微渲染色偏，保留真实局部改色",
        "<strong>720 DPI 原稿重绘：</strong>精准识别三句点 `...` 与单字符省略号 `…` 互换等微差异"
      ],
      cli: "python engine/pvgd_engine.py 原稿.pdf 比对稿.pdf --dpi 300 -o out"
    },
    classic: {
      code: "适用场景：日常接单 · 书刊画册 · 常规彩印",
      title: "极速经典比对（classic）",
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
      code: "适用场景：角标跨页移动 · 严苛防漏检审校",
      title: "经典比对 + 大模型复核（classic_ai）",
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
      code: "适用场景：精密表格 · 长线条 · 低反差标点",
      title: "双向结构比对（paired）",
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
      code: "适用场景：复杂表格线 · 专色细笔画核对",
      title: "原稿网格复核（candidate）",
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
