# P3 最终视觉矩阵

## 截图位置

截图全部位于仓库外：

`C:\Users\Alan_WEI\AppData\Local\Temp\modulane-p3-final-20260813`

截图文件实际像素为 `1425×891`；路由矩阵按 `1440×900` 目标视口记录。

| 截图 | 主题 | 视口 | 用途 |
| --- | --- | --- | --- |
| `p3-home-en-1440-light.png` | Light | 1440×900 | 首页主视觉与 Header |
| `p3-products-en-1440-light.png` | Light | 1440×900 | 产品目录 editorial 层级 |
| `p3-home-en-1440.png` | Dark | 1440×900 | 首页石墨/冷薄荷方向 |
| `p3-products-en-1440.png` | Dark | 1440×900 | 目录暗色方向 |
| `p3-detail-metric-en-1440.png` | Dark | 1440×900 | 详情页 Hero 与真实预览 |
| `p3-bundle-en-1440.png` | Dark | 1440×900 | Bundle 主面与六产品入口 |
| `p3-review-en-1440.png` | Dark | 1440×900 | 非空 Review Order 结算前展示 |
| `p3-license-en-1440.png` | Dark | 1440×900 | License / FAQ |
| `p3-preview-en-1440.png` | Dark | 1440×900 | Spatial Gallery 桌面布局 |

## 路由 × 视口检查

状态含义：`通过` 表示页面身份存在、无运行时错误文案、无页面横向溢出；`无截图` 表示该组合纳入浏览器矩阵但未单独保存图片。

| 路由 | 1440×900 | 1024×900 | 768×900 | 390×844 | 360×780 |
| --- | --- | --- | --- | --- | --- |
| `/en` | 通过，Light/Dark 截图 | 通过，无截图 | 通过，无截图 | 通过，无截图 | 通过，无截图 |
| `/zh` | 通过，无截图 | 通过，无截图 | 通过，无截图 | 通过，无截图 | 通过，无截图 |
| `/en/products` | 通过，Light/Dark 截图 | 通过，无截图 | 通过，无截图 | 通过，无截图 | 通过，无截图 |
| `/en/products/templates` | 通过 | — | — | — | — |
| `/en/products/metric-dashboard` | 通过，详情截图 | 通过，无截图 | 通过，无截图 | 通过，无截图 | 通过，无截图 |
| `/en/products/all-access` | 通过，Bundle 截图 | 通过，无截图 | 通过，无截图 | 通过，无截图 | 通过，无截图 |
| `/en/checkout/review` | 通过，非空截图 | 通过，空状态 | 通过，空状态 | 通过，空状态 | 通过，空状态 |
| `/en/license` | 通过，FAQ 截图 | 通过，无截图 | 通过，无截图 | 通过，无截图 | 通过，无截图 |
| `/en/preview-lab` | 通过，Spatial 截图 | 通过，无截图 | 通过，无截图 | 通过，无截图 | 通过，无截图 |
| `/en/admin/login` | 通过 | 通过 | 通过 | 通过 | 通过 |
| `/en/demo-admin` | 通过，环境无 Auth 时 fail closed | 通过 | 通过 | 通过 | 通过 |
| `/en/checkout/cancel` | 通过 | 通过 | 通过 | 通过 | 通过 |
| `/en/checkout/success` | 通过，未知订单状态 | 通过 | 通过 | 通过 | 通过 |
| `/en/route-that-does-not-exist` | 通过，404 | 通过 | 通过 | 通过 | 通过 |

## 交互矩阵

| 交互 | 结果 |
| --- | --- |
| 产品卡加入购物车 | 通过；Toast 显示产品、价格、View cart、Undo、Dismiss。 |
| Cart Drawer | 通过；显示商品、商业授权、价格、总价、移除和 Review Order。 |
| Cart → Review Order | 通过；非空商品在确认页保留。 |
| Review Order → secure checkout | 入口已连接现有 `/api/checkout`；未提交真实邮箱、未创建真实支付。 |
| License FAQ | 通过；`aria-expanded`、`aria-controls` 和稳定折叠结构已测试。 |
| Preview Lab 产品切换 | 通过；六个单品轨道可切换焦点。 |
| 明暗主题 | 通过；Light 与 Dark 均保存截图并检查布局不漂移。 |
| 中文页面 | 通过；中文文本和现代无衬线已检查。 |
