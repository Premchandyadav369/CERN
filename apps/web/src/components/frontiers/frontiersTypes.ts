/**
 * Local type bridge so renderer imports cleanly without circular issues.
 */
import type {
  BaryogenesisResult,
  DarkCosmosResult,
  InfoParadoxResult,
  QcdGapResult,
  QuantumGravityResult,
  SupercondFusionResult,
  UnsolvedProblemId,
} from '@cern-x/sim-core';

export type {
  BaryogenesisResult,
  DarkCosmosResult,
  InfoParadoxResult,
  QcdGapResult,
  QuantumGravityResult,
  UnsolvedProblemId,
};

export type RoomTempSupercondFusionResultCompat = SupercondFusionResult;
