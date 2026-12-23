import { useMemo } from 'react';

interface StarSpec {
  id: number;
  left: string;
  top: string;
  size: number;
  duration: string;
  delay: string;
  color: string;
}

export function StarfieldBackground() {
  const stars = useMemo<StarSpec[]>(() => {
    const items: StarSpec[] = [];
    for (let i = 0; i < 64; i++) {
      // Deterministic pseudo-random distribution so stars never jump on re-render
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 39.425) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      items.push({
        id: i,
        left: `${(r1 * 100).toFixed(2)}%`,
        top: `${(r2 * 100).toFixed(2)}%`,
        size: r3 > 0.85 ? 2.6 : r3 > 0.55 ? 1.8 : 1.2,
        duration: `${(3.2 + r3 * 4.5).toFixed(2)}s`,
        delay: `${(r1 * 5).toFixed(2)}s`,
        color: r3 > 0.72 ? '#F7E1A0' : r3 > 0.4 ? '#FFFFFF' : '#C9C4F5',
      });
    }
    return items;
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      {stars.map((star) => (
        <span
          key={star.id}
          className="absolute rounded-full animate-twinkle"
          style={{
            left: star.left,
            top: star.top,
            width: `${star.size}px`,
            height: `${star.size}px`,
            backgroundColor: star.color,
            boxShadow: star.size > 2 ? `0 0 8px ${star.color}` : 'none',
            ['--twinkle-duration' as string]: star.duration,
            ['--twinkle-delay' as string]: star.delay,
          }}
        />
      ))}
      <div
        className="absolute top-[10%] right-[12%] h-[1.5px] w-[120px] rounded-full bg-gradient-to-l from-[#F7E1A0] via-[#F7E1A0]/50 to-transparent animate-shooting-star"
        style={{
          ['--shoot-duration' as string]: '11s',
          ['--shoot-delay' as string]: '1.5s',
        }}
      />
      <div
        className="absolute top-[28%] right-[35%] h-[1.5px] w-[96px] rounded-full bg-gradient-to-l from-[#FFF8E6] via-[#E8C164]/45 to-transparent animate-shooting-star"
        style={{
          ['--shoot-duration' as string]: '14s',
          ['--shoot-delay' as string]: '6s',
        }}
      />
    </div>
  );
}
