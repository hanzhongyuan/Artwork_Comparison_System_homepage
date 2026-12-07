# 印准 · PrintParity 宣传主页

**印准智能印刷比对系统（PrintParity）** 专注印前比对、印后检测与印刷质量核验。本项目为产品官方中文宣传主页（域名：[printparity.com](https://printparity.com)），采用暗夜精密光学科技风格，结合交互式局部比对仿真画布与五大算法引擎矩阵，精准展示产品的核心能力与部署形态。

- **在线体验入口**：<https://prepress.printparity.com/>
- **GitHub 仓库**：<https://github.com/hanzhongyuan/Artwork_Comparison_System_homepage>

## 核心展示内容

- **实时仿真比对面板**：直观对比「位移容差消噪」与「传统逐像素比对」在转曲虚边上的差异表现。
- **四大核心能力**：位移容差消噪、拼版大张 8 向自动定位、物理分版深度预检、四维看图闭环交付。
- **五大独立引擎矩阵**：支持切换查看 `pvgd`（物理分版比对·v2.6.0）、`classic`（经典比对）、`classic_ai`（经典比对+大模型）、`paired`（双向结构比对）、`candidate`（原稿复核比对）的适用场景与命令行入口。
- **三种部署形态**：团队网站版、本机免装版、命令行流水线集成。

## 目录结构

```text
homepage/
├── index.html           # 中文宣传主页入口
├── VERSION              # 当前主页版本号（1.0.0）
├── README.md            # 项目说明文档
├── CHANGELOG.md         # 版本更新记录
└── assets/
    ├── css/style.css    # 暗夜科技风样式与响应式布局
    └── js/main.js       # Canvas 扫描仿真与引擎切换交互
```

## 本地预览

使用任意静态文件服务器即可预览，例如：

```bash
python -m http.server 8080
```

然后访问 `http://127.0.0.1:8080`。
