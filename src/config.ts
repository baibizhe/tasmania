export const TRIP_CONFIG = {
  title: 'Tasmania 四日海岛寻宝记',
  subtitle: 'SOUTHEAST TASMANIA EXPEDITION · 2026.11.25 – 11.28',
  /**
   * 复古 4 位密码锁口令（默认设为出发日期 1125，可随时修改为任意 4 位数字）
   */
  passcode: '1125',
  passcodeHint: '提示：我们的塔州出发日期（4 位数字 MMDD）',
  basecamp: {
    id: 'basecamp-kirval',
    name: '大本营 · 3 Kirval Ct',
    enName: 'Basecamp · 3 Kirval Ct, West Hobart',
    coords: [147.30791, -42.8839] as [number, number],
  },
  airport: {
    id: 'hobart-airport',
    name: '霍巴特机场',
    enName: 'Hobart Airport (HBA)',
    coords: [147.5065, -42.8364] as [number, number],
  },
};
