import { useEffect, useRef, useState } from 'react';
import { Cpu, Database, ShieldCheck, Zap } from 'lucide-react';

const SATELLITE_CARDS = [
  {
    id: 'gemini',
    title: 'Gemini Flash',
    subtitle: 'Google AI Edge',
    Icon: Cpu,
    positionClass: 'top-2 left-1 sm:top-5 sm:left-4 hero-float-1',
    iconWrapClass:
      'bg-[#42D6A4]/12 border-[#42D6A4]/35 text-[#42D6A4] group-hover:shadow-[0_0_16px_rgba(66,214,164,0.45)]',
    hoverClass: 'hover:border-[#42D6A4]/60 hover:shadow-[0_14px_38px_rgba(66,214,164,0.18)]'
  },
  {
    id: 'openai',
    title: 'GPT-4o / Mini',
    subtitle: 'OpenAI Upstream',
    Icon: Zap,
    positionClass: 'top-2 right-1 sm:top-6 sm:right-4 hero-float-2',
    iconWrapClass:
      'bg-[#FF7849]/12 border-[#FF7849]/35 text-[#FF7849] group-hover:shadow-[0_0_16px_rgba(255,120,73,0.45)]',
    hoverClass: 'hover:border-[#FF7849]/60 hover:shadow-[0_14px_38px_rgba(255,120,73,0.18)]'
  },
  {
    id: 'cache',
    title: 'Semantic Cache',
    subtitle: 'SHA-256 Dedupe',
    Icon: Database,
    positionClass: 'bottom-2 left-1 sm:bottom-6 sm:left-5 hero-float-3',
    iconWrapClass:
      'bg-sky-400/12 border-sky-400/35 text-sky-400 group-hover:shadow-[0_0_16px_rgba(56,189,248,0.45)]',
    hoverClass: 'hover:border-sky-400/60 hover:shadow-[0_14px_38px_rgba(56,189,248,0.18)]'
  },
  {
    id: 'budget',
    title: 'Budget Guard',
    subtitle: 'MongoDB Ledger',
    Icon: ShieldCheck,
    positionClass: 'bottom-2 right-1 sm:bottom-5 sm:right-5 hero-float-4',
    iconWrapClass:
      'bg-violet-400/12 border-violet-400/35 text-violet-300 group-hover:shadow-[0_0_16px_rgba(167,139,250,0.45)]',
    hoverClass: 'hover:border-violet-400/60 hover:shadow-[0_14px_38px_rgba(167,139,250,0.18)]'
  }
];

export function HeroGatewayPrism() {
  const stageRef = useRef(null);
  const [tilt, setTilt] = useState(null);
  const [bursts, setBursts] = useState([]);
  const [pulseActive, setPulseActive] = useState(false);

  useEffect(() => {
    if (!pulseActive) return undefined;
    const timer = setTimeout(() => setPulseActive(false), 620);
    return () => clearTimeout(timer);
  }, [pulseActive]);

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  const handleMouseMove = (e) => {
    if (prefersReducedMotion() || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
    const relY = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
    setTilt({
      x: Number((-relY * 14).toFixed(2)),
      y: Number((relX * 16).toFixed(2))
    });
  };

  const handleMouseLeave = () => {
    setTilt(null);
  };

  const handleCorePulse = () => {
    if (prefersReducedMotion()) return;
    const id = `${Date.now()}-${Math.random()}`;
    setBursts((prev) => [...prev.slice(-2), id]);
    setPulseActive(true);
    setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item !== id));
    }, 700);
  };

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="hero-stage-viewport select-none"
    >
      {/* Multi-accent Ambient Radial Lighting */}
      <div className="hero-ambient-aura" aria-hidden="true" />

      {/* Concentric Orbital Geometry with Traveling Particles */}
      <div className="hero-orbital-ring hero-orbital-ring-outer" aria-hidden="true" />
      <div className="hero-orbital-ring hero-orbital-ring-2" aria-hidden="true" />
      <div className="hero-orbital-ring hero-orbital-ring-1" aria-hidden="true" />
      <div className="hero-orbital-ring hero-orbital-ring-inner" aria-hidden="true" />

      {/* Curved SVG Data-Flow Conduits & Animated Light Packets */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-10"
        viewBox="0 0 540 480"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="heroFlowEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#42D6A4" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="heroFlowCoral" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FF7849" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="heroFlowCyan" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#42D6A4" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="heroFlowViolet" x1="100%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* Top-Left (Gemini) */}
        <path
          d="M 96,74 C 176,84 204,192 270,240"
          stroke="rgba(66,214,164,0.2)"
          strokeWidth="1.25"
          strokeDasharray="3 4"
        />
        <path
          d="M 96,74 C 176,84 204,192 270,240"
          stroke="url(#heroFlowEmerald)"
          strokeWidth="2"
          strokeLinecap="round"
          className="hero-svg-packet-line"
        />

        {/* Top-Right (OpenAI) */}
        <path
          d="M 444,74 C 364,84 336,192 270,240"
          stroke="rgba(255,120,73,0.2)"
          strokeWidth="1.25"
          strokeDasharray="3 4"
        />
        <path
          d="M 444,74 C 364,84 336,192 270,240"
          stroke="url(#heroFlowCoral)"
          strokeWidth="2"
          strokeLinecap="round"
          className="hero-svg-packet-line-reverse"
        />

        {/* Bottom-Left (Semantic Cache) */}
        <path
          d="M 102,406 C 180,396 206,288 270,240"
          stroke="rgba(56,189,248,0.2)"
          strokeWidth="1.25"
          strokeDasharray="3 4"
        />
        <path
          d="M 102,406 C 180,396 206,288 270,240"
          stroke="url(#heroFlowCyan)"
          strokeWidth="2"
          strokeLinecap="round"
          className="hero-svg-packet-line-reverse"
        />

        {/* Bottom-Right (Budget Guard) */}
        <path
          d="M 438,406 C 360,396 334,288 270,240"
          stroke="rgba(167,139,250,0.2)"
          strokeWidth="1.25"
          strokeDasharray="3 4"
        />
        <path
          d="M 438,406 C 360,396 334,288 270,240"
          stroke="url(#heroFlowViolet)"
          strokeWidth="2"
          strokeLinecap="round"
          className="hero-svg-packet-line"
        />
      </svg>

      {/* Central Tilted 3D Frosted-Glass Prism */}
      <button
        type="button"
        onClick={handleCorePulse}
        aria-label="UniLLM Unified AI Gateway 3D Core"
        className="hero-gateway-core cursor-pointer focus:outline-none"
        style={
          tilt
            ? {
                transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                animation: 'none'
              }
            : undefined
        }
      >
        {/* Optional click pulse rings */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          {bursts.map((id) => (
            <div key={id} className="hero-burst-wave" />
          ))}
        </div>

        {/* Frosted 3D Glass Core */}
        <div className="hero-core-prism flex flex-col items-center justify-center text-center px-5 py-6 sm:px-6 sm:py-7">
          <div className="luminous-edge-orange" aria-hidden="true" />

          {/* Brand Logo Crest */}
          <div className="relative mb-3 sm:mb-3.5">
            <div
              className="absolute -inset-3 rounded-2xl bg-gradient-to-tr from-[#38BDF8]/25 via-[#A78BFA]/20 to-[#FF7849]/25 blur-md pointer-events-none"
              aria-hidden="true"
            />
            <div className="relative w-14 h-12 sm:w-16 sm:h-14 rounded-2xl bg-[#090D16]/90 border border-white/15 flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.12)]">
              <img
                src="/unillm-icon.svg"
                alt="UniLLM Logo"
                className="w-9 h-7 sm:w-11 sm:h-8 object-contain"
              />
            </div>
          </div>

          {/* Dominant Brand Name */}
          <span className="font-display font-extrabold text-2xl sm:text-[34px] leading-none tracking-[-0.03em] text-white drop-shadow-[0_2px_14px_rgba(56,189,248,0.28)]">
            UniLLM
          </span>

          {/* Concise Brand Subtitle */}
          <span className="mt-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.2em] text-[#42D6A4] font-semibold">
            Unified AI Gateway
          </span>

          {/* Supporting Capability Line */}
          <span className="mt-1.5 text-[10px] font-mono text-[#A6A39C] tracking-wide">
            Policy · Cache · Failover
          </span>

          <div className="luminous-edge-cyan" aria-hidden="true" />
        </div>

        {/* Offset 3D Front Glass Facet Hull */}
        <div className="hero-prism-hull" aria-hidden="true" />
      </button>

      {/* Four Floating Satellite Cards */}
      {SATELLITE_CARDS.map(({ id, title, subtitle, Icon, positionClass, iconWrapClass, hoverClass }) => (
        <div
          key={id}
          className={`group hero-satellite-node ${positionClass} ${hoverClass} ${
            pulseActive ? 'node-active' : ''
          }`}
        >
          <div
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg border flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-105 ${iconWrapClass}`}
          >
            <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
          <div className="text-[10px] sm:text-[11px] font-mono leading-tight text-left">
            <div className="text-[#F2EFE8] font-semibold whitespace-nowrap">{title}</div>
            <div className="text-[#A6A39C] text-[9px] sm:text-[10px] whitespace-nowrap">{subtitle}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
