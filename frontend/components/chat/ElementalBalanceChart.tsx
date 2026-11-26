import React from 'react';
import { Flame, Droplets, Wind, Mountain, Sparkles } from 'lucide-react';

interface ElementalBalanceChartProps {
  cards: string[];
  language?: string;
}

interface ElementScore {
  name: string;
  enName: string;
  percent: number;
  icon: React.ReactNode;
  color: string;
  barClass: string;
  textColor: string;
  meaning: string;
}

// Elemental mapping heuristic for 78 cards
const getElementForCard = (cardName: string): 'fire' | 'water' | 'air' | 'earth' => {
  const lower = cardName.toLowerCase();

  // Minor Arcana suits
  if (lower.includes('wand') || lower.includes('gậy')) return 'fire';
  if (lower.includes('cup') || lower.includes('ly') || lower.includes('cốc')) return 'water';
  if (lower.includes('sword') || lower.includes('kiếm')) return 'air';
  if (lower.includes('pentacle') || lower.includes('tiền') || lower.includes('xu')) return 'earth';

  // Major Arcana mappings
  if (/emperor|strength|temperance|sun|tower|chariot/i.test(lower)) return 'fire';
  if (/priestess|death|moon|hanged|judgement/i.test(lower)) return 'water';
  if (/magician|fool|lovers|justice|star|wheel/i.test(lower)) return 'air';
  if (/empress|hierophant|hermit|devil|world/i.test(lower)) return 'earth';

  // Hash fallback
  const charCode = lower.charCodeAt(0) + lower.charCodeAt(lower.length - 1);
  const elements: Array<'fire' | 'water' | 'air' | 'earth'> = ['fire', 'water', 'air', 'earth'];
  return elements[charCode % 4];
};

export const ElementalBalanceChart: React.FC<ElementalBalanceChartProps> = ({
  cards,
  language = 'vi'
}) => {
  const isEn = language === 'en';

  if (!cards || cards.length === 0) return null;

  // Calculate scores
  const counts = { fire: 0, water: 0, air: 0, earth: 0 };
  cards.forEach((card) => {
    const el = getElementForCard(card);
    counts[el] += 1;
  });

  const total = cards.length;
  const pFire = Math.round((counts.fire / total) * 100);
  const pWater = Math.round((counts.water / total) * 100);
  const pAir = Math.round((counts.air / total) * 100);
  const pEarth = Math.round((counts.earth / total) * 100);

  const elements: ElementScore[] = [
    {
      name: 'Lửa (Fire)',
      enName: 'Fire',
      percent: pFire,
      icon: <Flame className="w-4 h-4 text-orange-400" />,
      color: 'from-orange-500 to-red-500',
      barClass: 'bg-gradient-to-r from-amber-500 via-orange-500 to-red-500',
      textColor: 'text-orange-400',
      meaning: isEn ? 'Passion, Ambition & Action' : 'Đam mê, Khát vọng & Hành động'
    },
    {
      name: 'Nước (Water)',
      enName: 'Water',
      percent: pWater,
      icon: <Droplets className="w-4 h-4 text-cyan-400" />,
      color: 'from-cyan-500 to-blue-500',
      barClass: 'bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-500',
      textColor: 'text-cyan-400',
      meaning: isEn ? 'Intuition, Emotion & Healing' : 'Trực giác, Cảm xúc & Chữa lành'
    },
    {
      name: 'Khí (Air)',
      enName: 'Air',
      percent: pAir,
      icon: <Wind className="w-4 h-4 text-indigo-400" />,
      color: 'from-indigo-500 to-purple-500',
      barClass: 'bg-gradient-to-r from-sky-400 via-indigo-500 to-purple-500',
      textColor: 'text-indigo-400',
      meaning: isEn ? 'Intellect, Clarity & Strategy' : 'Trí tuệ, Sáng suốt & Chiến lược'
    },
    {
      name: 'Đất (Earth)',
      enName: 'Earth',
      percent: pEarth,
      icon: <Mountain className="w-4 h-4 text-emerald-400" />,
      color: 'from-emerald-500 to-green-600',
      barClass: 'bg-gradient-to-r from-lime-500 via-emerald-500 to-green-600',
      textColor: 'text-emerald-400',
      meaning: isEn ? 'Reality, Wealth & Grounding' : 'Thực tế, Tài chính & Vững chãi'
    }
  ];

  // Dominant element determination
  const maxScore = Math.max(pFire, pWater, pAir, pEarth);
  const dominant = elements.find((e) => e.percent === maxScore) || elements[0];

  const getHarmonyInsight = () => {
    if (dominant.enName === 'Fire') {
      return isEn
        ? 'Dynamic Fire dominance indicates an active transformative cycle. Harness this drive while pacing yourself to prevent burnout.'
        : 'Nguyên tố Lửa chiếm ưu thế phản ánh giai đoạn bứt phá mãnh liệt. Hãy tận dụng dũng khí hành động nhưng cần kiên nhẫn tránh nóng vội.';
    }
    if (dominant.enName === 'Water') {
      return isEn
        ? 'Deep Water dominance invites you to listen to intuitive wisdom and emotional authenticity before making outer choices.'
        : 'Nguyên tố Nước ngự trị khuyên bạn lắng nghe tiếng nói trực giác và dung dưỡng cảm xúc chân thật trước khi đưa ra quyết sách.';
    }
    if (dominant.enName === 'Air') {
      return isEn
        ? 'Sharp Air dominance highlights mental clarity, objective analysis, and the power of truth in clearing confusion.'
        : 'Nguyên tố Khí chiếm lĩnh soi sáng tâm trí bằng sự minh triết, logic và giao tiếp cởi mở để tháo gỡ mọi hoài nghi.';
    }
    return isEn
      ? 'Grounded Earth dominance favors patience, physical wellness, tangible asset building, and disciplined perseverance.'
      : 'Nguyên tố Đất vững chãi nhấn mạnh tính kỷ luật, sự kiên nhẫn và việc đặt nền móng chắc chắn cho tài chính cũng như cuộc sống.';
  };

  return (
    <div className="my-6 p-5 rounded-2xl bg-gradient-to-b from-stone-900/80 to-stone-950/90 border border-purple-800/40 shadow-xl backdrop-blur-md">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-purple-800/30">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-purple-900/40 border border-purple-700/50 flex items-center justify-center text-purple-300">
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <h4 className="text-xs md:text-sm font-bold text-white uppercase tracking-wider">
            {isEn ? '4 Cosmic Elements Balance' : 'Cân Bằng 4 Nguyên Tố Vũ Trụ'}
          </h4>
        </div>
        <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-purple-950/80 border border-purple-800/50 text-amber-300">
          {cards.length} {isEn ? 'Cards' : 'Lá Bài'}
        </span>
      </div>

      {/* 4 Element Progress Bars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-4">
        {elements.map((el) => (
          <div key={el.name} className="p-2.5 rounded-xl bg-stone-900/50 border border-stone-800/80">
            <div className="flex items-center justify-between mb-1.5 text-xs">
              <div className="flex items-center gap-1.5 font-bold">
                {el.icon}
                <span className={el.textColor}>{isEn ? el.enName : el.name}</span>
              </div>
              <span className="font-mono font-bold text-stone-300">{el.percent}%</span>
            </div>

            {/* Progress Bar Container */}
            <div className="w-full h-2 rounded-full bg-stone-950 overflow-hidden border border-stone-800">
              <div
                className={`h-full rounded-full transition-all duration-700 ${el.barClass}`}
                style={{ width: `${Math.max(el.percent, 4)}%` }}
              />
            </div>
            <p className="text-[10px] text-stone-400 mt-1 italic">{el.meaning}</p>
          </div>
        ))}
      </div>

      {/* Harmony Commentary */}
      <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-800/30 text-xs text-stone-300 leading-relaxed flex items-start gap-2.5">
        <span className="text-amber-400 shrink-0 text-base">✦</span>
        <div>
          <strong className="text-amber-300 block mb-0.5">
            {isEn ? `Dominant Energy: ${dominant.enName}` : `Năng Lượng Chủ Đạo: ${dominant.name}`}
          </strong>
          {getHarmonyInsight()}
        </div>
      </div>
    </div>
  );
};

