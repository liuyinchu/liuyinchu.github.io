---
schema_version: "1.0"
date: "2026-12-13"
generated_at: "2026-12-13T08:20:00+08:00"
market_as_of_et: "2026-12-12T19:20:00-05:00"
cadence: "daily"
session_type: "weekend_holiday_daily"

headline: "10Y 逼近阶段阻力但波动率受控，硬件缩圈抱团、指数维持猴牛震荡"
regime:
  code: "monkey_bull_range"
  label: "猴牛宽幅震荡局"
  confidence: "medium"
action_posture:
  code: "defensive_range"
  label: "均衡防守"
dxy_oil_gate:
  status: "neutral"
  summary: "油价温和，美元偏强，尚未形成双重压制。"
core_thesis: "长端利率走高，限制了中小盘估值扩张。资金集中流向 AI 权重股与头部半导体公司，大盘仍在区间内震荡。"
flip_trigger: "若 10 年期美债收益率单日上升超过 10 bps 且 VIX 突破 16，或 SPX 收盘跌破 20 日均线，则转为避险。"

macro_anchors:
  us10y:
    value: 4.39
    unit: "%"
    change_1d_bps: 6.0
    change_5d_bps: 24.0
    status: "warning"
    note: "连续走高测试风险资产耐受度，关注是否逼近政策/情绪红线"
  us30y:
    value: 4.61
    unit: "%"
    change_1d_bps: 7.0
    change_5d_bps: 27.0
    status: "warning"
    note: "长久期融资成本抬升，压制无现金流高估值成长股"
  rate_volatility:
    metric_name: "MOVE"
    value: 89.4
    change_1d_pct: 1.8
    tlt_price: 91.25
    tlt_change_1d_pct: -0.92
    spread_2s10s_bps: 15.0
    status: "calm"
    note: "长债阴跌但波动率尚未失控飙升，暂未触发跨资产量化强平阈值"
  dxy:
    value: 106.95
    change_1d_pct: 0.04
    change_5d_pct: 0.88
    status: "warning"
    note: "高位横盘施压非美资产，等待拐头信号才具备全面顺风条件"
  wti_oil:
    value: 71.12
    unit: "USD"
    change_1d_pct: 1.45
    change_5d_pct: 5.80
    xle_change_1d_pct: -0.65
    driver_tag: "地缘溢价微升/供需平衡"
    status: "calm"
    note: "油价绝对水位温和，尚未引发二次通胀恐慌，油股表现弱于油价"
  vix:
    value: 13.81
    change_1d_pct: -0.79
    vix1d: 10.95
    term_structure_tag: "事件消化平稳"
    status: "calm"
    note: "隐含波动率处于低位舒适区，期权买方追高性价比一般"

cross_assets:
  btc:
    price: 101420
    unit: "USD"
    change_24h_pct: 1.25
    change_7d_pct: 2.10
    key_level: 100000
    lead_signal: "同向企稳"
    status: "calm"
    note: "守稳十万美元心理关口，全球边际投机流动性未见失血"
  gold:
    spot_price: 2648.50
    futures_gc: 2675.80
    unit: "USD"
    change_1d_pct: -1.18
    change_5d_pct: 0.55
    copper_gold_cue: "铜金比走平，未进一步计价硬衰退"
    liquidity_alert: false
    status: "calm"
    note: "受强美元与美债收益率爬升压制短线回踩，长线法币扩张底逻辑未变"

us_equities:
  spx_anchor_note: "SPX 仍处 20 日均线上方高位箱体，下沿支撑与上方整数盖子之间维持震荡消化（点位仅当日有效）"
  indices:
    - symbol: "SPX"
      name: "标普500"
      is_master_anchor: true
      close: 6051.09
      change_1d_pct: 0.00
      ma20_status: "above"
      ma50_status: "above"
      daily_structure: "6020 短期支撑 / 6080 上方阻力观察"
    - symbol: "NDX"
      name: "纳斯达克100"
      is_master_anchor: false
      close: 21780.25
      change_1d_pct: 0.76
      ma20_status: "above"
      ma50_status: "above"
      daily_structure: "受头部芯片股带动领跑三大指数"
    - symbol: "DJI"
      name: "道琼斯"
      is_master_anchor: false
      close: 43828.06
      change_1d_pct: -0.20
      ma20_status: "testing"
      ma50_status: "above"
      daily_structure: "连跌回调，传统权重受利率回升压制"
    - symbol: "SOX"
      name: "费城半导体"
      is_master_anchor: false
      close: 5149.78
      change_1d_pct: 3.36
      ma20_status: "above"
      ma50_status: "testing"
      daily_structure: "财报催化带动剧烈反弹，但内部强弱分化显著"
    - symbol: "RSP"
      name: "标普等权ETF"
      is_master_anchor: false
      close: 181.40
      change_1d_pct: -0.48
      ma20_status: "below"
      ma50_status: "above"
      daily_structure: "明显跑输市值加权 SPX，印证市场缩圈抱团"
  futures_24h:
    es:
      price: 6058.50
      change_pct: 0.02
      session_low: 6042.00
      session_high: 6071.25
      basis_vs_spx: 7.41
    nq:
      price: 21815.00
      change_pct: 0.78
      session_low: 21610.00
      session_high: 21860.00
    asia_hardware_cue: "亚盘日韩存储与硬件情绪偏暖，未对夜盘纳指构成杠杆拖累"

sector_rotation:
  style_tag: "流动性缩圈抱团（大权重吸干中小盘）"
  leaders:
    - { symbol: "SMH", name: "半导体", change_1d_pct: 2.85 }
    - { symbol: "XLK", name: "科技", change_1d_pct: 0.68 }
    - { symbol: "XLY", name: "可选消费", change_1d_pct: 0.32 }
  laggards:
    - { symbol: "XLB", name: "原材料", change_1d_pct: -1.05 }
    - { symbol: "XLC", name: "通信服务", change_1d_pct: -0.74 }
    - { symbol: "IWM", name: "罗素2000小盘", change_1d_pct: -0.62 }
  pair_watches:
    - pair: "硬件(SOXX) vs 软件(IGV)"
      reading: "SOXX +3.1% / IGV -0.5%"
      signal: "资金受财报催化回流定制芯片硬件，软件暂歇但未破位崩塌"
    - pair: "大科技权重(QQQ) vs 标普等权(RSP)"
      reading: "QQQ +0.76% / RSP -0.48%"
      signal: "大盘科技股走强，但多数股票没有跟涨。"
    - pair: "防御医疗(XLV) 避险监测"
      reading: "XLV -0.42%"
      signal: "医疗板块未见持续买盘。"

price_in_checks:
  - event: "AVGO 财报及 AI ASIC 远期指引超预期"
    expectation: "市场此前担忧通用与定制芯片增速换挡"
    price_reaction: "放量跳空暴涨并带动费半指数强势收高，尾盘无明显派发"
    verdict: "利好获真金白银确认（局部缩圈主线强化）"
  - event: "美债 10Y 收益率连升逼近 4.4%"
    expectation: "理论上压制高估值成长与小盘股"
    price_reaction: "罗素 IWM 与道指承压走弱，但现金流充沛的科技巨头无视利率逆势走强"
    verdict: "资金借利率压力向头部确定性资产抱团"

upcoming_events:
  - date: "2026-12-14"
    event: "美国 11 月零售销售数据"
    impact: "medium"
    watch_focus: "检验消费韧性与衰退叙事，关注公布后 10Y 反应"
  - date: "2026-12-15"
    event: "美联储 FOMC 利率决议与点阵图"
    impact: "high"
    watch_focus: "决议当日多量化假动作，重点看次日债市 12-24h 消化方向；防范鹰派降息波动"
  - date: "2026-12-16"
    event: "12 月四巫日 OPEX 期权大结算"
    impact: "high"
    watch_focus: "结算前夜盘易锁价，警惕拥挤 Call 侧在结算窗口的去杠杆波动"
---

# 宏观经济与美股盘面复盘

## 一、今日定局与总阀门结论

**示例复盘**采用模拟数据，展示如何在指数震荡时区分大盘走势和市场宽度。标普 500 平收，等权指数下跌，说明个股表现与大盘有差异。

## 二、宏观四锚

- **美债**　10 年期收益率升至 4.39%，MOVE 仍在 90 下方。
- **美元与原油**　美元高位横盘，能源股表现弱于油价。
- **波动率**　VIX1D 低于 VIX，短期避险需求较低。

## 三、比特币与黄金

比特币守住 10 万美元关口。黄金则在美元和美债收益率走高时回落。

## 四、盘面与板块

| 指标 | 单日涨跌 |
| --- | ---: |
| SPX | 0.00% |
| RSP | -0.48% |
| SOX | +3.36% |

半导体领涨，原材料落后。夜盘观察 ES 是否能站稳区间中部。

## 五、未来 72 小时

观察利率决议前后的长债收益率变化，以及零售销售数据公布后小盘股的反应。
