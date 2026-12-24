# 宜家家具 3D 交互组装指南

打开一个 HTML 文件，就能清点零件、旋转模型、逐步查看装配动作，并对照对应的宜家说明书插图。当前收录 VITBJÖRN 维特比约抽屉柜和 BEKVÄM 贝卡姆踏脚凳。

![从左至右依次为抽屉柜成品、抽屉柜拆分图、踏脚凳拆分图与踏脚凳成品](docs/preview.png)

## 开始使用

1. 在 GitHub 上选择 **Code → Download ZIP**，解压后用现代浏览器打开根目录的 `index.html`。也可以只下载 [index.html](index.html) 并在浏览器中打开。无需安装依赖或启动服务器。
2. 在顶部选择家具。进入「材料平铺」，点击图示清点每一组。抽屉柜的 28 组包含 4 组自备物品，踏脚凳共 10 组。勾选只保存在当前页面中，刷新后会重置。
3. 选择「开始组装」。拖动模型旋转，滚轮或双指缩放。拖动进度条可以停在零件对齐的位置。切换到「说明书原图」核对孔位、编号和方向。
4. 使用下方章节或步骤菜单直接跳转。点击「概览」可查看成品和拆分图。演示时可以全屏连播，左右方向键切换步骤，空格控制播放或暂停。

## 两个值得试看的动作

- **踏脚凳** · 从第 3 步开始，观察两根木榫如何插入踏板缺口，再看踏板怎样接入侧架。第 7 步调平后，第 8 步按图拧紧。
- **抽屉柜** · 跳到「屋顶滑门」，旋转模型观察两片门板分别进入哪条槽。到「固定上墙」时，根据实际摆放选择长边或短边靠墙，对照相应的原图。

## 参考资料与使用范围

| 家具 | 货号 | 宜家中国 |
| --- | --- | --- |
| VITBJÖRN 维特比约抽屉柜 | 805.371.82 | [商品页](https://www.ikea.cn/cn/zh/p/vitbjoern-wei-te-bi-yue-ge-jia-dan-yuan-dai-chou-ti-bai-se-hong-se-80537182/) · [说明书 AA-2584984-1-2](https://resources.ikea.cn/cn/zh/assembly_instructions/vitbjoern-wei-te-bi-yue-ge-jia-dan-yuan-dai-chou-ti-bai-se-hong-se__AA-2584984-1-2.pdf) |
| BEKVÄM 贝卡姆踏脚凳 | 502.255.92 | [商品页](https://www.ikea.cn/cn/zh/p/bekvaem-bei-qia-mu-ta-jiao-deng-bai-yang-50225592/) · [说明书 AA-323406-9-2](https://resources.ikea.cn/cn/zh/assembly_instructions/bekvaem-bei-qia-mu-ta-jiao-deng-bai-yang__AA-323406-9-2.pdf) |

这是独立制作的辅助演示。模型和材料图采用示意比例，实际安装与安全要求请以对应货号的宜家说明书为准。抽屉柜使用前必须按说明书完成防倾倒固定，墙面紧固件需按墙体材质另配。

动画、清单和所用插图可离线查看。打开宜家商品页和完整 PDF 需要联网。品牌、产品名称和说明书原图的权利归各自权利人所有。

## 修改与测试

使用 Node.js 22 可直接运行以下命令，无需安装第三方包。

```sh
node scripts/build.mjs
node scripts/test.cjs
```

构建会覆盖根目录的 `index.html`。修改源码后请重新构建，并一并提交生成的文件。

| 文件 | 内容 |
| --- | --- |
| `src/shell.html`、`src/style.css` | 页面结构和响应式样式 |
| `src/stool.js`、`src/cabinet.js` | Canvas 三维模型、视角及分步运动 |
| `src/steps.js` | 组装文字、配件编号、动画时长和两种靠墙方向 |
| `src/inventory.js`、`src/icons.js` | 材料平铺、勾选状态与 SVG 图示 |
| `src/illustrations.js` | 内嵌说明书插图、页码映射及五金图 |
| `src/app.js` | 家具切换、步骤导航、播放和手势操作 |

测试检查脚本语法、两款家具的渲染输出、靠墙方向与插图映射，以及材料清单和图示。调整界面后还应在浏览器中试用清点、切换产品、动画回放与原图对照。
