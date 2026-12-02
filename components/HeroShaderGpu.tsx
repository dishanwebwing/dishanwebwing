'use client';

import { useState } from 'react';
import { ChromaFlow, FilmGrain, FlutedGlass, Shader, Swirl } from 'shaders/react';
import { cn } from '@/lib/cn';

/** WebGPU shader stack. Loaded lazily after first paint. */
export default function HeroShaderGpu({ onUnavailable }: { onUnavailable: () => void }) {
  const [ready, setReady] = useState(false);
  return (
    <div className={cn('absolute inset-0 transition-opacity duration-1000 ease-brand', ready ? 'opacity-100' : 'opacity-0')}>
      <Shader
        className="h-full w-full"
        disableTelemetry
        onReady={() => setReady(true)}
        onUnavailable={() => onUnavailable()}
      >
        {/* Light-grey swirl with enough contrast to read as motion; the orange trail multiplies over it. */}
        <Swirl colorA="#ffffff" colorB="#d4d6da" detail={1.7} speed={0.8} />
        <ChromaFlow
          baseColor="#ffffff"
          upColor="#F26522"
          downColor="#F26522"
          leftColor="#F26522"
          rightColor="#F26522"
          blendMode="multiply"
          momentum={16}
          radius={3.5}
        />
        <FlutedGlass
          aberration={0.61}
          angle={31}
          frequency={8}
          highlight={0.12}
          refraction={4}
          shape="rounded"
          softness={1}
          speed={0.15}
        />
        <FilmGrain strength={0.05} />
      </Shader>
    </div>
  );
}
