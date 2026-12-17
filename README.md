# 化学奇航

**[在线玩化学奇航](https://zhaowenbing99-eng.github.io/chemistry-voyage/)**　·　[教师指南](https://zhaowenbing99-eng.github.io/chemistry-voyage/课堂使用指南.html)　·　[下载离线课堂包](https://zhaowenbing99-eng.github.io/chemistry-voyage/化学奇航-课堂包.zip)

手机和电脑都能直接打开网页。在线版和本地文件分别记录进度。要在没有网络的教室使用，请提前下载课堂包并解压。

用电脑浏览器打开 [化学奇航.html](./化学奇航.html)，可以离线游戏。把 [课堂包](./化学奇航-课堂包.zip) 解压到同一目录，打开 [教师指南](./课堂使用指南.html) 可查看课例和打印提示。

## 怎么玩

从「开始冒险」进入晶瓶分拣师，观察各瓶的粒子组成，选一瓶并验证。实验完成得一星，再答对两题得到三星。八章共 40 关，可选任意一关，最多 120 星。每关三组条件可重复练习。点击右下角星星看徽章和待复习题。

「知识图鉴」支持使用普通数字搜索化学式，例如 Na2O2，也可以直接输入“实验活动”或关号。化学工具箱包含前 20 号元素的原子序数、电子层排布、常用近似相对原子质量和 9 项实验索引。

「元素挑战」包含离子搭档、配平工坊和分子拼装。分子模型可旋转，使用画面或位置按钮放置原子。键盘可用 Tab 移动焦点、Enter 激活按钮、方向键调节滑杆、Esc 关闭弹窗。

## 范围与资料

按人教版 2019 版高中化学 [必修第一册目录](https://r3-ndr.ykt.cbern.com.cn/edu_product/esp/assets_document/5cd19072-e40d-4a73-8580-7b7ada5d4005.pkg/pdf.pdf#page=5) 和 [必修第二册目录](https://jiaocaixiazai.com/read/07f7d663-a867-4eb6-ad39-03b55dbd4a65/43.html) 编排，参照[两册章节及实验活动索引](https://www.renjiaoshe.com/huaxue/renjiaoban/)。8 章 23 节分为 31 个知识任务，另有 9 个实验活动任务。游戏为原创教学改编，未逐篇收录阅读材料、选学内容或原书习题。

实验、球棍和反应图是简化模型，颜色、粒径和时间尺度用于说明概念。课堂数据来自设定条件，不代替实测。含氯消毒剂安全提示参见[科学消毒科普](https://www.ningguo.gov.cn/OpennessContent/show/2940075.html)。请勿在家仿做虚拟操作。

个人星星、错题标记和小游戏最高分使用独立的本地存储键 huaxue.qihang.1，不与《物理奇航》混用。当前浏览器或系统对本地文件的存储限制、移动文件、更换浏览器、隐私模式及清除数据都可能导致进度无法续用。无账户或云同步。课堂计分由教师在同一台设备上操作。

## 开发与检查

在仓库根目录执行。前三条使用 Node.js，第四条使用 Python 3 标准库，生成指南、单文件、课堂包并核对资源。浏览器全流程检查还需要 Playwright 和本机 Chrome。

```sh
node tools/check.cjs
node tools/pack.cjs
node tools/guide.cjs
python3 tools/bundle.py
node tools/browser.cjs
```

如需查看分文件入口，可运行 `python3 -m http.server 4190 --bind 127.0.0.1`，访问 [本机预览](http://127.0.0.1:4190/)。单文件游玩不需要启动服务。

| 文件 | 内容 |
| --- | --- |
| src/course.js | 章节映射、知识卡、提示、80 道题及解析 |
| src/models.js、src/missions.js、src/elements.js、src/organic.js | 条件组、交互、守恒判定和讲解 |
| src/scenes.js、src/art.js | 仪器、微粒、反应和结构绘制 |
| src/lab.js、src/game.js、src/main.js | 课堂、实验单、地图、复习和存档 |
| src/reference.js、src/arcade.js | 化学工具箱和三种专项游戏 |
| [assets](./assets/README.md) | 自带的美术资源和生成提示词 |
