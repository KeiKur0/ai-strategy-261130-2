/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useMemo, useState} from 'react';
import {Check, Copy, Printer, RotateCcw} from 'lucide-react';

type PurposeId =
  | 'open'
  | 'promo'
  | 'getwell'
  | 'condolence_49'
  | 'condolence_after'
  | 'birthday';

type RecipientId = 'business' | 'shop' | 'personal';
type ToneId = 'bright' | 'elegant' | 'natural' | 'calm';
type SpaceId = 'compact' | 'floor';
type BoardFormat = 'tatefuda' | 'card';

interface PurposeConfig {
  id: PurposeId;
  name: string;
  sub: string;
  defaultHeadings: string[];
  defaultCardText: string;
  avoid: string[];
  flowers: {role: string; name: string}[];
}

const STORAGE_KEY = 'hana_gift_planner_v1';

const PURPOSES: PurposeConfig[] = [
  {
    id: 'open',
    name: '開店・開業祝い',
    sub: '新店舗・サロン・病院',
    defaultHeadings: ['祝 御開店', '御祝', '祝 御開業', '祝 開院'],
    defaultCardText:
      'ご開店おめでとうございます。貴店のますますのご繁栄を心よりお祈り申し上げます。',
    avoid: [
      '「火事」や「赤字」を連想させる真っ赤な花単体・赤一色のラッピングは避けます。',
      '「散る・枯れる」印象の強い花や、飲食店では香りの強すぎるユリ・カサブランカは控えます。',
      'お祝い札には「祝 御開店」などを赤文字で立てるのが一般的です。',
    ],
    flowers: [
      {role: '主役', name: '胡蝶蘭・大輪ガーベラ・シンビジウム'},
      {role: '引き立て', name: 'オンシジューム（黄色系）・トルコキキョウ'},
      {role: '葉物・動き', name: 'モンステラ・ユーカリ・ドラセナ'},
    ],
  },
  {
    id: 'promo',
    name: '就任・昇進祝い',
    sub: '代表就任・栄転・周年',
    defaultHeadings: ['祝 御就任', '御祝', '祝 御栄転', '祝 〇周年'],
    defaultCardText:
      'このたびのご就任を心よりお祝い申し上げます。今後ますますのご活躍をお祈りいたします。',
    avoid: [
      '「首が落ちる」イメージの椿や、花粉が落ちてスーツや書類を汚しやすい花は避けます。',
      '個人宅ではなくオフィス宛てが多いため、花瓶不要でそのまま飾れる仕立てが好まれます。',
      '立て札は贈り主の「会社名＋役職＋氏名」を省略せず記載すると丁寧です。',
    ],
    flowers: [
      {role: '主役', name: '白・ピンクの胡蝶蘭、または大輪カサブランカ'},
      {role: '引き立て', name: 'カラー・グロリオサ・デンファレ'},
      {role: '葉物・動き', name: 'ハラン・ゴッドセフィアナ・竹・松系'},
    ],
  },
  {
    id: 'getwell',
    name: 'お見舞い・快気祝',
    sub: '入院中・自宅療養',
    defaultHeadings: ['お見舞い', '一日も早いご回復を', '快気祝'],
    defaultCardText:
      '一日も早いご回復を心よりお祈りしております。どうぞご無理なさらずお過ごしください。',
    avoid: [
      '鉢植え（「根付く」＝「寝付く」を連想）は必ず外し、切り花のアレンジメントにします。',
      '花粉や香りが強い花（ユリ・フリージア等）、首から落ちる椿、シクラメン（「死・苦」）はNGです。',
      '病室はスペースが限られるため、水替え不要のコンパクトな器入りが安心です。',
    ],
    flowers: [
      {role: '主役', name: 'パステル色のガーベラ・スプレーバラ（トゲ処理済）'},
      {role: '引き立て', name: 'スイートピー・カーネーション・マトリカリア'},
      {role: '葉物・動き', name: 'アイビー・レモンリーフ（明るく清潔感のある葉）'},
    ],
  },
  {
    id: 'condolence_49',
    name: 'お供え（四十九日前）',
    sub: '枕花・葬儀後・初七日',
    defaultHeadings: ['御供', '供', '謹んでお悔やみ申し上げます'],
    defaultCardText:
      'ご逝去の報に接し、心よりお悔やみ申し上げます。安らかなご永眠をお祈りいたします。',
    avoid: [
      '四十九日までは「白のみ（白×グリーン）」を基本とし、派手な赤・ピンク・オレンジは外します。',
      'トゲのあるバラやアザミ、毒のある彼岸花・スズラン、ツル性の花は避けます。',
      '宗教（仏式・キリスト教・神道）が不明な場合は、菊を使わない白ユリ・洋花中心が無難です。',
    ],
    flowers: [
      {role: '主役', name: '白ユリ（テッポウユリ等）・輪菊（白）'},
      {role: '引き立て', name: '白トルコキキョウ・白カーネーション・デンファレ'},
      {role: '葉物・動き', name: 'ルスカス・ドラセナ（落ち着いた深緑）'},
    ],
  },
  {
    id: 'condolence_after',
    name: '法要・命日（49日後）',
    sub: '一周忌・三回忌・お盆',
    defaultHeadings: ['御供', '御仏前', 'ご命日によせて'],
    defaultCardText:
      'ご仏前に謹んでお花をお供え申し上げます。安らかなお眠りをお祈りいたします。',
    avoid: [
      '四十九日以降は白に淡い紫・水色・淡い黄色を少し加えると心が和らぎますが、濃い赤や黒は避けます。',
      'トゲのあるバラは原則外します（故人が特に好きだった場合はトゲ処理の上で相談）。',
      'ご自宅の仏壇脇に置く場合は、高さ40cm前後の対（つい）または片面アレンジが実用的です。',
    ],
    flowers: [
      {role: '主役', name: '白・薄紫のトルコキキョウ・小菊・ピンポンマム'},
      {role: '引き立て', name: 'ブルースター・紫のスターチス・白カーネーション'},
      {role: '葉物・動き', name: 'ユーカリ・ゴッド・レモンリーフ'},
    ],
  },
  {
    id: 'birthday',
    name: '誕生日・送別祝い',
    sub: '記念日・退職・お礼',
    defaultHeadings: ['お誕生日おめでとう', '感謝', 'お疲れさまでした'],
    defaultCardText:
      'お誕生日おめでとうございます。笑顔あふれる素敵な一年になりますように。',
    avoid: [
      '送別会や電車移動がある場合は、持ち帰りやすい「紙袋に入るブーケ」にします。',
      '黄色い花単体は相手によって解釈が分かれることがあるため、暖色やグリーンと混ぜて華やかに組むのがおすすめです。',
      '相手の好きな色や誕生花が決まっていれば、1種類だけ主役に加えると特別感が出ます。',
    ],
    flowers: [
      {role: '主役', name: '季節のバラ・ダリア・ラナンキュラス（時期により調整）'},
      {role: '引き立て', name: 'ガーベラ・アルストロメリア・カスミソウ'},
      {role: '葉物・動き', name: 'ユーカリポポラス・アイビー'},
    ],
  },
];

const RECIPIENTS: {id: RecipientId; name: string; sub: string}[] = [
  {id: 'business', name: '法人・取引先', sub: '丁寧・格式重視'},
  {id: 'shop', name: '店舗・サロン', sub: '見栄え・空間配慮'},
  {id: 'personal', name: '友人・ご家族', sub: '親しみ・好み重視'},
];

const TONES: {
  id: ToneId;
  name: string;
  sub: string;
  swatches: string[];
  note: string;
}[] = [
  {
    id: 'bright',
    name: '明るく華やか',
    sub: '黄色・オレンジ・アプリコット',
    swatches: ['#F59E0B', '#FB923C', '#FEF3C7', '#4D7C0F'],
    note: 'お祝いの場を一気に明るくするビタミン系配色。赤単色を避けつつ華やかさを出せます。',
  },
  {
    id: 'elegant',
    name: '上品・ピンク系',
    sub: '淡ピンク・白・ラベンダー',
    swatches: ['#F472B6', '#FBCFE8', '#FAF5FF', '#3F6212'],
    note: 'サロン・女性宛て・幅広い年齢層に好まれる柔らかな上品トーン。',
  },
  {
    id: 'natural',
    name: '白×グリーン',
    sub: '白・クリーム・爽やかな緑',
    swatches: ['#FFFFFF', '#ECFCCB', '#65A30D', '#1E3A2F'],
    note: '飲食店・クリニック・どんな内装にも馴染む清潔感重視の組み合わせ。',
  },
  {
    id: 'calm',
    name: '落ち着いた敬意',
    sub: '白・淡紫・淡青（法要向け）',
    swatches: ['#FFFFFF', '#E9D5FF', '#BAE6FD', '#334155'],
    note: 'お悔やみ・法要に適した静かで礼節のある配色です。',
  },
];

interface PlannerState {
  purposeId: PurposeId;
  recipientId: RecipientId;
  budget: number;
  toneId: ToneId;
  space: SpaceId;
  boardFormat: BoardFormat;
  heading: string;
  sender: string;
  recipientName: string;
  cardMessage: string;
}

const DEFAULT_STATE: PlannerState = {
  purposeId: 'open',
  recipientId: 'shop',
  budget: 11000,
  toneId: 'bright',
  space: 'compact',
  boardFormat: 'tatefuda',
  heading: '祝 御開店',
  sender: '株式会社〇〇 代表取締役 山田太郎',
  recipientName: '',
  cardMessage: PURPOSES[0].defaultCardText,
};

function loadInitialState(): PlannerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return {...DEFAULT_STATE, ...JSON.parse(raw)};
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<PlannerState>(loadInitialState);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const purpose = useMemo(
    () => PURPOSES.find((p) => p.id === state.purposeId) ?? PURPOSES[0],
    [state.purposeId],
  );
  const recipient = useMemo(
    () => RECIPIENTS.find((r) => r.id === state.recipientId) ?? RECIPIENTS[0],
    [state.recipientId],
  );
  const tone = useMemo(
    () => TONES.find((t) => t.id === state.toneId) ?? TONES[0],
    [state.toneId],
  );

  const isCondolence =
    state.purposeId === 'condolence_49' || state.purposeId === 'condolence_after';
  const isEarlyCondolence = state.purposeId === 'condolence_49';

  const recommendation = useMemo(() => {
    const b = state.budget;
    const p = state.purposeId;
    const r = state.recipientId;
    const sp = state.space;

    let style = 'アレンジメント（器付き）';
    let styleSub = '花瓶不要でそのまま飾れる';
    let size = '高さ35cm × 幅30cm';
    let sizeSub = '卓上・受付に収まるサイズ';
    let delivery = '前日〜当日午前着';
    let deliverySub = '相手先の在席時間を確認';

    if (p === 'getwell') {
      style = 'コンパクトアレンジメント';
      styleSub = '鉢植えNG・水替え不要';
      size = b >= 11000 ? '高さ28cm × 幅28cm' : '高さ22cm × 幅22cm';
      sizeSub = '病室の棚・床頭台に置ける大きさ';
      delivery = '面会時に手渡し／受付渡し';
      deliverySub = '生花持ち込み可否を病院に確認';
    } else if (p === 'condolence_49' || p === 'condolence_after') {
      if (b >= 22000 && sp === 'floor') {
        style = '供花スタンド（1段）';
        styleSub = '斎場・式場向けの大型仕様';
        size = '高さ165cm × 幅75cm';
        sizeSub = '会場の入口・祭壇脇用';
      } else {
        style = 'お供えアレンジメント';
        styleSub = 'そのまま仏壇・枕元に飾れる';
        size =
          b >= 16500
            ? '高さ55cm × 幅42cm'
            : b >= 8800
              ? '高さ40cm × 幅32cm'
              : '高さ30cm × 幅25cm';
        sizeSub = 'ご自宅の仏壇脇・台に置けるサイズ';
      }
      delivery = p === 'condolence_49' ? '通夜・葬儀の前日〜数時間前' : '法要当日の午前中';
      deliverySub = '喪主・ご遺族の受取都合を優先';
    } else if (p === 'birthday' && r === 'personal' && sp === 'compact') {
      style = '花束（ブーケ）またはアレンジ';
      styleSub = '手渡し・持ち帰りやすい仕立て';
      size = b >= 11000 ? '長さ45cm × 幅32cm' : '長さ35cm × 幅25cm';
      sizeSub = '持ち帰り用の紙袋サイズ';
      delivery = '会食・渡す当日に受け取り';
      deliverySub = '保水ゼリー付きで注文すると安心';
    } else if (b >= 22000 && sp === 'floor' && r !== 'personal') {
      style = b >= 27500 ? '胡蝶蘭3本立（またはスタンド花）' : '豪華スタンド花（1〜2段）';
      styleSub =
        b >= 27500 ? '法人祝いの王道・1〜2ヶ月長持ち' : '店頭で目を引く華やかな祝い花';
      size = b >= 27500 ? '高さ80cm × 幅50cm' : '高さ175cm × 幅85cm';
      sizeSub = 'エントランス・ロビー設置向け';
      delivery = '開店・就任の当日午前中（前日可）';
      deliverySub = '搬入可能時間を先方に事前確認';
    } else if (b >= 16500 && r === 'business') {
      style = 'ミディ胡蝶蘭 / 豪華アレンジ';
      styleSub = '長持ち・高級感があり法人向き';
      size = '高さ55cm × 幅40cm';
      sizeSub = '受付カウンター・役員室向け';
      delivery = '開店・就任の当日午前中（前日可）';
      deliverySub = '搬入可能時間を先方に事前確認';
    } else {
      style = 'お祝いアレンジメント（器付き）';
      styleSub = '手間なくそのまま飾れる仕様';
      size = b >= 11000 ? '高さ42cm × 幅35cm' : '高さ30cm × 幅25cm';
      sizeSub = 'カウンター・レジ横に収まる大きさ';
      delivery = '開店・就任の当日午前中（前日可）';
      deliverySub = '搬入可能時間を先方に事前確認';
    }

    return {style, styleSub, size, sizeSub, delivery, deliverySub};
  }, [state.budget, state.purposeId, state.recipientId, state.space]);

  const handlePurposeSelect = (next: PurposeConfig) => {
    setState((prev) => {
      let nextTone = prev.toneId;
      if (next.id === 'condolence_49') nextTone = 'natural';
      else if (next.id === 'condolence_after') nextTone = 'calm';
      else if (prev.toneId === 'calm') nextTone = 'bright';

      const nextFormat: BoardFormat =
        next.id === 'birthday' || next.id === 'getwell' ? 'card' : prev.boardFormat;

      return {
        ...prev,
        purposeId: next.id,
        heading: next.defaultHeadings[0],
        cardMessage: next.defaultCardText,
        toneId: nextTone,
        boardFormat: nextFormat,
      };
    });
  };

  const handleCopyMemo = async () => {
    const lines = [
      '【お花のご注文・ご相談メモ】',
      `ご用途：${purpose.name}（お届け先：${recipient.name}）`,
      `ご予算：${state.budget.toLocaleString('ja-JP')}円（税込目安）`,
      `希望スタイル：${recommendation.style}（目安サイズ：${recommendation.size}）`,
      `希望の色味：${tone.name}（${tone.sub}）`,
      `飾る場所：${state.space === 'compact' ? '受付・卓上向け（コンパクト）' : '床置き・店頭向け'}`,
      '',
      `▼ 札・カードの内容（${state.boardFormat === 'tatefuda' ? '縦書き立て札' : 'メッセージカード'}）`,
      `・頭書き：${state.heading.trim() || '（未入力）'}`,
      ...(state.recipientName.trim() ? [`・宛名：${state.recipientName.trim()} 様`] : []),
      `・贈り主：${state.sender.trim() || '（未入力）'}`,
      ...(state.boardFormat === 'card' && state.cardMessage.trim()
        ? [`・本文：${state.cardMessage.trim()}`]
        : []),
      '',
      '▼ 花材イメージ・配慮点',
      ...purpose.flowers.map((f) => `・${f.role}：${f.name}`),
      `・避けたい花：${purpose.avoid[0]}`,
    ];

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
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] text-[#1b1d1b]">
      {/* Top Bar: 3-zone contract */}
      <header className="no-print border-b border-[#e4e0d5] bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-5 py-3">
          <a
            href="#top"
            className="font-serif-jp shrink-0 whitespace-nowrap text-lg font-bold tracking-wide text-[#1b1d1b]"
          >
            花贈り構成・立て札メーカー
          </a>

          <nav
            aria-label="ページ内ナビゲーション"
            className="hidden items-center gap-6 text-sm font-medium text-[#52514b] md:flex"
          >
            <a href="#sec-plan" className="shrink-0 whitespace-nowrap hover:text-[#1b1d1b] hover:underline">
              おすすめ構成
            </a>
            <a href="#sec-manner" className="shrink-0 whitespace-nowrap hover:text-[#1b1d1b] hover:underline">
              避けるべき花とマナー
            </a>
            <a href="#sec-tatefuda" className="shrink-0 whitespace-nowrap hover:text-[#1b1d1b] hover:underline">
              立て札プレビュー
            </a>
          </nav>

          <button
            type="button"
            onClick={handleCopyMemo}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#264635] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1b3326] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#264635]"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'コピーしました' : '注文メモをコピー'}</span>
          </button>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-[1200px] px-4 pb-16 pt-6 md:px-6 md:pt-8">
        <div className="mb-6 space-y-2">
          <h1 className="font-serif-jp max-w-3xl text-balance text-[clamp(1.38rem,2.8vw,1.9rem)] font-bold leading-snug text-[#1b1d1b]">
            用途と予算を選ぶだけで、失礼のない花と立て札がすぐ決まる
          </h1>
          <p className="max-w-[68ch] text-[15px] leading-relaxed text-[#52514b]">
            お店へ行く前や電話注文の前に、タブーとなる花や色を自動で外したおすすめ構成と、そのまま注文に使える立て札文例を作成します。入力データはブラウザ内のみで処理されます。
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[410px_minmax(0,1fr)] lg:gap-7">
          {/* Left Controls */}
          <section
            aria-label="花贈りの条件選択"
            className="no-print rounded-[14px] border border-[#e4e0d5] bg-white p-5 md:p-6"
          >
            <div className="mb-5 flex items-baseline justify-between border-b border-[#e4e0d5] pb-3.5">
              <h2 className="text-base font-bold">贈る条件を選ぶ</h2>
              <button
                type="button"
                onClick={() => setState(DEFAULT_STATE)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#e4e0d5] bg-[#f2f0ea] px-3 py-1.5 text-xs font-semibold text-[#52514b] transition-colors hover:bg-[#eae6dd] hover:text-[#1b1d1b]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>初期値に戻す</span>
              </button>
            </div>

            {/* 1. Purpose */}
            <div className="mb-6">
              <div className="mb-2 flex items-baseline justify-between">
                <span className="text-sm font-bold">1. ご用途（シーン）</span>
                <span className="text-xs text-[#76746c]">マナー自動反映</span>
              </div>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="ご用途">
                {PURPOSES.map((p) => {
                  const active = p.id === state.purposeId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => handlePurposeSelect(p)}
                      className={`flex min-h-[50px] flex-col justify-center rounded-md border px-3 py-2 text-left transition-colors ${
                        active
                          ? 'border-[#264635] bg-[#eef4f0]'
                          : 'border-[#e4e0d5] bg-white hover:bg-[#f2f0ea]'
                      }`}
                    >
                      <span className="text-[13px] font-bold leading-snug text-[#1b1d1b]">
                        {p.name}
                      </span>
                      <span className="text-[11px] leading-snug text-[#52514b]">{p.sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Recipient */}
            <div className="mb-6">
              <div className="mb-2 flex items-baseline justify-between">
                <span className="text-sm font-bold">2. お届け先・相手との関係</span>
              </div>
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="お届け先">
                {RECIPIENTS.map((r) => {
                  const active = r.id === state.recipientId;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setState((prev) => ({...prev, recipientId: r.id}))}
                      className={`flex min-h-[50px] flex-col justify-center rounded-md border px-2.5 py-2 text-left transition-colors ${
                        active
                          ? 'border-[#264635] bg-[#eef4f0]'
                          : 'border-[#e4e0d5] bg-white hover:bg-[#f2f0ea]'
                      }`}
                    >
                      <span className="text-[13px] font-bold leading-snug text-[#1b1d1b]">
                        {r.name}
                      </span>
                      <span className="text-[11px] leading-snug text-[#52514b]">{r.sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Budget */}
            <div className="mb-6">
              <div className="mb-2 flex items-baseline justify-between">
                <label htmlFor="budgetInput" className="text-sm font-bold">
                  3. ご予算（税込目安）
                </label>
                <span className="text-xs text-[#76746c]">3,300円〜55,000円</span>
              </div>
              <div className="relative mb-2 flex items-center">
                <input
                  id="budgetInput"
                  type="number"
                  min={3300}
                  max={55000}
                  step={500}
                  value={state.budget}
                  onChange={(e) => {
                    const num = Number(e.target.value) || 3300;
                    const clamped = Math.max(3300, Math.min(55000, Math.round(num / 100) * 100));
                    setState((prev) => ({...prev, budget: clamped}));
                  }}
                  className="min-h-[44px] w-full rounded-md border border-[#c8c1b4] bg-white py-2 pl-3 pr-11 text-right text-lg font-bold tabular-nums"
                />
                <span className="pointer-events-none absolute right-3 text-sm text-[#76746c]">
                  円
                </span>
              </div>
              <input
                type="range"
                min={3300}
                max={55000}
                step={550}
                value={state.budget}
                aria-label="ご予算スライダー"
                onChange={(e) => setState((prev) => ({...prev, budget: Number(e.target.value)}))}
                className="h-8 w-full cursor-pointer accent-[#264635]"
              />
              <div className="flex justify-between text-[11px] tabular-nums text-[#76746c]">
                <span>3,300円</span>
                <span>11,000円</span>
                <span>27,500円</span>
                <span>55,000円</span>
              </div>
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {[5500, 11000, 22000, 33000].map((val) => {
                  const active = state.budget === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setState((prev) => ({...prev, budget: val}))}
                      className={`min-h-[40px] whitespace-nowrap rounded-md border px-1 text-xs font-semibold tabular-nums transition-colors ${
                        active
                          ? 'border-[#264635] bg-[#264635] text-white'
                          : 'border-[#e4e0d5] bg-[#f2f0ea] text-[#52514b] hover:bg-[#eae6dd] hover:text-[#1b1d1b]'
                      }`}
                    >
                      {val.toLocaleString('ja-JP')}円
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Tone */}
            <div className="mb-6">
              <div className="mb-2 flex items-baseline justify-between gap-2">
                <span className="text-sm font-bold">4. ご希望の雰囲気・色味</span>
                {isEarlyCondolence && (
                  <span className="text-xs text-[#76746c]">四十九日前は白×緑を推奨</span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="雰囲気と色味">
                {TONES.map((t) => {
                  const disabled =
                    isEarlyCondolence && (t.id === 'bright' || t.id === 'elegant');
                  const active = t.id === state.toneId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      disabled={disabled}
                      onClick={() => setState((prev) => ({...prev, toneId: t.id}))}
                      className={`flex min-h-[50px] flex-col justify-center rounded-md border px-3 py-2 text-left transition-colors ${
                        disabled ? 'cursor-not-allowed opacity-45' : ''
                      } ${
                        active
                          ? 'border-[#264635] bg-[#eef4f0]'
                          : 'border-[#e4e0d5] bg-white hover:bg-[#f2f0ea]'
                      }`}
                    >
                      <span className="text-[13px] font-bold leading-snug text-[#1b1d1b]">
                        {t.name}
                      </span>
                      <span className="text-[11px] leading-snug text-[#52514b]">{t.sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Space */}
            <div>
              <div className="mb-2 flex items-baseline justify-between">
                <span className="text-sm font-bold">5. 飾る場所・持ち帰り</span>
              </div>
              <div className="grid grid-cols-2 gap-1 rounded-md border border-[#e4e0d5] bg-[#f2f0ea] p-1">
                <button
                  type="button"
                  onClick={() => setState((prev) => ({...prev, space: 'compact'}))}
                  className={`min-h-[40px] whitespace-nowrap rounded px-2 text-xs font-semibold transition-colors ${
                    state.space === 'compact'
                      ? 'bg-white text-[#1b1d1b] shadow-xs'
                      : 'text-[#52514b] hover:text-[#1b1d1b]'
                  }`}
                >
                  受付・卓上に置く
                </button>
                <button
                  type="button"
                  onClick={() => setState((prev) => ({...prev, space: 'floor'}))}
                  className={`min-h-[40px] whitespace-nowrap rounded px-2 text-xs font-semibold transition-colors ${
                    state.space === 'floor'
                      ? 'bg-white text-[#1b1d1b] shadow-xs'
                      : 'text-[#52514b] hover:text-[#1b1d1b]'
                  }`}
                >
                  床置き・店頭向け
                </button>
              </div>
            </div>
          </section>

          {/* Right Column */}
          <div className="flex flex-col gap-6">
            {/* Recommended Floral Plan */}
            <section
              id="sec-plan"
              aria-labelledby="planHeading"
              className="rounded-[14px] border border-[#e4e0d5] bg-white p-5 md:p-6"
            >
              <div className="mb-5 flex items-baseline justify-between gap-3 border-b border-[#e4e0d5] pb-3.5">
                <h2 id="planHeading" className="text-base font-bold">
                  おすすめの花の構成
                </h2>
                <span className="whitespace-nowrap text-xs tabular-nums text-[#76746c]">
                  {purpose.name} · {state.budget.toLocaleString('ja-JP')}円
                </span>
              </div>

              <div className="mb-5 grid grid-cols-1 gap-4 border-b border-[#e4e0d5] pb-5 sm:grid-cols-3">
                <div>
                  <span className="mb-1 block text-xs font-semibold text-[#76746c]">
                    おすすめの仕立て
                  </span>
                  <span className="block text-base font-bold text-[#1b1d1b]">
                    {recommendation.style}
                  </span>
                  <span className="mt-0.5 block text-xs text-[#52514b]">
                    {recommendation.styleSub}
                  </span>
                </div>
                <div>
                  <span className="mb-1 block text-xs font-semibold text-[#76746c]">
                    サイズ感の目安
                  </span>
                  <span className="block text-base font-bold tabular-nums text-[#1b1d1b]">
                    {recommendation.size}
                  </span>
                  <span className="mt-0.5 block text-xs text-[#52514b]">
                    {recommendation.sizeSub}
                  </span>
                </div>
                <div>
                  <span className="mb-1 block text-xs font-semibold text-[#76746c]">
                    おすすめの渡し方
                  </span>
                  <span className="block text-base font-bold text-[#1b1d1b]">
                    {recommendation.delivery}
                  </span>
                  <span className="mt-0.5 block text-xs text-[#52514b]">
                    {recommendation.deliverySub}
                  </span>
                </div>
              </div>

              <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-[1.3fr_1fr]">
                <div className="rounded-[10px] bg-[#f2f0ea] p-4">
                  <h3 className="mb-2.5 text-sm font-bold text-[#1b1d1b]">花材バランスの目安</h3>
                  <ul className="space-y-2">
                    {purpose.flowers.map((f) => (
                      <li
                        key={f.role}
                        className="flex items-baseline justify-between gap-3 border-b border-[#e4e0d5] pb-1.5 text-sm last:border-b-0 last:pb-0"
                      >
                        <span className="text-[#1b1d1b]">{f.name}</span>
                        <span className="shrink-0 text-xs text-[#76746c]">{f.role}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-[10px] bg-[#f2f0ea] p-4">
                  <h3 className="mb-2.5 text-sm font-bold text-[#1b1d1b]">配色イメージとポイント</h3>
                  <div className="mb-2.5 flex items-center gap-2">
                    {tone.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="h-6 w-6 shrink-0 rounded-full border border-black/15"
                        style={{backgroundColor: hex}}
                      />
                    ))}
                  </div>
                  <p className="text-[13px] leading-relaxed text-[#52514b]">{tone.note}</p>
                </div>
              </div>

              <div
                id="sec-manner"
                className="rounded-[10px] border border-[#fed7aa] bg-[#fff7ed] p-4"
              >
                <h3 className="mb-1.5 text-sm font-bold text-[#9a3412]">
                  「{purpose.name}」で避けるべき花・マナー
                </h3>
                <ul className="list-disc space-y-1 pl-5 text-[13px] leading-relaxed text-[#1b1d1b]">
                  {purpose.avoid.map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Tatefuda / Message Card Builder */}
            <section
              id="sec-tatefuda"
              aria-labelledby="tatefudaHeading"
              className="rounded-[14px] border border-[#e4e0d5] bg-white p-5 md:p-6"
            >
              <div className="mb-5 flex items-baseline justify-between gap-3 border-b border-[#e4e0d5] pb-3.5">
                <h2 id="tatefudaHeading" className="text-base font-bold">
                  そのまま注文に使える立て札・カード
                </h2>
                <span className="whitespace-nowrap text-xs text-[#76746c]">リアルタイム確認</span>
              </div>

              <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-[1fr_260px]">
                <div className="space-y-5">
                  <div>
                    <span className="mb-2 block text-sm font-bold">表示スタイル</span>
                    <div className="grid grid-cols-2 gap-1 rounded-md border border-[#e4e0d5] bg-[#f2f0ea] p-1">
                      <button
                        type="button"
                        onClick={() => setState((prev) => ({...prev, boardFormat: 'tatefuda'}))}
                        className={`min-h-[40px] whitespace-nowrap rounded px-2 text-xs font-semibold transition-colors ${
                          state.boardFormat === 'tatefuda'
                            ? 'bg-white text-[#1b1d1b] shadow-xs'
                            : 'text-[#52514b] hover:text-[#1b1d1b]'
                        }`}
                      >
                        立て札（縦書き）
                      </button>
                      <button
                        type="button"
                        onClick={() => setState((prev) => ({...prev, boardFormat: 'card'}))}
                        className={`min-h-[40px] whitespace-nowrap rounded px-2 text-xs font-semibold transition-colors ${
                          state.boardFormat === 'card'
                            ? 'bg-white text-[#1b1d1b] shadow-xs'
                            : 'text-[#52514b] hover:text-[#1b1d1b]'
                        }`}
                      >
                        メッセージカード
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex items-baseline justify-between">
                      <label htmlFor="boardHeadingInput" className="text-sm font-bold">
                        頭書き（表書き）
                      </label>
                      <span className="text-xs text-[#76746c]">タップで切替</span>
                    </div>
                    <div className="mb-2.5 flex flex-wrap gap-1.5">
                      {purpose.defaultHeadings.map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => setState((prev) => ({...prev, heading: h}))}
                          className={`min-h-[38px] whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                            state.heading === h
                              ? 'border-[#264635] bg-[#264635] text-white'
                              : 'border-[#e4e0d5] bg-[#f2f0ea] text-[#52514b] hover:bg-[#eae6dd] hover:text-[#1b1d1b]'
                          }`}
                        >
                          {h}
                        </button>
                      ))}
                    </div>
                    <input
                      id="boardHeadingInput"
                      type="text"
                      value={state.heading}
                      onChange={(e) => setState((prev) => ({...prev, heading: e.target.value}))}
                      placeholder="例：祝 御開店"
                      className="min-h-[44px] w-full rounded-md border border-[#c8c1b4] bg-white px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="senderInput" className="mb-2 block text-sm font-bold">
                      贈り主名（会社名・お名前）
                    </label>
                    <input
                      id="senderInput"
                      type="text"
                      value={state.sender}
                      onChange={(e) => setState((prev) => ({...prev, sender: e.target.value}))}
                      placeholder="例：株式会社〇〇 代表取締役 山田太郎"
                      className="min-h-[44px] w-full rounded-md border border-[#c8c1b4] bg-white px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <div className="mb-2 flex items-baseline justify-between">
                      <label htmlFor="recipientNameInput" className="text-sm font-bold">
                        お届け先のお名前（任意）
                      </label>
                      <span className="text-xs text-[#76746c]">入れなくても可</span>
                    </div>
                    <input
                      id="recipientNameInput"
                      type="text"
                      value={state.recipientName}
                      onChange={(e) =>
                        setState((prev) => ({...prev, recipientName: e.target.value}))
                      }
                      placeholder="例：〇〇様へ（お供え時は空欄が一般的）"
                      className="min-h-[44px] w-full rounded-md border border-[#c8c1b4] bg-white px-3 py-2 text-sm"
                    />
                  </div>

                  {state.boardFormat === 'card' && (
                    <div>
                      <label htmlFor="cardMessageInput" className="mb-2 block text-sm font-bold">
                        一言メッセージ（カード用）
                      </label>
                      <textarea
                        id="cardMessageInput"
                        value={state.cardMessage}
                        onChange={(e) =>
                          setState((prev) => ({...prev, cardMessage: e.target.value}))
                        }
                        rows={3}
                        className="w-full rounded-md border border-[#c8c1b4] bg-white px-3 py-2 text-sm leading-relaxed"
                      />
                    </div>
                  )}
                </div>

                {/* Live Visual Preview */}
                <div
                  aria-label="立て札・カード仕上がりイメージ"
                  className="flex min-h-[280px] flex-col items-center justify-center rounded-[10px] border border-[#e4e0d5] bg-[#f2f0ea] p-5"
                >
                  {state.boardFormat === 'tatefuda' ? (
                    <div
                      className={`tatefuda-vertical font-serif-jp flex min-h-[240px] w-[150px] flex-col items-center justify-between gap-3 rounded border-2 px-3.5 py-4 shadow-md ${
                        isCondolence
                          ? 'border-slate-300 bg-white text-slate-800'
                          : 'border-[#d4b98c] bg-[#f3e5c8] text-[#2a2115]'
                      }`}
                    >
                      <div className="self-start text-[13px]">
                        {state.recipientName.trim() ? `${state.recipientName.trim()} 様` : ''}
                      </div>
                      <div
                        className={`self-center text-xl font-bold tracking-widest ${
                          isCondolence ? 'text-slate-800' : 'text-[#991b1b]'
                        }`}
                      >
                        {state.heading.trim() || '御祝'}
                      </div>
                      <div className="self-end text-[15px] font-bold leading-normal">
                        {state.sender.trim() || '贈り主名を入力'}
                      </div>
                    </div>
                  ) : (
                    <div className="font-serif-jp flex min-h-[185px] w-full flex-col justify-between gap-3.5 rounded-md border border-[#c8c1b4] bg-white px-4 py-5 text-center shadow-sm">
                      <div className="text-base font-bold tracking-wider text-[#264635]">
                        {state.heading.trim() || '御祝'}
                      </div>
                      <div className="whitespace-pre-line text-[13px] leading-relaxed text-[#1b1d1b]">
                        {(state.recipientName.trim() ? `${state.recipientName.trim()} 様\n` : '') +
                          (state.cardMessage.trim() || purpose.defaultCardText)}
                      </div>
                      <div className="text-right text-[13px] font-bold text-[#52514b]">
                        {state.sender.trim() || '贈り主名を入力'}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="no-print mt-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyMemo}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#264635] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1b3326]"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? 'コピーしました' : '店頭・電話注文用メモをコピー'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[#c8c1b4] bg-white px-4 py-2 text-sm font-semibold text-[#1b1d1b] transition-colors hover:bg-[#f2f0ea]"
                >
                  <Printer className="h-4 w-4" />
                  <span>この内容で印刷</span>
                </button>
              </div>
            </section>
          </div>
        </div>
      </main>

      <footer className="no-print mx-auto flex max-w-[1200px] flex-wrap justify-between gap-3 border-t border-[#e4e0d5] px-5 pb-8 pt-4 text-xs text-[#76746c]">
        <span>花贈り構成・立て札メーカー — ブラウザ完結（ログイン不要・外部送信なし）</span>
        <span>※ 花材は季節や仕入れ状況により同系色・同格の花へ変更になる場合があります。</span>
      </footer>
    </div>
  );
}
