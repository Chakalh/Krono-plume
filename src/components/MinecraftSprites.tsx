import { EraId } from '../types';
import { MinecraftStage, TileKind } from '../data/minecraftWorlds';

/** Crisp blocky hero sprite styled in Minecraft-like pixel art */
export function HeroPixelSprite({ eraId }: { eraId: EraId }) {
  // Featured Révolution française hero: Le Sans-Culotte (bonnet phrygien, gilet bleu, pantalon rayé)
  if (eraId === 'revolution') {
    return (
      <svg viewBox="0 0 16 16" className="h-full w-full drop-shadow-sm" shapeRendering="crispEdges" aria-hidden="true">
        {/* Bonnet phrygien rouge + cocarde */}
        <rect x="4" y="1" width="6" height="2" fill="#B91C1C" />
        <rect x="5" y="0" width="4" height="1" fill="#991B1B" />
        <rect x="4" y="3" width="8" height="2" fill="#DC2626" />
        <rect x="10" y="3" width="2" height="2" fill="#1D4ED8" />
        <rect x="10" y="3" width="1" height="1" fill="#FFFFFF" />
        {/* Visage */}
        <rect x="5" y="5" width="6" height="3" fill="#F1C29B" />
        <rect x="6" y="6" width="1" height="1" fill="#1F2937" />
        <rect x="9" y="6" width="1" height="1" fill="#1F2937" />
        {/* Chemise & gilet bleu */}
        <rect x="4" y="8" width="8" height="4" fill="#1E3A8A" />
        <rect x="6" y="8" width="4" height="4" fill="#F8FAFC" />
        {/* Écharpe tricolore */}
        <rect x="4" y="11" width="8" height="1" fill="#DC2626" />
        <rect x="2" y="8" width="2" height="4" fill="#F1C29B" />
        <rect x="12" y="8" width="2" height="4" fill="#F1C29B" />
        {/* Pique / flambeau en bois */}
        <rect x="13" y="3" width="1" height="9" fill="#78350F" />
        <rect x="12" y="1" width="3" height="2" fill="#F59E0B" />
        {/* Pantalon rayé sans-culotte */}
        <rect x="5" y="12" width="3" height="3" fill="#1D4ED8" />
        <rect x="6" y="12" width="1" height="3" fill="#F8FAFC" />
        <rect x="8" y="12" width="3" height="3" fill="#1D4ED8" />
        <rect x="9" y="12" width="1" height="3" fill="#F8FAFC" />
        {/* Bottes */}
        <rect x="5" y="15" width="3" height="1" fill="#3F2718" />
        <rect x="8" y="15" width="3" height="1" fill="#3F2718" />
      </svg>
    );
  }

  const palette: Record<EraId, { hat: string; shirt: string; legs: string; tool: string }> = {
    revolution: { hat: '#DC2626', shirt: '#1E3A8A', legs: '#1D4ED8', tool: '#F59E0B' },
    prehistoire: { hat: '#5C3A21', shirt: '#A47148', legs: '#6F4518', tool: '#94A3B8' },
    antiquite: { hat: '#CA8A04', shirt: '#F8FAFC', legs: '#B91C1C', tool: '#D97706' },
    moyen_age: { hat: '#4B5563', shirt: '#235E4A', legs: '#374151', tool: '#EAB308' },
    renaissance: { hat: '#7F1D1D', shirt: '#1E4D7B', legs: '#4B382A', tool: '#F59E0B' },
    contemporain: { hat: '#1E4D7B', shirt: '#E2E8F0', legs: '#334155', tool: '#0EA5E9' },
  };
  const p = palette[eraId];

  return (
    <svg viewBox="0 0 16 16" className="h-full w-full drop-shadow-sm" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="4" y="1" width="8" height="3" fill={p.hat} />
      <rect x="5" y="4" width="6" height="4" fill="#F1C29B" />
      <rect x="6" y="5" width="1" height="1" fill="#1F2937" />
      <rect x="9" y="5" width="1" height="1" fill="#1F2937" />
      <rect x="4" y="8" width="8" height="4" fill={p.shirt} />
      <rect x="2" y="8" width="2" height="3" fill="#F1C29B" />
      <rect x="12" y="8" width="2" height="3" fill="#F1C29B" />
      <rect x="13" y="4" width="1" height="7" fill="#78350F" />
      <rect x="12" y="2" width="3" height="2" fill={p.tool} />
      <rect x="5" y="12" width="3" height="3" fill={p.legs} />
      <rect x="8" y="12" width="3" height="3" fill={p.legs} />
      <rect x="5" y="15" width="3" height="1" fill="#292524" />
      <rect x="8" y="15" width="3" height="1" fill="#292524" />
    </svg>
  );
}

/** Pixel sprites for quest targets / NPCs on the voxel map */
export function StagePixelSprite({ kind, cleared }: { kind: MinecraftStage['spriteKind']; cleared: boolean }) {
  if (cleared) {
    return (
      <svg viewBox="0 0 16 16" className="h-full w-full" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="3" y="3" width="10" height="10" fill="#15803D" />
        <rect x="4" y="4" width="8" height="8" fill="#22C55E" />
        <rect x="5" y="8" width="2" height="2" fill="#FFFFFF" />
        <rect x="7" y="9" width="2" height="2" fill="#FFFFFF" />
        <rect x="9" y="6" width="2" height="3" fill="#FFFFFF" />
      </svg>
    );
  }

  switch (kind) {
    case 'king':
      return (
        <svg viewBox="0 0 16 16" className="h-full w-full drop-shadow-sm" shapeRendering="crispEdges" aria-hidden="true">
          {/* Couronne dorée */}
          <rect x="4" y="1" width="8" height="2" fill="#EAB308" />
          <rect x="4" y="0" width="2" height="1" fill="#FACC15" />
          <rect x="7" y="0" width="2" height="1" fill="#FACC15" />
          <rect x="10" y="0" width="2" height="1" fill="#FACC15" />
          {/* Perruque poudrée */}
          <rect x="3" y="3" width="10" height="4" fill="#F1F5F9" />
          {/* Visage */}
          <rect x="5" y="4" width="6" height="3" fill="#F3C6A5" />
          <rect x="6" y="5" width="1" height="1" fill="#1F2937" />
          <rect x="9" y="5" width="1" height="1" fill="#1F2937" />
          {/* Manteau royal bleu & or */}
          <rect x="3" y="7" width="10" height="6" fill="#1D4ED8" />
          <rect x="7" y="7" width="2" height="6" fill="#FACC15" />
          <rect x="5" y="13" width="2" height="2" fill="#1E293B" />
          <rect x="9" y="13" width="2" height="2" fill="#1E293B" />
        </svg>
      );

    case 'bastille_gate':
      return (
        <svg viewBox="0 0 16 16" className="h-full w-full drop-shadow-sm" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="1" y="2" width="14" height="13" fill="#57534E" />
          <rect x="1" y="1" width="3" height="2" fill="#78716C" />
          <rect x="6" y="1" width="4" height="2" fill="#78716C" />
          <rect x="12" y="1" width="3" height="2" fill="#78716C" />
          <rect x="4" y="6" width="8" height="9" fill="#292524" />
          <rect x="5" y="7" width="6" height="8" fill="#78350F" />
          <rect x="7" y="7" width="2" height="8" fill="#451A03" />
          <rect x="6" y="3" width="4" height="2" fill="#F59E0B" />
        </svg>
      );

    case 'lectern':
      return (
        <svg viewBox="0 0 16 16" className="h-full w-full drop-shadow-sm" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="5" y="11" width="6" height="4" fill="#78350F" />
          <rect x="6" y="7" width="4" height="4" fill="#92400E" />
          <rect x="3" y="4" width="10" height="4" fill="#B45309" />
          {/* Parchemin */}
          <rect x="4" y="2" width="8" height="4" fill="#FEF3C7" />
          <rect x="5" y="3" width="6" height="1" fill="#78350F" />
          <rect x="5" y="5" width="4" height="1" fill="#B45309" />
          <rect x="11" y="1" width="2" height="2" fill="#DC2626" />
        </svg>
      );

    case 'fire':
      return (
        <svg viewBox="0 0 16 16" className="h-full w-full" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="3" y="12" width="10" height="2" fill="#78350F" />
          <rect x="4" y="8" width="8" height="4" fill="#EA580C" />
          <rect x="6" y="5" width="4" height="5" fill="#F59E0B" />
          <rect x="7" y="3" width="2" height="4" fill="#FEF08A" />
        </svg>
      );

    case 'rocket':
      return (
        <svg viewBox="0 0 16 16" className="h-full w-full" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="7" y="1" width="2" height="2" fill="#DC2626" />
          <rect x="6" y="3" width="4" height="8" fill="#F8FAFC" />
          <rect x="7" y="5" width="2" height="2" fill="#0284C7" />
          <rect x="4" y="9" width="2" height="3" fill="#DC2626" />
          <rect x="10" y="9" width="2" height="3" fill="#DC2626" />
          <rect x="6" y="11" width="4" height="3" fill="#F59E0B" />
          <rect x="7" y="13" width="2" height="2" fill="#FEF08A" />
        </svg>
      );

    case 'press':
    case 'castle':
    case 'monument':
    case 'scroll':
    default:
      return (
        <svg viewBox="0 0 16 16" className="h-full w-full drop-shadow-sm" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="2" y="2" width="12" height="12" fill="#B45309" />
          <rect x="3" y="3" width="10" height="10" fill="#F59E0B" />
          <rect x="4" y="4" width="8" height="8" fill="#FBBF24" />
          <rect x="6" y="4" width="4" height="2" fill="#78350F" />
          <rect x="8" y="6" width="2" height="2" fill="#78350F" />
          <rect x="7" y="8" width="2" height="1" fill="#78350F" />
          <rect x="7" y="10" width="2" height="2" fill="#78350F" />
        </svg>
      );
  }
}

/** Sunlit Minecraft-style voxel block styling per tile kind */
export function getTileStyle(tile: TileKind): React.CSSProperties {
  switch (tile) {
    case 'grass':
      return {
        background: 'linear-gradient(180deg, #6EA84C 0%, #5B913D 82%, #446E2D 100%)',
        boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.22), inset 0 -4px 0 rgba(35,58,22,0.35)',
      };
    case 'flower':
      return {
        background: 'linear-gradient(180deg, #74AE52 0%, #5B913D 82%, #446E2D 100%)',
        boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.22), inset 0 -4px 0 rgba(35,58,22,0.35)',
      };
    case 'dirt':
      return {
        background: 'linear-gradient(180deg, #C7A47B 0%, #B38D63 82%, #8F6D48 100%)',
        boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.18), inset 0 -4px 0 rgba(68,45,25,0.28)',
      };
    case 'cobble':
      return {
        background: 'linear-gradient(180deg, #B5B0A6 0%, #9E998F 82%, #7E7970 100%)',
        boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.24), inset 0 -4px 0 rgba(55,52,48,0.32)',
      };
    case 'stone_wall':
      return {
        background: 'linear-gradient(180deg, #78746C 0%, #5E5A53 70%, #44413C 100%)',
        boxShadow: 'inset 0 3px 0 rgba(255,255,255,0.18), inset 0 -6px 0 rgba(28,26,24,0.55)',
      };
    case 'bastille':
      return {
        background: 'linear-gradient(180deg, #615D57 0%, #494641 72%, #33302C 100%)',
        boxShadow: 'inset 0 3px 0 rgba(255,255,255,0.15), inset 0 -7px 0 rgba(15,14,12,0.65)',
      };
    case 'water':
      return {
        background: 'linear-gradient(180deg, #4F94C4 0%, #3A79A8 85%, #2B5E85 100%)',
        boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.26), inset 0 -3px 0 rgba(18,45,68,0.35)',
      };
    case 'bridge':
      return {
        background: 'linear-gradient(180deg, #B4844C 0%, #966B3B 82%, #6E4C26 100%)',
        boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.22), inset 0 -4px 0 rgba(56,36,16,0.42)',
      };
    case 'tree':
      return {
        background: 'linear-gradient(180deg, #6EA84C 0%, #5B913D 82%, #446E2D 100%)',
        boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.2), inset 0 -4px 0 rgba(35,58,22,0.35)',
      };
    case 'torch':
      return {
        background: 'linear-gradient(180deg, #B5B0A6 0%, #9E998F 82%, #7E7970 100%)',
        boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.24), inset 0 -4px 0 rgba(55,52,48,0.32)',
      };
  }
}

export function TileDecor({ tile }: { tile: TileKind }) {
  if (tile === 'tree') {
    return (
      <svg viewBox="0 0 16 16" className="h-[88%] w-[88%]" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="6" y="10" width="4" height="5" fill="#6D4C2F" />
        <rect x="3" y="3" width="10" height="8" fill="#2E6B27" />
        <rect x="4" y="2" width="8" height="7" fill="#3D8C33" />
        <rect x="5" y="3" width="3" height="2" fill="#5CB84B" />
      </svg>
    );
  }
  if (tile === 'flower') {
    return (
      <svg viewBox="0 0 16 16" className="h-5 w-5 opacity-95" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="7" y="8" width="2" height="5" fill="#2F6E24" />
        <rect x="5" y="5" width="6" height="4" fill="#DC2626" />
        <rect x="7" y="6" width="2" height="2" fill="#FACC15" />
      </svg>
    );
  }
  if (tile === 'torch') {
    return (
      <svg viewBox="0 0 16 16" className="h-[72%] w-[72%]" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="7" y="6" width="2" height="8" fill="#6B3F1D" />
        <rect x="6" y="3" width="4" height="4" fill="#F59E0B" />
        <rect x="7" y="2" width="2" height="3" fill="#FEF08A" />
      </svg>
    );
  }
  if (tile === 'bastille') {
    return (
      <svg viewBox="0 0 16 16" className="h-full w-full opacity-55" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="2" y="2" width="5" height="3" fill="#292524" />
        <rect x="9" y="2" width="5" height="3" fill="#292524" />
        <rect x="0" y="7" width="4" height="3" fill="#292524" />
        <rect x="6" y="7" width="6" height="3" fill="#292524" />
        <rect x="2" y="12" width="6" height="2" fill="#292524" />
      </svg>
    );
  }
  return null;
}
