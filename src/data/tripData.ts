import mediaManifestRaw from './mediaManifest.json';
import routesGeoRaw from './routesGeo.json';
import type { LandmarkIconKind } from '../components/HandDrawnIcons';

export interface MediaItem {
  id: string;
  day: number;
  type: 'photo' | 'pano' | 'video';
  src: string;
  videoSrc?: string;
  thumb: string;
  width: number;
  height: number;
  duration?: number;
  lat: number | null;
  lon: number | null;
  localTime: string;
}

export interface RouteSegment {
  id: string;
  day: number;
  mode: 'car' | 'boat' | 'ferry' | 'walk' | 'detour';
  label: string;
  distanceKm: number;
  turnbackCoord?: [number, number];
  coordinates: [number, number][];
}

export interface Checkpoint {
  id: string;
  day: number;
  order: number;
  title: string;
  subtitle: string;
  coords: [number, number]; // [lon, lat]
  icon: LandmarkIconKind;
  badge?: string;
  isEasterEgg?: boolean;
  story: string;
  highlightTag: string;
  mediaIds: string[];
  coverMediaId: string;
  cameraZoom?: number;
  cameraPitch?: number;
  cameraBearing?: number;
}

export interface DayChapter {
  day: number;
  date: string;
  title: string;
  shortTitle: string;
  routeSummary: string;
  accentColor: string;
  camera: {
    center: [number, number];
    zoom: number;
    pitch: number;
    bearing: number;
  };
}

function withBaseUrl(assetPath?: string): string | undefined {
  if (!assetPath) return undefined;
  const clean = assetPath.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${clean}`;
}

export const MEDIA_ITEMS: MediaItem[] = (mediaManifestRaw as MediaItem[]).map((m) => ({
  ...m,
  src: withBaseUrl(m.src)!,
  thumb: withBaseUrl(m.thumb)!,
  videoSrc: withBaseUrl(m.videoSrc),
}));
export const MEDIA_BY_ID: Record<string, MediaItem> = Object.fromEntries(
  MEDIA_ITEMS.map((m) => [m.id, m])
);

export const ROUTE_SEGMENTS: RouteSegment[] = routesGeoRaw as RouteSegment[];

export const DAY_CHAPTERS: DayChapter[] = [
  {
    day: 1,
    date: '11.25 · WED',
    title: '落地直奔半岛 · 绝壁出海巡游',
    shortTitle: '塔斯曼岛出海',
    routeSummary:
      '霍巴特机场 ➔ 鹰颈峡 ➔ 亚瑟港薰衣草庄园午餐 ➔ 黄色快艇环游塔斯曼岛 ➔ 塔斯曼拱门 ➔ 3 Kirval Ct',
    accentColor: '#c2512d',
    camera: {
      center: [147.88, -43.11],
      zoom: 9.45,
      pitch: 36,
      bearing: -12,
    },
  },
  {
    day: 2,
    date: '11.26 · THU',
    title: '双岛轮渡探险 · 雨林折返与高山俯瞰',
    shortTitle: '布鲁尼岛 & 惠灵顿山',
    routeSummary: '3 Kirval Ct ➔ Kettering 轮渡 ➔ The Neck ➔ 雨林险路折返 ➔ 惠灵顿山顶 ➔ 码头夜游',
    accentColor: '#2a7886',
    camera: {
      center: [147.31, -43.15],
      zoom: 9.35,
      pitch: 38,
      bearing: 8,
    },
  },
  {
    day: 3,
    date: '11.27 · FRI',
    title: '煤河谷酒庄微醺 · 自驾前卫艺术巡礼',
    shortTitle: 'Pooley 酒庄 & MONA',
    routeSummary: '3 Kirval Ct ➔ 煤河谷 Pooley Wines 品酒 ➔ 自驾前往 MONA 艺术馆 ➔ 返回大本营',
    accentColor: '#8f2d38',
    camera: {
      center: [147.34, -42.80],
      zoom: 10.65,
      pitch: 35,
      bearing: -8,
    },
  },
  {
    day: 4,
    date: '11.28 · SAT',
    title: '萨拉曼卡集市烟火 · 城市艺术收官',
    shortTitle: '萨拉曼卡 & TMAG',
    routeSummary: '3 Kirval Ct ➔ 周六萨拉曼卡集市 ➔ 海滨栈桥漫步 ➔ TMAG 美术馆 ➔ 霍巴特机场',
    accentColor: '#3e6b48',
    camera: {
      center: [147.3322, -42.8842],
      zoom: 14.3,
      pitch: 42,
      bearing: 16,
    },
  },
];

const RAW_CHECKPOINTS: Checkpoint[] = [
  // ==================== DAY 1 ====================
  {
    id: 'd1-sorell',
    day: 1,
    order: 1,
    title: 'Sorell 跨海长堤 · 半岛公路启程',
    subtitle: 'Arthur Highway Scenic Drive',
    coords: [147.7188, -42.8832],
    icon: 'bridge',
    highlightTag: '落地提车出发',
    story:
      '刚走出霍巴特机场提上车，来不及回市区安顿便一路向东南飞驰。穿过 Sorell 与 Dunalley 的跨海长堤，两侧浅湾波光粼粼，塔斯马尼亚清冽通透的海岛空气扑面而来。',
    mediaIds: ['IMG_9351', 'IMG_9352', 'IMG_9353', 'IMG_9354', 'IMG_9355'],
    coverMediaId: 'IMG_9355',
    cameraZoom: 11.4,
    cameraPitch: 38,
    cameraBearing: 20,
  },
  {
    id: 'd1-eaglehawk',
    day: 1,
    order: 2,
    title: '鹰颈峡海岸 · Eaglehawk Neck',
    subtitle: 'Gateway to Tasman Peninsula',
    coords: [147.9259, -43.0118],
    icon: 'coast',
    highlightTag: '海岸视频记录',
    story:
      '驶过连接森林半岛与塔斯曼半岛的狭窄地峡 Eaglehawk Neck，南太平洋的深蓝浪涌瞬间在眼前铺开，用一段实况视频定格下进入半岛的第一声海浪。',
    mediaIds: ['IMG_9356'],
    coverMediaId: 'IMG_9356',
    cameraZoom: 12.2,
    cameraPitch: 40,
    cameraBearing: -15,
  },
  {
    id: 'd1-lavender',
    day: 1,
    order: 3,
    title: '亚瑟港薰衣草庄园 · 午餐小憩',
    subtitle: 'Port Arthur Lavender Farm & Cafe · Long Bay',
    coords: [147.86325, -43.10719],
    icon: 'lavender',
    badge: '庄园午餐',
    highlightTag: '海湾薰衣草餐厅',
    story:
      '出海前先在紧邻亚瑟港 Long Bay 海湾的薰衣草庄园餐厅（Port Arthur Lavender）停下来吃午饭。成排薰衣草与白玫瑰顺着草坪一路延伸到静谧海湾水畔，晒着暖阳享用午餐补充体力。',
    mediaIds: ['IMG_9357', 'IMG_9359'],
    coverMediaId: 'IMG_9359',
    cameraZoom: 12.8,
    cameraPitch: 40,
    cameraBearing: 110,
  },
  {
    id: 'd1-jetty',
    day: 1,
    order: 4,
    title: '亚瑟港码头 · 登船黄色冲锋艇',
    subtitle: 'Tasman Island Cruises · Stewarts Bay',
    coords: [147.8665, -43.1685],
    icon: 'jetty',
    highlightTag: 'Yellow Boat 启航',
    story:
      '午饭后驱车几分钟抵达 Stewarts Bay 登船码头，换上厚实的防风航海服登上标志性的明黄色冲锋快艇，贴着层叠砂岩海蚀洞向南大洋破浪进发！',
    mediaIds: ['IMG_9363', 'IMG_9366', 'IMG_9368', 'IMG_9369'],
    coverMediaId: 'IMG_9363',
    cameraZoom: 12.6,
    cameraPitch: 42,
    cameraBearing: 130,
  },
  {
    id: 'd1-capepillar',
    day: 1,
    order: 5,
    title: 'Cape Pillar · 南半球最高海蚀绝壁',
    subtitle: '300m Dolerite Sea Cliffs & Caves',
    coords: [148.0082, -43.2230],
    icon: 'cliff',
    highlightTag: '300米辉绿岩柱',
    story:
      '快艇紧贴着高达 300 米的辉绿岩垂直石柱群穿梭，幽深的海蚀洞穴近在咫尺。仰头望去仿佛闯入巨神劈开的石之管风琴，每一次涌浪拍壁都震撼人心。',
    mediaIds: [
      'IMG_9374',
      'IMG_9383',
      'IMG_9386',
      'IMG_9399',
      'IMG_9406',
      'IMG_9409',
      'IMG_9412',
      'IMG_9413',
      'IMG_9416',
    ],
    coverMediaId: 'IMG_9412',
    cameraZoom: 12.8,
    cameraPitch: 48,
    cameraBearing: 65,
  },
  {
    id: 'd1-tasmanisland',
    day: 1,
    order: 5,
    title: '塔斯曼岛灯塔与海豹岩巡航',
    subtitle: 'Tasman Island & Fur Seal Rocks',
    coords: [148.0163, -43.2415],
    icon: 'lighthouse',
    badge: '航海高光',
    highlightTag: '灯塔孤岛 + 3段视频',
    story:
      '绕行孤悬外海的塔斯曼岛！山巅纯白灯塔守望着南大洋的狂风巨浪，礁石上慵懒晒太阳的海豹群与盘旋海鸟齐聚，船头飞溅的白色浪花把探险感拉到满格。',
    mediaIds: [
      'IMG_9417',
      'IMG_9418',
      'IMG_9419',
      'IMG_9420',
      'IMG_9421',
      'IMG_9423',
      'IMG_9424',
      'IMG_9425',
      'IMG_9427',
      'IMG_9428',
      'IMG_9429',
      'IMG_9430',
      'IMG_9434',
      'IMG_9436',
    ],
    coverMediaId: 'IMG_9428',
    cameraZoom: 13.0,
    cameraPitch: 48,
    cameraBearing: -35,
  },
  {
    id: 'd1-tasmanarch',
    day: 1,
    order: 6,
    title: '塔斯曼拱门与魔鬼厨房 · Tasman Arch',
    subtitle: "Tasman Arch & Devil's Kitchen",
    coords: [147.9518, -43.0421],
    icon: 'arch',
    highlightTag: '返程海岸奇观',
    story:
      '下船返程途中顺路拐进海岸奇石步道，从悬崖顶端俯瞰被海水亿万年掏空的巨大天然石拱门与深邃峡湾，随后一路向西驶回 3 Kirval Ct 大本营休息。',
    mediaIds: [
      'IMG_9437',
      'IMG_9438',
      'IMG_9439',
      'IMG_9440',
      'IMG_9441',
      'IMG_9442',
      'IMG_9443',
      'IMG_9444',
      'IMG_9445',
    ],
    coverMediaId: 'IMG_9442',
    cameraZoom: 12.6,
    cameraPitch: 40,
    cameraBearing: 30,
  },

  // ==================== DAY 2 ====================
  {
    id: 'd2-kettering',
    day: 2,
    order: 7,
    title: 'Kettering 轮渡码头 · 携车登岛',
    subtitle: 'Bruny Island Ferry Terminal',
    coords: [147.2646, -43.1269],
    icon: 'ferry',
    highlightTag: '跨海轮渡',
    story:
      '清晨从 3 Kirval Ct 大本营出发南下 Kettering 小镇，排进跨海渡轮车道。随着汽笛轻鸣横渡 D’Entrecasteaux 水道，正式开启布鲁尼双岛寻宝日。',
    mediaIds: ['IMG_9469'],
    coverMediaId: 'IMG_9469',
    cameraZoom: 12.5,
    cameraPitch: 38,
    cameraBearing: 125,
  },
  {
    id: 'd2-queenelizabeth',
    day: 2,
    order: 8,
    title: '北布鲁尼翡翠浅滩 · Cape Queen Elizabeth',
    subtitle: 'North Bruny Volcanic Cobble Coast',
    coords: [147.3855, -43.1977],
    icon: 'beach',
    highlightTag: '果冻海砾石滩',
    story:
      '下船后先探访北布鲁尼东岸，黑色火山鹅卵石滩外是一片澄澈见底的薄荷绿果冻海，远山与低垂云朵静静映在水面上。',
    mediaIds: ['IMG_9472', 'IMG_9477', 'IMG_9481'],
    coverMediaId: 'IMG_9477',
    cameraZoom: 12.5,
    cameraPitch: 40,
    cameraBearing: 55,
  },
  {
    id: 'd2-theneck',
    day: 2,
    order: 9,
    title: 'The Neck · 南北双海一线天观景台',
    subtitle: 'Truganini Lookout Panorama',
    coords: [147.3489, -43.2694],
    icon: 'lookout',
    badge: '超宽全景',
    highlightTag: '360° 双湾全景图',
    story:
      '拾级登上木栈道最高处，一条纤细金色沙洲在脚下奇迹般地将左右两片碧海分隔开来，用一张超宽幅全景照片装下整座海湾的壮阔弧线。',
    mediaIds: ['IMG_9482'],
    coverMediaId: 'IMG_9482',
    cameraZoom: 12.8,
    cameraPitch: 46,
    cameraBearing: 165,
  },
  {
    id: 'd2-adventurebay',
    day: 2,
    order: 10,
    title: 'Adventure Bay · 探险湾午后海风',
    subtitle: 'South Bruny Island Sheltered Cove',
    coords: [147.3540, -43.3638],
    icon: 'bay',
    highlightTag: '南岛静谧海湾',
    story:
      '驶入南布鲁尼岛的 Adventure Bay，当年航海家停泊补给的避风海湾如今宁静悠长，沿着绵延白沙滩吹着海风慢步放空。',
    mediaIds: ['IMG_9490', 'IMG_9491', 'IMG_9492'],
    coverMediaId: 'IMG_9490',
    cameraZoom: 12.4,
    cameraPitch: 38,
    cameraBearing: 80,
  },
  {
    id: 'd2-mangana',
    day: 2,
    order: 11,
    title: '⚠️ Mount Mangana · 非四驱险路劝退折返点',
    subtitle: 'Coolangatta Rd Unsealed Track Retreat!',
    coords: [147.2253, -43.3643],
    icon: 'roadblock',
    badge: '隐藏彩蛋',
    isEasterEgg: true,
    highlightTag: '2WD 果断战术撤退',
    story:
      '原本打算穿越雨林前往布鲁尼最高峰 Mount Mangana，结果一拐上尘土飞扬、陡峭湿滑的非铺装砂石险路，看着挡风玻璃前扬起的漫天黄土，非四驱小车当机立断原地掉头撤退离岛——保住底盘直奔惠灵顿山！',
    mediaIds: ['IMG_9500', 'IMG_9501'],
    coverMediaId: 'IMG_9500',
    cameraZoom: 12.4,
    cameraPitch: 45,
    cameraBearing: -60,
  },
  {
    id: 'd2-wellington',
    day: 2,
    order: 12,
    title: '惠灵顿山之巅 · kunanyi / Mt Wellington',
    subtitle: '1,271m Summit Pinnacle Boardwalk',
    coords: [147.2372, -42.8956],
    icon: 'mountain',
    highlightTag: '海拔1271米俯瞰全城',
    story:
      '乘渡轮离岛后一路北上沿盘山公路直冲海拔 1271 米的 kunanyi 山顶！迎着高山烈风站在观景栈道上，整个霍巴特港湾、德文特河道与刚刚去过的半岛群岛尽收眼底。',
    mediaIds: ['IMG_9519', 'IMG_9521', 'IMG_9530', 'IMG_9533'],
    coverMediaId: 'IMG_9530',
    cameraZoom: 12.6,
    cameraPitch: 46,
    cameraBearing: 95,
  },
  {
    id: 'd2-waterfront-night',
    day: 2,
    order: 13,
    title: '霍巴特码头夜色 · Constitution Dock',
    subtitle: 'Hobart Waterfront Evening Stroll',
    coords: [147.3346, -42.8819],
    icon: 'harbor',
    highlightTag: '海港渔火晚餐',
    story:
      '下山来到灯火摇曳的霍巴特海滨船坞，桅杆倒映在深蓝色的港湾水面里，吹着晚风吃一顿地道海鲜后再回 3 Kirval Ct 大本营安眠。',
    mediaIds: ['IMG_9539', 'IMG_9540', 'IMG_9541', 'IMG_9545'],
    coverMediaId: 'IMG_9545',
    cameraZoom: 14.5,
    cameraPitch: 40,
    cameraBearing: 45,
  },

  // ==================== DAY 3 ====================
  {
    id: 'd3-pooley',
    day: 3,
    order: 14,
    title: 'Pooley Wines · 砂岩古宅微醺品酒',
    subtitle: 'Belmont Vineyard · Coal River Valley',
    coords: [147.4292, -42.7402],
    icon: 'winery',
    badge: '微醺时刻',
    highlightTag: '起泡酒与芝士冷切拼盘',
    story:
      '第三天睡到自然醒，从大本营驱车前往历史古镇 Richmond 外围的 Pooley Wines。在温暖阳光洒满木桌的 Coach House 砂岩院落里，摇晃着冰镇塔州白葡萄酒，配上一整板芝士、冷切火腿、酸黄瓜与现烤法棍，把假期节奏慢到极致。',
    mediaIds: ['IMG_9558', 'IMG_9559', 'IMG_9563'],
    coverMediaId: 'IMG_9558',
    cameraZoom: 13.0,
    cameraPitch: 38,
    cameraBearing: -20,
  },
  {
    id: 'd3-mona',
    day: 3,
    order: 15,
    title: 'MONA · 新旧艺术博物馆',
    subtitle: 'Museum of Old and New Art · Berriedale',
    coords: [147.2613, -42.8129],
    icon: 'museum',
    highlightTag: '深入地底的前卫艺术殿堂',
    story:
      '午后从酒庄一路开车跨越德文特河直抵 Berriedale 半岛。耐候钢与绿植屋顶依水而建，潜入深凿在砂岩地底三层的暗黑迷宫展厅，开启一场荒诞、大胆又充满冲击力的当代艺术奇遇。',
    mediaIds: ['IMG_9568'],
    coverMediaId: 'IMG_9568',
    cameraZoom: 13.8,
    cameraPitch: 44,
    cameraBearing: 35,
  },
  {
    id: 'd3-kirval',
    day: 3,
    order: 16,
    title: '大本营 · 3 Kirval Ct 温馨驻地',
    subtitle: 'Home Base · 3 Kirval Ct, West Hobart',
    coords: [147.30791, -42.8839],
    icon: 'basecamp',
    badge: '每日归巢',
    highlightTag: '西霍巴特山坡民宿',
    story:
      '连续三晚温暖收留我们的西霍巴特大本营（3 Kirval Ct）！每次结束一天山海跋涉推门回到这里，都像游戏角色回到了安全感满满的篝火营地。',
    mediaIds: ['IMG_9575'],
    coverMediaId: 'IMG_9575',
    cameraZoom: 14.2,
    cameraPitch: 38,
    cameraBearing: 15,
  },

  // ==================== DAY 4 ====================
  {
    id: 'd4-salamanca',
    day: 4,
    order: 17,
    title: '萨拉曼卡周六集市 · Salamanca Market',
    subtitle: 'Historic Sandstone Warehouses & Stalls',
    coords: [147.3320, -42.8866],
    icon: 'market',
    badge: '周六限定',
    highlightTag: '百年砂岩街区烟火气',
    story:
      '恰逢周六！古老砂岩仓库前的街道变身热闹非凡的露天大集市，手工艺摊位、街头艺人演奏、新鲜塔州蔬果与现烤扇贝派香气交织，满眼都是鲜活的生活烟火气。',
    mediaIds: ['IMG_9597', 'IMG_9598', 'IMG_9601', 'IMG_9602'],
    coverMediaId: 'IMG_9597',
    cameraZoom: 15.2,
    cameraPitch: 44,
    cameraBearing: -25,
  },
  {
    id: 'd4-wharf',
    day: 4,
    order: 18,
    title: '海滨栈桥漫步 · Franklin Wharf',
    subtitle: 'Brooke Street Pier & Sullivan’s Cove',
    coords: [147.3327, -42.8841],
    icon: 'harbor',
    highlightTag: '晴空船坞漫步',
    story:
      '拎着集市淘到的小物件，沿着阳光明媚的 Brooke Street Pier 与 Franklin Wharf 海滨木栈道一路向北漫步，与停泊的游艇和海鸥告别。',
    mediaIds: ['IMG_9608', 'IMG_9609', 'IMG_9610', 'IMG_9611'],
    coverMediaId: 'IMG_9608',
    cameraZoom: 15.3,
    cameraPitch: 42,
    cameraBearing: 20,
  },
  {
    id: 'd4-tmag',
    day: 4,
    order: 19,
    title: '塔斯马尼亚博物馆与美术馆 · TMAG',
    subtitle: 'Tasmanian Museum and Art Gallery',
    coords: [147.3316, -42.8819],
    icon: 'gallery',
    highlightTag: '艺术与岛屿历史收官',
    story:
      '旅程最后一站走进市中心历史悠久的 TMAG，在古典画作、南极科考史料与塔斯马尼亚自然标本之间静静回味这四天的山海记忆，随后奔赴霍巴特机场完美收官！',
    mediaIds: [
      'IMG_9615',
      'IMG_9617',
      'IMG_9618',
      'IMG_9619',
      'IMG_9620',
      'IMG_9621',
      'IMG_9622',
    ],
    coverMediaId: 'IMG_9622',
    cameraZoom: 15.3,
    cameraPitch: 42,
    cameraBearing: -10,
  },
];

export const CHECKPOINTS: Checkpoint[] = RAW_CHECKPOINTS.map((cp, idx) => ({
  ...cp,
  order: idx + 1,
}));
