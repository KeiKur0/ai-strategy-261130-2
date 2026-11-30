/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import japanMap from '@svg-maps/japan';
import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Check, Copy, MapPin, Pencil, Trash2} from 'lucide-react';

type StayType = '旅館' | 'ホテル' | 'ゲストハウス' | 'アウトドア';
type RegionKey =
  | 'all'
  | 'hokkaido_tohoku'
  | 'kanto'
  | 'chubu'
  | 'kansai'
  | 'chugoku_shikoku'
  | 'kyushu_okinawa';
type SortKey = 'newest' | 'rating' | 'price_asc';

interface SubScores {
  bath: number;
  food: number;
  view: number;
  value: number;
}

interface StayRecord {
  id: string;
  name: string;
  pref: string;
  x: number;
  y: number;
  date: string;
  type: StayType;
  rating: number;
  sub: SubScores;
  price: number;
  memo: string;
}

interface PrefectureMeta {
  id: string;
  name: string;
  region: Exclude<RegionKey, 'all'>;
  cx: number;
  cy: number;
}

const STORAGE_KEY = 'travel_stay_map_v2';
const MAP_W = 438;
const MAP_H = 516;

const PREF_META: PrefectureMeta[] = [
  {id: 'hokkaido', name: '北海道', region: 'hokkaido_tohoku', cx: 368, cy: 62},
  {id: 'aomori', name: '青森県', region: 'hokkaido_tohoku', cx: 338, cy: 125},
  {id: 'iwate', name: '岩手県', region: 'hokkaido_tohoku', cx: 349, cy: 158},
  {id: 'miyagi', name: '宮城県', region: 'hokkaido_tohoku', cx: 342, cy: 189},
  {id: 'akita', name: '秋田県', region: 'hokkaido_tohoku', cx: 329, cy: 156},
  {id: 'yamagata', name: '山形県', region: 'hokkaido_tohoku', cx: 324, cy: 188},
  {id: 'fukushima', name: '福島県', region: 'hokkaido_tohoku', cx: 324, cy: 214},
  {id: 'ibaraki', name: '茨城県', region: 'kanto', cx: 328, cy: 240},
  {id: 'tochigi', name: '栃木県', region: 'kanto', cx: 319, cy: 231},
  {id: 'gunma', name: '群馬県', region: 'kanto', cx: 303, cy: 235},
  {id: 'saitama', name: '埼玉県', region: 'kanto', cx: 309, cy: 247},
  {id: 'chiba', name: '千葉県', region: 'kanto', cx: 328, cy: 260},
  {id: 'tokyo', name: '東京都', region: 'kanto', cx: 312, cy: 255},
  {id: 'kanagawa', name: '神奈川県', region: 'kanto', cx: 309, cy: 262},
  {id: 'niigata', name: '新潟県', region: 'chubu', cx: 298, cy: 207},
  {id: 'toyama', name: '富山県', region: 'chubu', cx: 269, cy: 233},
  {id: 'ishikawa', name: '石川県', region: 'chubu', cx: 259, cy: 228},
  {id: 'fukui', name: '福井県', region: 'chubu', cx: 246, cy: 252},
  {id: 'yamanashi', name: '山梨県', region: 'chubu', cx: 296, cy: 258},
  {id: 'nagano', name: '長野県', region: 'chubu', cx: 284, cy: 245},
  {id: 'gifu', name: '岐阜県', region: 'chubu', cx: 263, cy: 252},
  {id: 'shizuoka', name: '静岡県', region: 'chubu', cx: 289, cy: 269},
  {id: 'aichi', name: '愛知県', region: 'chubu', cx: 268, cy: 272},
  {id: 'mie', name: '三重県', region: 'kansai', cx: 251, cy: 284},
  {id: 'shiga', name: '滋賀県', region: 'kansai', cx: 246, cy: 266},
  {id: 'kyoto', name: '京都府', region: 'kansai', cx: 233, cy: 266},
  {id: 'osaka', name: '大阪府', region: 'kansai', cx: 232, cy: 280},
  {id: 'hyogo', name: '兵庫県', region: 'kansai', cx: 221, cy: 273},
  {id: 'nara', name: '奈良県', region: 'kansai', cx: 241, cy: 288},
  {id: 'wakayama', name: '和歌山県', region: 'kansai', cx: 234, cy: 298},
  {id: 'tottori', name: '鳥取県', region: 'chugoku_shikoku', cx: 201, cy: 264},
  {id: 'shimane', name: '島根県', region: 'chugoku_shikoku', cx: 168, cy: 274},
  {id: 'okayama', name: '岡山県', region: 'chugoku_shikoku', cx: 201, cy: 275},
  {id: 'hiroshima', name: '広島県', region: 'chugoku_shikoku', cx: 179, cy: 282},
  {id: 'yamaguchi', name: '山口県', region: 'chugoku_shikoku', cx: 158, cy: 290},
  {id: 'tokushima', name: '徳島県', region: 'chugoku_shikoku', cx: 208, cy: 298},
  {id: 'kagawa', name: '香川県', region: 'chugoku_shikoku', cx: 204, cy: 291},
  {id: 'ehime', name: '愛媛県', region: 'chugoku_shikoku', cx: 181, cy: 307},
  {id: 'kochi', name: '高知県', region: 'chugoku_shikoku', cx: 193, cy: 312},
  {id: 'fukuoka', name: '福岡県', region: 'kyushu_okinawa', cx: 137, cy: 308},
  {id: 'saga', name: '佐賀県', region: 'kyushu_okinawa', cx: 127, cy: 310},
  {id: 'nagasaki', name: '長崎県', region: 'kyushu_okinawa', cx: 124, cy: 316},
  {id: 'kumamoto', name: '熊本県', region: 'kyushu_okinawa', cx: 138, cy: 328},
  {id: 'oita', name: '大分県', region: 'kyushu_okinawa', cx: 154, cy: 314},
  {id: 'miyazaki', name: '宮崎県', region: 'kyushu_okinawa', cx: 151, cy: 340},
  {id: 'kagoshima', name: '鹿児島県', region: 'kyushu_okinawa', cx: 132, cy: 348},
  {id: 'okinawa', name: '沖縄県', region: 'kyushu_okinawa', cx: 79, cy: 463},
];

const PREF_BY_ID = new Map(PREF_META.map((p) => [p.id, p]));
const PREF_BY_NAME = new Map(PREF_META.map((p) => [p.name, p]));

const REGION_TABS: {key: RegionKey; label: string; zoom: number; tx: number; ty: number}[] = [
  {key: 'all', label: '全国', zoom: 1, tx: 0, ty: 0},
  {key: 'hokkaido_tohoku', label: '北海道・東北', zoom: 1.85, tx: -375, ty: 20},
  {key: 'kanto', label: '関東', zoom: 3.2, tx: -786, ty: -542},
  {key: 'chubu', label: '中部', zoom: 2.6, tx: -496, ty: -371},
  {key: 'kansai', label: '関西', zoom: 3.0, tx: -486, ty: -567},
  {key: 'chugoku_shikoku', label: '中国・四国', zoom: 2.6, tx: -262, ty: -496},
  {key: 'kyushu_okinawa', label: '九州・沖縄', zoom: 1.9, tx: -18, ty: -454},
];

const STAY_TYPES: {value: StayType; label: string}[] = [
  {value: '旅館', label: '温泉・旅館'},
  {value: 'ホテル', label: 'ホテル'},
  {value: 'ゲストハウス', label: 'ゲストハウス・民宿'},
  {value: 'アウトドア', label: 'グランピング・キャンプ'},
];

function getTodayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getDefaultSamples(): StayRecord[] {
  return [
    {
      id: 'sample_1',
      name: '湯布院温泉 山のホテル夢想園',
      pref: '大分県',
      x: 152,
      y: 315,
      date: '2026-09-14',
      type: '旅館',
      rating: 5.0,
      sub: {bath: 5, food: 5, view: 5, value: 4},
      price: 26000,
      memo: '由布岳を望む広大な露天風呂が圧巻。朝夕とも地元食材の懐石料理が丁寧だった。',
    },
    {
      id: 'sample_2',
      name: '富士屋ホテル',
      pref: '神奈川県',
      x: 304,
      y: 263,
      date: '2026-10-03',
      type: 'ホテル',
      rating: 4.5,
      sub: {bath: 4, food: 5, view: 4, value: 4},
      price: 34000,
      memo: 'クラシックな木造建築とダイニングの雰囲気が格別。歴史好きにはたまらない滞在。',
    },
    {
      id: 'sample_3',
      name: '札幌パークホテル',
      pref: '北海道',
      x: 350,
      y: 72,
      date: '2026-08-21',
      type: 'ホテル',
      rating: 4.0,
      sub: {bath: 3, food: 4, view: 5, value: 5},
      price: 14000,
      memo: '中島公園に隣接していて朝の散歩が気持ちいい。駅アクセスもよくコスパ良好。',
    },
    {
      id: 'sample_4',
      name: '町家ゲストハウス 京都月屋',
      pref: '京都府',
      x: 234,
      y: 270,
      date: '2026-11-02',
      type: 'ゲストハウス',
      rating: 4.5,
      sub: {bath: 4, food: 4, view: 4, value: 5},
      price: 9000,
      memo: '坪庭付きの町家を改装した落ち着いた宿。オーナーに教えてもらった近くの居酒屋も大当たり。',
    },
  ];
}

function loadInitialStays(): StayRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultSamples();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : getDefaultSamples();
  } catch {
    return getDefaultSamples();
  }
}

function renderStarsText(val: number): string {
  const full = Math.floor(val);
  const half = val - full >= 0.5 ? '☆' : '';
  return '★'.repeat(full) + half + ' ' + val.toFixed(1);
}

export default function App() {
  const [stays, setStays] = useState<StayRecord[]>(loadInitialStays);
  const [selectedStayId, setSelectedStayId] = useState<string | null>(() => {
    const init = loadInitialStays();
    return init[0]?.id ?? null;
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  // Draft form state
  const [name, setName] = useState('');
  const [pref, setPref] = useState('神奈川県');
  const [draftX, setDraftX] = useState(309);
  const [draftY, setDraftY] = useState(262);
  const [date, setDate] = useState(getTodayStr);
  const [stayType, setStayType] = useState<StayType>('旅館');
  const [rating, setRating] = useState(4.5);
  const [sub, setSub] = useState<SubScores>({bath: 4, food: 5, view: 4, value: 4});
  const [price, setPrice] = useState(18000);
  const [memo, setMemo] = useState('');

  // Map view state
  const [pinMode, setPinMode] = useState(true);
  const [activeRegion, setActiveRegion] = useState<RegionKey>('all');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({x: 0, y: 0});
  const [isDragging, setIsDragging] = useState(false);

  // Filter / Sort state
  const [filterType, setFilterType] = useState<'all' | StayType>('all');
  const [onlyHighRating, setOnlyHighRating] = useState(false);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortKey>('newest');
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const mapSvgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{
    down: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    panX: number;
    panY: number;
  }>({down: false, moved: false, startX: 0, startY: 0, panX: 0, panY: 0});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stays));
    } catch {
      // Ignore quota errors
    }
  }, [stays]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2200);
  };

  const stats = useMemo(() => {
    const count = stays.length;
    const prefSet = new Set(stays.map((s) => s.pref));
    const prefCount = prefSet.size;
    const pct = Math.round((prefCount / 47) * 100);
    const avgRating =
      count > 0
        ? (stays.reduce((acc, s) => acc + Number(s.rating || 0), 0) / count).toFixed(2)
        : null;
    const avgPrice =
      count > 0
        ? Math.round(stays.reduce((acc, s) => acc + Number(s.price || 0), 0) / count)
        : null;
    return {count, prefCount, pct, avgRating, avgPrice, prefSet};
  }, [stays]);

  const selectedStay = useMemo(
    () => stays.find((s) => s.id === selectedStayId) ?? null,
    [stays, selectedStayId],
  );

  const filteredStays = useMemo(() => {
    const kw = search.trim().toLowerCase();
    const list = stays.filter((s) => {
      const matchType = filterType === 'all' || s.type === filterType;
      const matchRating = !onlyHighRating || s.rating >= 4.0;
      const matchKw =
        !kw ||
        s.name.toLowerCase().includes(kw) ||
        s.pref.toLowerCase().includes(kw) ||
        (s.memo && s.memo.toLowerCase().includes(kw));
      return matchType && matchRating && matchKw;
    });

    return [...list].sort((a, b) => {
      if (sort === 'rating') return b.rating - a.rating;
      if (sort === 'price_asc') return a.price - b.price;
      return String(b.date || '').localeCompare(String(a.date || ''));
    });
  }, [stays, filterType, onlyHighRating, search, sort]);

  const resetFormToNew = () => {
    setEditingId(null);
    setName('');
    setMemo('');
    setDate(getTodayStr());
  };

  const startEditing = (stay: StayRecord) => {
    setEditingId(stay.id);
    setSelectedStayId(stay.id);
    setName(stay.name);
    setPref(stay.pref);
    setDraftX(stay.x);
    setDraftY(stay.y);
    setDate(stay.date || '');
    setStayType(stay.type);
    setRating(stay.rating);
    setSub(stay.sub || {bath: 4, food: 4, view: 4, value: 4});
    setPrice(stay.price || 15000);
    setMemo(stay.memo || '');
    document.getElementById('sec-form')?.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  const deleteStay = (id: string) => {
    const remaining = stays.filter((s) => s.id !== id);
    setStays(remaining);
    if (selectedStayId === id) {
      setSelectedStayId(remaining[0]?.id ?? null);
    }
    if (editingId === id) {
      resetFormToNew();
    }
    showToast('宿泊記録を削除しました');
  };

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      document.getElementById('stayName')?.focus();
      showToast('宿泊施設名を入力してください');
      return;
    }

    const record: StayRecord = {
      id: editingId ?? `stay_${Date.now()}`,
      name: trimmedName,
      pref,
      x: draftX,
      y: draftY,
      date,
      type: stayType,
      rating,
      sub,
      price,
      memo: memo.trim(),
    };

    if (editingId) {
      setStays((prev) => prev.map((s) => (s.id === editingId ? record : s)));
      showToast('宿泊記録を更新しました');
    } else {
      setStays((prev) => [record, ...prev]);
      showToast(`マップに「${record.name}」を記録しました`);
    }
    setSelectedStayId(record.id);
    resetFormToNew();
  };

  const handleRegionSelect = (tab: (typeof REGION_TABS)[number]) => {
    setActiveRegion(tab.key);
    setZoom(tab.zoom);
    setPan({x: tab.tx, y: tab.ty});
  };

  const updateZoomAnchored = (nextZoom: number) => {
    if (nextZoom <= 1) {
      setZoom(1);
      setPan({x: 0, y: 0});
      return;
    }
    const ratio = nextZoom / zoom;
    setPan((prev) => ({
      x: MAP_W / 2 - (MAP_W / 2 - prev.x) * ratio,
      y: MAP_H / 2 - (MAP_H / 2 - prev.y) * ratio,
    }));
    setZoom(nextZoom);
  };

  const focusOnCoords = (x: number, y: number) => {
    const nextZoom = 2.4;
    setZoom(nextZoom);
    setPan({x: MAP_W / 2 - x * nextZoom, y: MAP_H / 2 - y * nextZoom});
  };

  const handleMapPointerDown = (ev: React.PointerEvent<SVGSVGElement>) => {
    const target = ev.target as Element | null;
    if (target?.closest('.pin-group')) return;
    dragRef.current = {
      down: true,
      moved: false,
      startX: ev.clientX,
      startY: ev.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    setIsDragging(true);
  };

  const handleMapPointerMove = (ev: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.down || !mapSvgRef.current) return;
    const dx = ev.clientX - dragRef.current.startX;
    const dy = ev.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
      const rect = mapSvgRef.current.getBoundingClientRect();
      // Preserve aspect ratio mapping for viewBox="0 0 438 516"
      const scale = Math.min(rect.width / MAP_W, rect.height / MAP_H);
      setPan({
        x: dragRef.current.panX + dx / scale,
        y: dragRef.current.panY + dy / scale,
      });
    }
  };

  const handleMapPointerUp = (ev: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.down) return;
    const wasMoved = dragRef.current.moved;
    dragRef.current.down = false;
    setIsDragging(false);

    if (!wasMoved && pinMode && mapSvgRef.current) {
      const ctm = mapSvgRef.current.getScreenCTM();
      if (ctm) {
        const pt = mapSvgRef.current.createSVGPoint();
        pt.x = ev.clientX;
        pt.y = ev.clientY;
        const svgPt = pt.matrixTransform(ctm.inverse());
        const mapX = (svgPt.x - pan.x) / zoom;
        const mapY = (svgPt.y - pan.y) / zoom;
        if (mapX >= 0 && mapX <= MAP_W && mapY >= 0 && mapY <= MAP_H) {
          setDraftX(Math.round(mapX * 10) / 10);
          setDraftY(Math.round(mapY * 10) / 10);
          const target = ev.target as Element | null;
          const clickedPref = target?.getAttribute('data-pref');
          if (clickedPref) {
            setPref(clickedPref);
          }
        }
      }
    }
  };

  const handleCopyAll = async () => {
    if (stays.length === 0) {
      showToast('コピーする記録がまだありません');
      return;
    }
    const lines = [`【旅宿マップ帳 宿泊記録まとめ（${stays.length}軒）】`, ''];
    stays.forEach((s) => {
      lines.push(`・${s.name}（${s.pref} ／ ${s.type}）`);
      lines.push(
        `  評価：★${s.rating.toFixed(1)} ／ ${Number(s.price).toLocaleString('ja-JP')}円 ／ ${s.date || '日付未入力'}`,
      );
      if (s.memo) lines.push(`  メモ：${s.memo}`);
    });
    const text = lines.join('\n');
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    showToast('旅の記録まとめをコピーしました');
    window.setTimeout(() => setCopied(false), 2000);
  };

  const invScale = 1 / Math.sqrt(zoom);

  return (
    <div className="min-h-screen bg-[#f7f6f2] text-[#1a2124]">
      {/* Top Bar: 3-zone contract */}
      <header className="border-b border-[#dfdacf] bg-white">
        <div className="mx-auto flex max-w-[1260px] items-center justify-between gap-6 px-5 py-3">
          <a href="#top" className="shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-[#1a2124]">
            旅宿マップ帳
          </a>

          <nav aria-label="ページ内移動" className="hidden items-center gap-6 text-sm font-medium text-[#4c575c] md:flex">
            <a href="#sec-map" className="shrink-0 whitespace-nowrap hover:text-[#1a2124] hover:underline">
              日本地図マップ
            </a>
            <a href="#sec-form" className="shrink-0 whitespace-nowrap hover:text-[#1a2124] hover:underline">
              宿を記録する
            </a>
            <a href="#sec-list" className="shrink-0 whitespace-nowrap hover:text-[#1a2124] hover:underline">
              宿泊記録一覧
            </a>
          </nav>

          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#1d4e5f] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#143a47]"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'コピーしました' : '旅の記録をコピー'}</span>
          </button>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-[1260px] px-4 pb-16 pt-6 md:px-6 md:pt-7">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="mb-1.5 max-w-2xl text-balance text-[clamp(1.35rem,2.6vw,1.8rem)] font-bold leading-snug">
              泊まった宿を日本地図にピン留めして、評価と思い出を残す
            </h1>
            <p className="max-w-[62ch] text-sm text-[#4c575c]">
              地図上の好きな場所をタップしてピンを置き、宿名と評価を記録できます。データはお使いのブラウザ内に自動保存されます。
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setStays([]);
              setSelectedStayId(null);
              resetFormToNew();
              showToast('記録をすべて空にしました');
            }}
            className="min-h-[42px] whitespace-nowrap rounded-md border border-[#c4bdb0] bg-white px-3.5 py-2 text-sm font-semibold text-[#1a2124] transition-colors hover:bg-[#efede6]"
          >
            記録をすべて空にする
          </button>
        </div>

        {/* Summary KPI Strip */}
        <section
          aria-label="宿泊統計"
          className="mb-6 grid grid-cols-2 gap-3 rounded-[14px] border border-[#dfdacf] bg-white p-4 sm:grid-cols-4 sm:px-6 sm:py-5"
        >
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold text-[#707c82]">記録した宿泊先</span>
            <span className="text-xl font-bold tabular-nums">{stats.count}軒</span>
            <span className="text-xs text-[#4c575c]">ブラウザ内に自動保存</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold text-[#707c82]">宿泊した都道府県</span>
            <span className="text-xl font-bold tabular-nums">{stats.prefCount} / 47</span>
            <span className="text-xs tabular-nums text-[#4c575c]">制覇率 {stats.pct}%</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold text-[#707c82]">平均満足度</span>
            <span className="text-xl font-bold tabular-nums">
              {stats.avgRating ? `★ ${stats.avgRating}` : '-'}
            </span>
            <span className="text-xs text-[#4c575c]">5.0満点中の平均</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold text-[#707c82]">平均宿泊料金（1泊）</span>
            <span className="text-xl font-bold tabular-nums">
              {stats.avgPrice ? `${stats.avgPrice.toLocaleString('ja-JP')}円` : '-'}
            </span>
            <span className="text-xs text-[#4c575c]">記録した宿の平均</span>
          </div>
        </section>

        {/* Map + Form Workspace */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.18fr)_410px]">
          {/* Interactive Japan Map */}
          <section
            id="sec-map"
            aria-labelledby="mapHeading"
            className="rounded-[14px] border border-[#dfdacf] bg-white p-4 md:p-5"
          >
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#dfdacf] pb-3">
              <h2 id="mapHeading" className="text-base font-bold">
                日本地図マップ
              </h2>
              <span className="text-xs text-[#707c82]">ピンをタップで詳細 · 地図タップで位置指定</span>
            </div>

            <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="地方にズーム">
                {REGION_TABS.map((tab) => {
                  const active = activeRegion === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => handleRegionSelect(tab)}
                      className={`min-h-[38px] whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[#1d4e5f] bg-[#1d4e5f] text-white'
                          : 'border-[#dfdacf] bg-[#efede6] text-[#4c575c] hover:bg-[#e6e3da] hover:text-[#1a2124]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="縮小"
                  onClick={() => updateZoomAnchored(Math.max(1, Math.round((zoom - 0.3) * 10) / 10))}
                  className="min-h-[38px] min-w-[38px] rounded-md border border-[#c4bdb0] bg-white font-bold hover:bg-[#efede6]"
                >
                  −
                </button>
                <input
                  type="range"
                  min={1}
                  max={3.5}
                  step={0.1}
                  value={zoom}
                  aria-label="地図の拡大率"
                  onChange={(e) => updateZoomAnchored(Number(e.target.value))}
                  className="w-24 cursor-pointer accent-[#1d4e5f]"
                />
                <button
                  type="button"
                  aria-label="拡大"
                  onClick={() => updateZoomAnchored(Math.min(3.5, Math.round((zoom + 0.3) * 10) / 10))}
                  className="min-h-[38px] min-w-[38px] rounded-md border border-[#c4bdb0] bg-white font-bold hover:bg-[#efede6]"
                >
                  ＋
                </button>
              </div>
            </div>

            <div className="relative h-[430px] w-full touch-none select-none overflow-hidden rounded-[10px] border border-[#dfdacf] bg-[#e7eef1] sm:h-[520px]">
              <svg
                ref={mapSvgRef}
                viewBox={`0 0 ${MAP_W} ${MAP_H}`}
                role="img"
                aria-label="宿泊記録用の日本地図"
                onPointerDown={handleMapPointerDown}
                onPointerMove={handleMapPointerMove}
                onPointerUp={handleMapPointerUp}
                onPointerLeave={handleMapPointerUp}
                className={`block h-full w-full ${
                  isDragging ? 'cursor-grabbing' : pinMode ? 'cursor-crosshair' : 'cursor-grab'
                }`}
              >
                <g transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`}>
                  <rect x={-400} y={-400} width={1400} height={1400} fill="transparent" />

                  {/* Subtle Okinawa inset frame */}
                  <rect
                    x={4}
                    y={416}
                    width={126}
                    height={95}
                    rx={6}
                    fill="rgba(255,255,255,0.28)"
                    stroke="#9db0b8"
                    strokeWidth={0.9 * invScale}
                    strokeDasharray="3 2"
                  />
                  <text
                    x={12}
                    y={428}
                    fontSize={7 * invScale}
                    fill="#4f5e66"
                    fontWeight={600}
                    style={{pointerEvents: 'none'}}
                  >
                    沖縄
                  </text>

                  {/* Real 47 Prefectures from @svg-maps/japan */}
                  <g>
                    {(japanMap as {locations: Array<{id: string; name: string; path: string}>}).locations.map((loc) => {
                      const meta = PREF_BY_ID.get(loc.id);
                      const jpName = meta ? meta.name : loc.name;
                      const visited = stats.prefSet.has(jpName);
                      const selected = jpName === pref;
                      return (
                        <path
                          key={loc.id}
                          d={loc.path}
                          data-pref={jpName}
                          style={{
                            strokeWidth: (selected ? 1.3 : 0.7) * invScale,
                          }}
                          className={`pref-shape ${visited ? 'is-visited' : ''} ${selected ? 'is-selected' : ''}`}
                        >
                          <title>{jpName}</title>
                        </path>
                      );
                    })}
                  </g>

                  {/* Recorded Stay Pins */}
                  <g>
                    {stays.map((s) => {
                      const active = s.id === selectedStayId;
                      const pinColor =
                        s.rating >= 4.5 ? '#c26d1f' : s.rating >= 3.5 ? '#1d4e5f' : '#64748b';
                      return (
                        <g
                          key={s.id}
                          className="pin-group cursor-pointer"
                          transform={`translate(${s.x} ${s.y})`}
                          tabIndex={0}
                          role="button"
                          aria-label={`${s.name} ${s.rating.toFixed(1)}`}
                          onClick={(ev) => {
                            ev.stopPropagation();
                            setSelectedStayId(s.id);
                          }}
                          onKeyDown={(ev) => {
                            if (ev.key === 'Enter' || ev.key === ' ') {
                              ev.preventDefault();
                              setSelectedStayId(s.id);
                            }
                          }}
                        >
                          {active && <circle r={11 * invScale} fill="rgba(194, 109, 31, 0.28)" />}
                          <circle
                            r={(active ? 6.5 : 5) * invScale}
                            fill={pinColor}
                            stroke="#ffffff"
                            strokeWidth={1.5 * invScale}
                            className="pin-circle"
                          />
                          <text
                            y={-8.5 * invScale}
                            textAnchor="middle"
                            fontSize={8 * invScale}
                            fontWeight={700}
                            fill="#1a2124"
                            stroke="#ffffff"
                            strokeWidth={2 * invScale}
                            paintOrder="stroke"
                          >
                            {active ? s.name.slice(0, 10) : `★${s.rating.toFixed(1)}`}
                          </text>
                        </g>
                      );
                    })}
                  </g>

                  {/* Draft Pin Marker */}
                  <g style={{pointerEvents: 'none'}}>
                    <circle
                      cx={draftX}
                      cy={draftY}
                      r={10 * invScale}
                      fill="rgba(29,78,95,0.22)"
                      stroke="#1d4e5f"
                      strokeWidth={1.2 * invScale}
                      strokeDasharray="2.5 2"
                    />
                    <circle
                      cx={draftX}
                      cy={draftY}
                      r={3.8 * invScale}
                      fill="#1d4e5f"
                      stroke="#ffffff"
                      strokeWidth={1.4 * invScale}
                    />
                  </g>
                </g>
              </svg>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4c575c]">
              <span className="tabular-nums">
                選択中の位置：{pref}（座標 {Math.round(draftX)}, {Math.round(draftY)}）
              </span>
              <button
                type="button"
                onClick={() => setPinMode((prev) => !prev)}
                className={`min-h-[38px] whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  pinMode
                    ? 'border-[#1d4e5f] bg-[#eaf2f5] text-[#1d4e5f]'
                    : 'border-[#dfdacf] bg-[#efede6] text-[#4c575c]'
                }`}
              >
                地図クリックで位置合わせ：{pinMode ? 'ON' : 'OFF'}
              </button>
            </div>

            {selectedStay && (
              <div className="mt-3.5 flex flex-col gap-2 rounded-[10px] border border-[#dfdacf] bg-[#efede6] p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-base font-bold text-[#1a2124]">{selectedStay.name}</span>
                  <span className="font-bold tabular-nums text-[#c26d1f]">
                    {renderStarsText(selectedStay.rating)}
                  </span>
                </div>
                <div className="text-xs tabular-nums text-[#4c575c]">
                  {selectedStay.pref} · {selectedStay.type} · {selectedStay.date || '日付未入力'} ·{' '}
                  {Number(selectedStay.price).toLocaleString('ja-JP')}円/泊
                </div>
                <p className="text-sm leading-relaxed text-[#1a2124]">
                  {selectedStay.memo || '（メモなし）'}
                </p>
                <div className="mt-1 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => startEditing(selectedStay)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#dfdacf] bg-white px-3 py-1 text-xs font-semibold hover:bg-[#f7f6f2]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>この記録を編集</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteStay(selectedStay.id)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#f1c6c6] bg-[#fef2f2] px-3 py-1 text-xs font-semibold text-[#b91c1c] hover:bg-[#fee2e2]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>削除</span>
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Input / Edit Form */}
          <section
            id="sec-form"
            aria-labelledby="formHeading"
            className="rounded-[14px] border border-[#dfdacf] bg-white p-4 md:p-5"
          >
            <div className="mb-4 flex items-baseline justify-between gap-2 border-b border-[#dfdacf] pb-3">
              <h2 id="formHeading" className="text-base font-bold">
                {editingId ? '宿泊記録を編集する' : '宿泊した施設を記録する'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetFormToNew}
                  className="min-h-[36px] rounded-md border border-[#dfdacf] bg-[#efede6] px-2.5 text-xs font-semibold text-[#4c575c]"
                >
                  新規入力に戻る
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <label htmlFor="stayName" className="text-sm font-bold">
                    宿泊施設名
                  </label>
                  <span className="text-xs text-[#707c82]">必須</span>
                </div>
                <input
                  id="stayName"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="例：湯布院温泉 山のホテル夢想園"
                  className="min-h-[44px] w-full rounded-md border border-[#c4bdb0] bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="stayPref" className="mb-1.5 block text-sm font-bold">
                    都道府県
                  </label>
                  <select
                    id="stayPref"
                    value={pref}
                    onChange={(e) => {
                      const nextPref = e.target.value;
                      setPref(nextPref);
                      const found = PREF_BY_NAME.get(nextPref);
                      if (found) {
                        setDraftX(found.cx);
                        setDraftY(found.cy);
                      }
                    }}
                    className="min-h-[44px] w-full rounded-md border border-[#c4bdb0] bg-white px-2.5 py-2 text-sm"
                  >
                    {PREF_META.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="stayDate" className="mb-1.5 block text-sm font-bold">
                    宿泊日
                  </label>
                  <input
                    id="stayDate"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="min-h-[44px] w-full rounded-md border border-[#c4bdb0] bg-white px-2.5 py-2 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-sm font-bold">宿のタイプ</span>
                <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="宿のタイプ">
                  {STAY_TYPES.map((t) => {
                    const active = stayType === t.value;
                    return (
                      <button
                        key={t.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setStayType(t.value)}
                        className={`min-h-[42px] whitespace-nowrap rounded-md border px-2 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[#1d4e5f] bg-[#eaf2f5] text-[#1d4e5f]'
                            : 'border-[#dfdacf] bg-white text-[#4c575c] hover:bg-[#efede6]'
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <span className="text-sm font-bold">総合評価（★1.0〜5.0）</span>
                  <span className="font-bold tabular-nums text-[#c26d1f]">
                    {renderStarsText(rating)}
                  </span>
                </div>
                <div className="mb-2 grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = Math.round(rating) === star;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className={`min-h-[42px] rounded-md border text-sm font-bold tabular-nums transition-colors ${
                          active
                            ? 'border-[#c26d1f] bg-[#fff5ea] text-[#c26d1f]'
                            : 'border-[#dfdacf] bg-[#efede6] text-[#4c575c]'
                        }`}
                      >
                        ★{star}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={0.5}
                  value={rating}
                  aria-label="総合評価スライダー"
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="h-8 w-full cursor-pointer accent-[#1d4e5f]"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <span className="text-sm font-bold">項目別の感想スライダー</span>
                  <span className="text-xs text-[#707c82]">1〜5点</span>
                </div>
                <div className="grid grid-cols-2 gap-x-3.5 gap-y-2.5 rounded-[10px] bg-[#efede6] p-3">
                  {(
                    [
                      ['bath', '風呂・設備'],
                      ['food', '食事・朝食'],
                      ['view', '立地・眺め'],
                      ['value', 'コスパ'],
                    ] as [keyof SubScores, string][]
                  ).map(([key, label]) => (
                    <div key={key}>
                      <label className="mb-0.5 flex justify-between text-xs font-semibold text-[#4c575c]">
                        <span>{label}</span>
                        <span className="tabular-nums">{sub[key]}</span>
                      </label>
                      <input
                        type="range"
                        min={1}
                        max={5}
                        step={1}
                        value={sub[key]}
                        onChange={(e) =>
                          setSub((prev) => ({...prev, [key]: Number(e.target.value)}))
                        }
                        className="w-full cursor-pointer accent-[#1d4e5f]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-baseline justify-between">
                  <label htmlFor="stayPriceSlider" className="text-sm font-bold">
                    1泊の目安料金（お一人あたり）
                  </label>
                  <span className="text-sm font-bold tabular-nums">
                    {price.toLocaleString('ja-JP')}円
                  </span>
                </div>
                <input
                  id="stayPriceSlider"
                  type="range"
                  min={3000}
                  max={60000}
                  step={1000}
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="h-8 w-full cursor-pointer accent-[#1d4e5f]"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <label htmlFor="stayMemo" className="text-sm font-bold">
                    旅メモ・よかった点
                  </label>
                  <span className="text-xs text-[#707c82]">再訪したい理由など</span>
                </div>
                <textarea
                  id="stayMemo"
                  value={memo}
                  onChange={(e) => setMemo(e.target.value)}
                  rows={3}
                  placeholder="例：露天風呂から見える夕日が最高。次回は紅葉の時期に連泊したい。"
                  className="w-full rounded-md border border-[#c4bdb0] bg-white px-3 py-2 text-sm leading-relaxed"
                />
              </div>

              <button
                type="submit"
                className="min-h-[46px] w-full rounded-md bg-[#1d4e5f] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#143a47]"
              >
                {editingId ? '変更を保存する' : 'マップに記録する'}
              </button>
            </form>
          </section>
        </div>

        {/* Recorded Stay Cards List */}
        <section
          id="sec-list"
          aria-labelledby="listHeading"
          className="mt-6 rounded-[14px] border border-[#dfdacf] bg-white p-4 md:p-5"
        >
          <div className="mb-4 flex items-baseline justify-between gap-2 border-b border-[#dfdacf] pb-3">
            <h2 id="listHeading" className="text-base font-bold">
              記録した宿泊施設一覧
            </h2>
            <span className="text-xs tabular-nums text-[#707c82]">
              {filteredStays.length}件表示
            </span>
          </div>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="宿タイプ絞り込み">
              {(
                [
                  ['all', 'すべて'],
                  ['旅館', '温泉・旅館'],
                  ['ホテル', 'ホテル'],
                  ['ゲストハウス', 'ゲストハウス・民宿'],
                  ['アウトドア', 'アウトドア'],
                ] as ['all' | StayType, string][]
              ).map(([val, label]) => {
                const active = filterType === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setFilterType(val)}
                    className={`min-h-[38px] whitespace-nowrap rounded-md border px-3 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#1d4e5f] bg-[#1d4e5f] text-white'
                        : 'border-[#dfdacf] bg-[#efede6] text-[#4c575c] hover:bg-[#e6e3da]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyHighRating((prev) => !prev)}
                className={`min-h-[38px] whitespace-nowrap rounded-md border px-3 py-1 text-xs font-semibold transition-colors ${
                  onlyHighRating
                    ? 'border-[#1d4e5f] bg-[#1d4e5f] text-white'
                    : 'border-[#dfdacf] bg-[#efede6] text-[#4c575c] hover:bg-[#e6e3da]'
                }`}
              >
                ★4.0以上のみ
              </button>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="宿名・都道府県・メモで検索…"
                aria-label="宿泊記録を検索"
                className="min-h-[40px] min-w-[180px] rounded-md border border-[#c4bdb0] bg-white px-3 py-1.5 text-sm"
              />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                aria-label="並び替え"
                className="min-h-[40px] rounded-md border border-[#c4bdb0] bg-white px-2.5 py-1.5 text-sm"
              >
                <option value="newest">新しい宿泊順</option>
                <option value="rating">評価が高い順</option>
                <option value="price_asc">料金が安い順</option>
              </select>
            </div>
          </div>

          {filteredStays.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#4c575c]">
              表示できる宿泊記録がありません。上の地図やフォームから最初の宿を記録してみてください。
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
              {filteredStays.map((s) => {
                const active = s.id === selectedStayId;
                return (
                  <article
                    key={s.id}
                    className={`flex flex-col justify-between gap-2.5 rounded-[10px] border p-4 transition-colors ${
                      active
                        ? 'border-[#1d4e5f] bg-[#eaf2f5]'
                        : 'border-[#dfdacf] bg-white hover:border-[#c4bdb0]'
                    }`}
                  >
                    <div>
                      <div className="text-xs tabular-nums text-[#707c82]">
                        {s.pref} · {s.type} · {s.date || '日付未設定'}
                      </div>
                      <h3 className="my-1 text-base font-bold text-[#1a2124]">{s.name}</h3>
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-bold tabular-nums text-[#c26d1f]">
                          {renderStarsText(s.rating)}
                        </span>
                        <span className="tabular-nums text-[#4c575c]">
                          {Number(s.price).toLocaleString('ja-JP')}円/泊
                        </span>
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed text-[#4c575c]">
                      {s.memo || '（メモなし）'}
                    </p>

                    <div className="flex flex-wrap gap-2.5 border-t border-[#dfdacf] pt-2 text-xs tabular-nums text-[#707c82]">
                      <span>風呂 {s.sub?.bath ?? 4}</span>
                      <span>食事 {s.sub?.food ?? 4}</span>
                      <span>眺め {s.sub?.view ?? 4}</span>
                      <span>コスパ {s.sub?.value ?? 4}</span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedStayId(s.id);
                          focusOnCoords(s.x, s.y);
                          document
                            .getElementById('sec-map')
                            ?.scrollIntoView({behavior: 'smooth', block: 'start'});
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-md border border-[#dfdacf] bg-[#efede6] px-2.5 text-xs font-semibold hover:bg-[#e6e3da]"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        <span>地図で見る</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditing(s)}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-md border border-[#dfdacf] bg-[#efede6] px-2.5 text-xs font-semibold hover:bg-[#e6e3da]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>編集</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteStay(s.id)}
                        className="ml-auto inline-flex min-h-[38px] items-center gap-1 rounded-md border border-[#f1c6c6] bg-[#fef2f2] px-2.5 text-xs font-semibold text-[#b91c1c] hover:bg-[#fee2e2]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>削除</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1260px] flex-wrap justify-between gap-3 border-t border-[#dfdacf] px-5 pb-8 pt-4 text-xs text-[#707c82]">
        <span>旅宿マップ帳 — ブラウザ完結（外部API・ログイン不要）</span>
        <span>記録した宿のデータはお使いの端末のブラウザ（localStorage）に保存されます。</span>
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#1a2124] px-4 py-2.5 text-sm font-semibold text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
