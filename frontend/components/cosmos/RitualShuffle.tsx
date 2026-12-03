import React, { useEffect, useState } from 'react';
import { RitualPhase } from '../../utils/cosmos/ritualMachine';

interface RitualShuffleProps {
  phase: RitualPhase;
  backImageUrl: string;
  holdMode: boolean;
  shuffleBeat: number;
}

const STACK_COUNT = 14;

export const RitualShuffle: React.FC<RitualShuffleProps> = ({
  phase,
  backImageUrl,
  shuffleBeat,
}) => {
  const isVisible = phase === 'gather' || phase === 'cutInterleave' || phase === 'redeal';
  const [stepClass, setStepClass] = useState<'' | 'is-cut' | 'is-interleave'>('');

  useEffect(() => {
    if (phase === 'cutInterleave') {
      setStepClass(shuffleBeat % 2 === 1 ? 'is-cut' : 'is-interleave');
    } else {
      setStepClass('');
    }
  }, [phase, shuffleBeat]);

  if (!isVisible) return null;

  return (
    <div
      aria-hidden="false"
      className="pointer-events-none flex items-center justify-center transition-all duration-300 opacity-100 scale-100"
    >
      <div className={`cosmos-shuffle-stack ${stepClass}`}>
        {Array.from({ length: STACK_COUNT }).map((_, k) => {
          const halfClass = k < STACK_COUNT / 2 ? 'half-a' : 'half-b';
          const offsetDeg = ((k % 5) - 2) * 1.4;
          const offsetY = (k - STACK_COUNT / 2) * -0.8;
          return (
            <div
              key={k}
              className={`cosmos-shuffle-card ${halfClass}`}
              style={{
                zIndex: k + 1,
                transform: `translate3d(0px, ${offsetY.toFixed(1)}px, ${(k * 1.5).toFixed(
                  1
                )}px) rotateZ(${offsetDeg.toFixed(1)}deg)`,
              }}
            >
              <img
                src={backImageUrl}
                alt=""
                draggable={false}
                className="w-full h-full object-cover block"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RitualShuffle;

