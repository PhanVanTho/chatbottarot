import React, { useRef, useEffect, useState } from 'react';
import { X, Download, Share2, Sparkles, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { API_ROOT } from '../../api';

export interface StoryCardItem {
  name: string;
  name_vn?: string;
  img?: string;
  position?: string;
}

export interface StoryCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  // Mode 3-card spread (or multi-card)
  cards?: StoryCardItem[];
  // Legacy / Single-card Mode props
  cardName?: string;
  cardImage?: string;
  energyTitle?: string;
  quote?: string;
  keywords?: string[];
  seekerName?: string;
  readingDate?: string;
  date?: string;
  // Adaptive rich spread properties
  title?: string;
  takeaway?: string;
  field?: string;
  elementalSummary?: string;
  language?: string;
}

export const StoryCardModal: React.FC<StoryCardModalProps> = ({
  isOpen,
  onClose,
  cards,
  cardName,
  cardImage,
  energyTitle,
  quote,
  keywords = ['Trực Giác', 'Bình An', 'Chuyển Biến'],
  seekerName = 'Lữ Khách Hữu Duyên',
  readingDate,
  date,
  title,
  takeaway,
  field,
  elementalSummary,
  language = 'vi'
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isRendering, setIsRendering] = useState<boolean>(true);
  const [renderedImageUrl, setRenderedImageUrl] = useState<string>('');

  const isEn = language === 'en';
  const effectiveDate = readingDate || date || new Date().toLocaleDateString(isEn ? 'en-US' : 'vi-VN');

  // Determine display cards and mode
  const isThreeCardMode = Boolean(cards && cards.length >= 2);
  const displayCards: StoryCardItem[] = isThreeCardMode
    ? cards!.slice(0, 3)
    : cards && cards.length === 1
    ? cards
    : [
        {
          name: cardName || (isEn ? 'Destiny Card' : 'Quẻ Định Mệnh'),
          name_vn: energyTitle || cardName || '',
          img: cardImage || '/tarot/mat_sau.png',
          position: isEn ? 'DAILY ORACLE' : 'QUẺ NGÀY MỚI'
        }
      ];

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    setIsRendering(true);

    const cleanVietnameseText = (str?: string): string => {
      if (!str) return '';
      return str
        .replace(/\u00b4/g, '\u0301')
        .replace(/\u02ca/g, '\u0301')
        .replace(/\u0060/g, '\u0300')
        .replace(/\u02cb/g, '\u0300')
        .replace(/\u02dc/g, '\u0303')
        .normalize('NFC');
    };

    const renderCanvas = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const width = 1080;
      const height = 1920;
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 1. Background: Deep cosmic void with violet & gold nebula
      const bgGrad = ctx.createRadialGradient(
        width / 2, height * 0.42, 100,
        width / 2, height / 2, 1100
      );
      bgGrad.addColorStop(0, '#1c1033'); // Mystic purple core
      bgGrad.addColorStop(0.4, '#0d0818');
      bgGrad.addColorStop(0.8, '#06040b');
      bgGrad.addColorStop(1, '#020105');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Cosmic Stardust / Constellations
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 180; i++) {
        const sx = (Math.sin(i * 99) * 0.5 + 0.5) * width;
        const sy = (Math.cos(i * 33) * 0.5 + 0.5) * height;
        const r = (i % 3 === 0 ? 2.2 : (i % 2 === 0 ? 1.4 : 0.8));
        const alpha = 0.2 + (i % 5) * 0.16;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1.0;

      // 3. Golden Sacred Geometry Rings in background
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.15)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(width / 2, 780, 480, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(width / 2, 780, 520, 0, Math.PI * 2);
      ctx.stroke();

      // 4. Elegant Double Gold Outer Border
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
      ctx.lineWidth = 3;
      ctx.strokeRect(50, 50, width - 100, height - 100);

      ctx.strokeStyle = 'rgba(212, 175, 55, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(65, 65, width - 130, height - 130);

      // Corner Ornaments
      const drawCorner = (x: number, y: number, rot: number) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.strokeStyle = '#e6c875';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 40);
        ctx.lineTo(0, 0);
        ctx.lineTo(40, 0);
        ctx.stroke();
        ctx.fillStyle = '#e6c875';
        ctx.fillRect(-4, -4, 8, 8);
        ctx.restore();
      };
      drawCorner(65, 65, 0);
      drawCorner(width - 65, 65, Math.PI / 2);
      drawCorner(width - 65, height - 65, Math.PI);
      drawCorner(65, height - 65, -Math.PI / 2);

      // 5. Header Branding: TAROT TALK
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e6c875';
      ctx.font = 'bold 36px "Inter", sans-serif';
      ctx.letterSpacing = '6px';
      ctx.fillText('✦  TAROT TALK  ✦', width / 2, 135);

      const subHeader = isThreeCardMode
        ? (title ? cleanVietnameseText(title) : (isEn ? 'DESTINY GUIDANCE • 3-CARD SPREAD' : 'BẢN ĐỒ CHỈ DẪN ĐỊNH MỆNH'))
        : (isEn ? 'DAILY COSMIC ENERGY & WISDOM' : 'THÔNG ĐIỆP NĂNG LƯỢNG VŨ TRỤ');

      ctx.fillStyle = '#c4b5fd';
      ctx.font = 'bold 22px "Inter", -apple-system, sans-serif';
      ctx.letterSpacing = '3px';
      ctx.fillText(subHeader, width / 2, 180);

      if (field) {
        ctx.fillStyle = '#d4af37';
        ctx.font = 'bold 17px "Inter", sans-serif';
        ctx.letterSpacing = '2px';
        ctx.fillText(`${isEn ? 'DOMAIN: ' : 'LĨNH VỰC: '}${cleanVietnameseText(field).toUpperCase()}`, width / 2, 214);
      }

      // Subtle divider line
      const divGrad = ctx.createLinearGradient(width / 2 - 220, 0, width / 2 + 220, 0);
      divGrad.addColorStop(0, 'rgba(212, 175, 55, 0)');
      divGrad.addColorStop(0.5, 'rgba(212, 175, 55, 0.6)');
      divGrad.addColorStop(1, 'rgba(212, 175, 55, 0)');
      ctx.strokeStyle = divGrad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(width / 2 - 240, 238);
      ctx.lineTo(width / 2 + 240, 238);
      ctx.stroke();

      // Pre-load images concurrently
      const loadedImages: (HTMLImageElement | null)[] = await Promise.all(
        displayCards.map((c) => {
          return new Promise<HTMLImageElement | null>((resolve) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => resolve(img);
            img.onerror = () => {
              // Fallback to back of card
              const fb = new Image();
              fb.crossOrigin = 'anonymous';
              fb.onload = () => resolve(fb);
              fb.onerror = () => resolve(null);
              fb.src = '/tarot/mat_sau.png';
            };
            let rawUrl = c.img || '/tarot/mat_sau.png';
            if (!rawUrl.startsWith('http://') && !rawUrl.startsWith('https://')) {
              rawUrl = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`;
            }
            img.src = rawUrl;
          });
        })
      );

      // Helper to draw a rounded card image with drop-shadow and gold rim
      const drawSingleCard = (
        imageElement: HTMLImageElement | null,
        cx: number,
        cy: number,
        cw: number,
        ch: number,
        r: number = 18
      ) => {
        // Glow behind card
        const glowGrad = ctx.createRadialGradient(
          cx + cw / 2, cy + ch / 2, 40,
          cx + cw / 2, cy + ch / 2, cw * 0.9
        );
        glowGrad.addColorStop(0, 'rgba(168, 85, 247, 0.4)');
        glowGrad.addColorStop(0.6, 'rgba(212, 175, 55, 0.22)');
        glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glowGrad;
        ctx.fillRect(cx - 50, cy - 30, cw + 100, ch + 60);

        // Card Drop Shadow
        ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
        ctx.shadowBlur = 35;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 15;

        // Clip and draw image
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx + r, cy);
        ctx.lineTo(cx + cw - r, cy);
        ctx.quadraticCurveTo(cx + cw, cy, cx + cw, cy + r);
        ctx.lineTo(cx + cw, cy + ch - r);
        ctx.quadraticCurveTo(cx + cw, cy + ch, cx + cw - r, cy + ch);
        ctx.lineTo(cx + r, cy + ch);
        ctx.quadraticCurveTo(cx, cy + ch, cx, cy + ch - r);
        ctx.lineTo(cx, cy + r);
        ctx.quadraticCurveTo(cx, cy, cx + r, cy);
        ctx.closePath();
        ctx.clip();

        if (imageElement) {
          ctx.drawImage(imageElement, cx, cy, cw, ch);
        } else {
          ctx.fillStyle = '#2b1b45';
          ctx.fillRect(cx, cy, cw, ch);
        }
        ctx.restore();

        // Reset shadow
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        // Card Gold Rim
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(cx + r, cy);
        ctx.lineTo(cx + cw - r, cy);
        ctx.quadraticCurveTo(cx + cw, cy, cx + cw, cy + r);
        ctx.lineTo(cx + cw, cy + ch - r);
        ctx.quadraticCurveTo(cx + cw, cy + ch, cx + cw - r, cy + ch);
        ctx.lineTo(cx + r, cy + ch);
        ctx.quadraticCurveTo(cx, cy + ch, cx, cy + ch - r);
        ctx.lineTo(cx, cy + r);
        ctx.quadraticCurveTo(cx, cy, cx + r, cy);
        ctx.closePath();
        ctx.stroke();
      };

      // ========================================================
      // BRANCH A: 3-CARD SPREAD MODE (Adaptive Horizontal Layout)
      // ========================================================
      if (isThreeCardMode) {
        const cWidth = 296;
        const cHeight = 510;
        const cGap = 36;
        const startX = 60;
        const cardY = 320;

        displayCards.forEach((c, idx) => {
          const curX = startX + idx * (cWidth + cGap);
          const centerX = curX + cWidth / 2;

          // 1. Position Badge above card
          const posLabel = cleanVietnameseText(c.position || (isEn ? `CARD ${idx + 1}` : `LÁ ${idx + 1}`));
          const pillW = 200;
          const pillH = 34;
          const pillX = centerX - pillW / 2;
          const pillY = cardY - 42;

          ctx.fillStyle = 'rgba(40, 22, 70, 0.75)';
          ctx.beginPath();
          ctx.roundRect(pillX, pillY, pillW, pillH, 17);
          ctx.fill();
          ctx.strokeStyle = 'rgba(212, 175, 55, 0.6)';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.fillStyle = '#fef08a';
          ctx.font = 'bold 15px "Inter", sans-serif';
          ctx.fillText(`✦ ${posLabel.toUpperCase()} ✦`, centerX, pillY + 22);

          // 2. Draw Card Image
          drawSingleCard(loadedImages[idx], curX, cardY, cWidth, cHeight, 16);

          // 3. Card Name Below
          ctx.textAlign = 'center';
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 19px "Inter", sans-serif';
          ctx.fillText(cleanVietnameseText(c.name).toUpperCase(), centerX, cardY + cHeight + 35);

          if (c.name_vn && c.name_vn !== c.name) {
            ctx.fillStyle = '#e6c875';
            ctx.font = 'bold 16px "Inter", sans-serif';
            ctx.fillText(cleanVietnameseText(c.name_vn), centerX, cardY + cHeight + 62);
          }
        });

        // 4. Elemental Summary Bar (if available)
        let guidanceBoxY = 960;
        if (elementalSummary) {
          const elPillW = 760;
          const elPillH = 42;
          const elPillX = (width - elPillW) / 2;
          const elPillY = 930;

          ctx.fillStyle = 'rgba(32, 18, 56, 0.85)';
          ctx.beginPath();
          ctx.roundRect(elPillX, elPillY, elPillW, elPillH, 21);
          ctx.fill();
          ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.fillStyle = '#fde047';
          ctx.font = 'bold 19px "Inter", sans-serif';
          ctx.fillText(`✦ 4 NGUYÊN TỐ: ${cleanVietnameseText(elementalSummary)} ✦`, width / 2, elPillY + 27);
          guidanceBoxY = 995;
        }

        // 5. Cosmic Guidance & Synthesis Box
        const boxX = 60;
        const boxW = width - 120;
        const boxH = 1715 - guidanceBoxY;

        ctx.fillStyle = 'rgba(18, 11, 32, 0.85)';
        ctx.beginPath();
        ctx.roundRect(boxX, guidanceBoxY, boxW, boxH, 24);
        ctx.fill();

        ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Header inside box
        ctx.textAlign = 'center';
        ctx.fillStyle = '#e6c875';
        ctx.font = 'bold 26px "Inter", sans-serif';
        ctx.letterSpacing = '2px';
        ctx.fillText(
          isEn ? '✦  COSMIC DESTINY SYNTHESIS  ✦' : '✦  LỜI DẪN ĐỊNH MỆNH TỔNG QUAN  ✦',
          width / 2,
          guidanceBoxY + 50
        );

        // Divider
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(width / 2 - 200, guidanceBoxY + 70);
        ctx.lineTo(width / 2 + 200, guidanceBoxY + 70);
        ctx.stroke();

        // Multi-line guidance text
        const rawTakeaway = takeaway || quote || (
          isEn
            ? 'The universe invites you to trust your inner compass. Align your actions with truth and grace as your path unfolds with abundant clarity.'
            : 'Vũ trụ kêu gọi bạn lắng nghe tiếng nói sâu thẳm từ trực giác. Hãy vững tâm chuyển hóa quá khứ, trân quý hiện tại để khai mở tương lai rạng ngời.'
        );
        const cleanTakeaway = cleanVietnameseText(rawTakeaway);

        ctx.fillStyle = '#f3f0fb';
        ctx.font = '500 24px "Inter", sans-serif';
        const maxTextWidth = boxW - 80;
        const words = cleanTakeaway.split(' ');
        let line = '';
        let textY = guidanceBoxY + 115;
        const lineHeight = 42;
        const maxTextY = guidanceBoxY + boxH - 65;

        for (let n = 0; n < words.length; n++) {
          const testLine = line + words[n] + ' ';
          const metrics = ctx.measureText(testLine);
          if (metrics.width > maxTextWidth && n > 0) {
            ctx.fillText(line.trim(), width / 2, textY);
            line = words[n] + ' ';
            textY += lineHeight;
            if (textY > maxTextY) {
              line = line + '...';
              break;
            }
          } else {
            line = testLine;
          }
        }
        ctx.fillText(line.trim(), width / 2, textY);

        // Sacred Decree footer inside box
        ctx.fillStyle = '#c4b5fd';
        ctx.font = 'italic 19px "Inter", sans-serif';
        ctx.fillText(
          isEn
            ? '“The cosmic stars are aligned with your destiny”'
            : '“Vũ trụ đã an bài, hãy tin vào trực giác và nội lực của chính bạn”',
          width / 2,
          guidanceBoxY + boxH - 25
        );
      }
      // ========================================================
      // BRANCH B: SINGLE-CARD MODE (Daily Guidance / Focus Layout)
      // ========================================================
      else {
        const cardW = 520;
        const cardH = 880;
        const cardX = (width - cardW) / 2;
        const cardY = 270;

        // Draw Single Card
        drawSingleCard(loadedImages[0], cardX, cardY, cardW, cardH, 24);

        // Card Name Title
        const primaryName = cleanVietnameseText(displayCards[0]?.name || cardName || '');
        const secondaryTitle = cleanVietnameseText(energyTitle || displayCards[0]?.name_vn || '');

        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 50px "Inter", sans-serif';
        ctx.fillText(primaryName.toUpperCase(), width / 2, 1220);

        if (secondaryTitle && secondaryTitle !== primaryName) {
          ctx.fillStyle = '#e6c875';
          ctx.font = 'bold 28px "Inter", sans-serif';
          ctx.fillText(`“${secondaryTitle}”`, width / 2, 1270);
        }

        // Keywords pill badges
        if (keywords && keywords.length > 0) {
          const kwText = keywords.map((k) => `✦ ${cleanVietnameseText(k)}`).join('   ');
          ctx.fillStyle = '#c4b5fd';
          ctx.font = 'bold 22px "Inter", sans-serif';
          ctx.fillText(kwText + ' ✦', width / 2, 1320);
        }

        // Quote Box
        const quoteBoxY = 1370;
        const quoteBoxHeight = 310;
        const quoteBoxWidth = width - 200;
        const quoteBoxX = 100;

        ctx.fillStyle = 'rgba(26, 16, 48, 0.7)';
        ctx.beginPath();
        ctx.roundRect(quoteBoxX, quoteBoxY, quoteBoxWidth, quoteBoxHeight, 20);
        ctx.fill();

        ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#f3f0fb';
        ctx.font = '500 25px "Inter", sans-serif';
        const cleanQuoteText = cleanVietnameseText(
          quote || (isEn
            ? 'The universe sends you healing light and profound courage. Trust your inner voice.'
            : 'Vũ trụ gửi đến bạn ánh sáng chữa lành và lòng dũng cảm. Hãy tin vào tiếng nói nội tâm.')
        );

        const maxTextWidth = quoteBoxWidth - 80;
        const words = cleanQuoteText.split(' ');
        let line = '';
        let textY = quoteBoxY + 65;
        const lineHeight = 42;

        for (let n = 0; n < words.length; n++) {
          const testLine = line + words[n] + ' ';
          const metrics = ctx.measureText(testLine);
          if (metrics.width > maxTextWidth && n > 0) {
            ctx.fillText(line.trim(), width / 2, textY);
            line = words[n] + ' ';
            textY += lineHeight;
            if (textY > quoteBoxY + quoteBoxHeight - 40) {
              line = line + '...';
              break;
            }
          } else {
            line = testLine;
          }
        }
        ctx.fillText(line.trim(), width / 2, textY);
      }

      // ========================================================
      // COMMON FOOTER: Seeker Name + Date + App URL
      // ========================================================
      const cleanSeeker = cleanVietnameseText(seekerName || (isEn ? 'Destined Seeker' : 'Lữ Khách Hữu Duyên'));
      ctx.textAlign = 'center';
      ctx.fillStyle = '#a89bc4';
      ctx.font = '500 22px "Inter", sans-serif';
      ctx.fillText(`${isEn ? 'Seeker: ' : 'Người chiêm nghiệm: '}${cleanSeeker}  •  ${effectiveDate}`, width / 2, 1765);

      ctx.fillStyle = '#d4af37';
      ctx.font = 'bold 20px "Inter", sans-serif';
      ctx.letterSpacing = '3px';
      ctx.fillText('✦ TRẢI BÀI TẠI: TAROTTALK.ADHIGHTECH.COM ✦', width / 2, 1812);

      if (isMounted) {
        setRenderedImageUrl(canvas.toDataURL('image/png'));
        setIsRendering(false);
      }
    };

    renderCanvas();

    return () => {
      isMounted = false;
    };
  }, [isOpen, cards, cardName, cardImage, energyTitle, quote, keywords, seekerName, effectiveDate, title, takeaway, field, elementalSummary, isThreeCardMode, isEn]);

  if (!isOpen) return null;

  const handleDownload = () => {
    if (!renderedImageUrl) return;
    const a = document.createElement('a');
    a.href = renderedImageUrl;
    const slug = isThreeCardMode
      ? 'Destiny-3Cards'
      : (cardName || 'TarotCard').toLowerCase().replace(/[^a-z0-9]/g, '-');
    a.download = `TarotTalk-Story-${slug}-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success(isEn ? '9:16 Story downloaded successfully!' : 'Đã tải ảnh Story 9:16 về máy thành công!');
  };

  const handleShare = async () => {
    if (!renderedImageUrl) return;

    if (navigator.share && canvasRef.current) {
      try {
        canvasRef.current.toBlob(async (blob) => {
          if (!blob) return;
          const shareFilename = isThreeCardMode ? 'TarotTalk-3Cards.png' : `TarotTalk-${cardName || 'Card'}.png`;
          const file = new File([blob], shareFilename, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: isThreeCardMode ? 'Bản Đồ Định Mệnh 3 Lá - Tarot Talk' : `Quẻ Tarot: ${cardName}`,
              text: title || energyTitle || (isEn ? 'My Tarot Reading Story' : 'Thông điệp trải bài từ Tarot Talk'),
              files: [file]
            });
            toast.success(isEn ? 'Shared successfully!' : 'Đã mở chia sẻ Story!');
          } else {
            handleDownload();
          }
        }, 'image/png');
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          handleDownload();
        }
      }
    } else {
      handleDownload();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-in fade-in duration-300">
      {/* Hidden high-res canvas used for rendering */}
      <canvas ref={canvasRef} className="hidden" />

      <div className="relative w-full max-w-sm sm:max-w-md bg-stone-950/90 border border-purple-800/40 rounded-3xl p-5 shadow-2xl flex flex-col items-center">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-stone-900 border border-stone-800 text-stone-400 hover:text-white flex items-center justify-center transition-all cursor-pointer z-10 hover:scale-105"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-900/40 border border-purple-700/50 text-purple-300 text-xs font-bold uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            {isThreeCardMode
              ? (isEn ? 'Destiny 3-Card Story 9:16' : 'Thẻ Story 3 Lá Định Mệnh 9:16')
              : (isEn ? 'Cosmic Story Card 9:16' : 'Thẻ Story Nghệ Thuật 9:16')}
          </div>
          <p className="text-xs text-stone-400">
            {isThreeCardMode
              ? (isEn ? 'Past • Present • Future ready for Instagram, Facebook, TikTok' : 'Quá Khứ • Hiện Tại • Tương Lai sẵn sàng chia sẻ MXH')
              : (isEn ? 'Ready for Instagram, Facebook, TikTok' : 'Sẵn sàng chia sẻ lên Instagram, Facebook, TikTok')}
          </p>
        </div>

        {/* Story Card Image Preview */}
        <div className="relative w-full aspect-[9/16] max-h-[520px] rounded-2xl overflow-hidden border border-amber-500/30 shadow-2xl bg-black/60 flex items-center justify-center">
          {isRendering ? (
            <div className="flex flex-col items-center gap-3 text-stone-400">
              <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
              <p className="text-xs">
                {isThreeCardMode
                  ? (isEn ? 'Crafting 3-card destiny story...' : 'Đang kiến tạo thẻ Story 3 lá định mệnh...')
                  : (isEn ? 'Crafting cosmic oracle story...' : 'Đang kiến tạo thẻ Story vũ trụ...')}
              </p>
            </div>
          ) : (
            <img
              src={renderedImageUrl}
              alt="Story Card Preview"
              className="w-full h-full object-contain"
            />
          )}
        </div>

        {/* Action Buttons */}
        <div className="w-full mt-4 flex items-center gap-2.5">
          <button
            onClick={handleDownload}
            disabled={isRendering}
            className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-black font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-900/20 active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {isEn ? 'Download (PNG)' : 'Tải Ảnh (PNG)'}
          </button>

          <button
            onClick={handleShare}
            disabled={isRendering}
            className="flex-1 py-3 px-4 rounded-xl bg-purple-800 hover:bg-purple-700 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-900/30 active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <Share2 className="w-4 h-4 text-purple-300" />
            {isEn ? 'Share Now' : 'Chia Sẻ Ngay'}
          </button>
        </div>
      </div>
    </div>
  );
};
