# Compare jump controls · 比较跳跃手感

After [setup](../getting-started.md), use a fresh product directory and a desktop browser. This is an original mechanics experiment, not a request for game assets.

> Sophia, ask designer for one foreground prototype in product/jump.html. Use simple shapes and no external assets. A jumps only when grounded. B also remembers a jump pressed up to 120 ms before landing. Keep gravity, speed and jump height identical. Show the current mode and input timing. Space jumps; Tab switches modes. No commits or other writes.

> Sophia，请前台委派 designer 在 product/jump.html 用几何图形做一个跳跃手感原型。A 仅落地后能跳，B 还记住落地前 120 毫秒内的输入。两组重力、速度和跳高相同，显示模式和按键时机。空格跳跃，Tab 切换。不使用外部素材，不提交，不写其他文件。

Open the file locally. Try a tap well before landing, a tap just before landing and a grounded tap. Only the middle case should differ. Ask verifier to report what it could reproduce and which inputs still need a person. Then play both versions without watching the timing display. Which gives you more control?

本地打开文件，分别在远离落地、即将落地、已经落地时短按。预期只有第二种情况不同。让 verifier 报告可复现的行为；最后由玩家判断手感。以上是验收目标，不是已运行的结果。
