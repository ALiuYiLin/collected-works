打开即用，不需要任何配置；右上角可以切换城市，潮汐数据按小时缓存。

```ts
import { fetchTides } from './tides'

const tides = await fetchTides(city, { hours: 24 })
renderWaterline(tides)
```

- 离线时回退到最近一次缓存的曲线
- 支持把窗口缩到 240px 常驻桌面角落
- 深浅色跟随系统
