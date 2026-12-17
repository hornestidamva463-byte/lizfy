import type { MiniGameId } from '../../domain/learning/recommendations';
import { K1CircuitBuilderGame } from './games/K1CircuitBuilderGame';
import { K2IonFactoryGame } from './games/K2IonFactoryGame';
import { K3CollisionArenaGame } from './games/K3CollisionArenaGame';
import { K4AlchemyLabGame } from './games/K4AlchemyLabGame';
import { K5EquationForgeGame } from './games/K5EquationForgeGame';
import { K6ChamberGuardGame } from './games/K6ChamberGuardGame';
import { K7EquationAuditGame } from './games/K7EquationAuditGame';

export interface MiniGamePlayerProps {
  readonly gameId: MiniGameId;
  readonly completed?: boolean;
  readonly onMarkCompleted?: (resourceId: string) => void;
}

export function MiniGamePlayer({
  gameId,
  completed = false,
  onMarkCompleted,
}: MiniGamePlayerProps) {
  switch (gameId) {
    case 'RES-GAME-K1':
      return <K1CircuitBuilderGame completed={completed} onMarkCompleted={onMarkCompleted} />;
    case 'RES-GAME-K2':
      return <K2IonFactoryGame completed={completed} onMarkCompleted={onMarkCompleted} />;
    case 'RES-GAME-K3':
      return <K3CollisionArenaGame completed={completed} onMarkCompleted={onMarkCompleted} />;
    case 'RES-GAME-K4':
      return <K4AlchemyLabGame completed={completed} onMarkCompleted={onMarkCompleted} />;
    case 'RES-GAME-K5':
      return <K6ChamberGuardGame completed={completed} onMarkCompleted={onMarkCompleted} />;
    case 'RES-GAME-K6':
      return <K5EquationForgeGame completed={completed} onMarkCompleted={onMarkCompleted} />;
    case 'RES-GAME-K7':
      return <K7EquationAuditGame completed={completed} onMarkCompleted={onMarkCompleted} />;
  }
}
