/**
 * Local type bridge so renderer imports cleanly without circular issues.
 */
import type {
  AbiogenesisResult,
  BaryogenesisResult,
  DarkCosmosResult,
  HierarchyVacuumResult,
  InfoParadoxResult,
  NavierStokesResult,
  QcdGapResult,
  QuantumGravityResult,
  QuantumMeasurementResult,
  RiemannPrimesResult,
  StrongCpAxionResult,
  SupercondFusionResult,
  UnsolvedProblemId,
} from '@cern-x/sim-core';

export type {
  AbiogenesisResult,
  BaryogenesisResult,
  DarkCosmosResult,
  HierarchyVacuumResult,
  InfoParadoxResult,
  NavierStokesResult,
  QcdGapResult,
  QuantumGravityResult,
  QuantumMeasurementResult,
  RiemannPrimesResult,
  StrongCpAxionResult,
  UnsolvedProblemId,
};

export type RoomTempSupercondFusionResultCompat = SupercondFusionResult;
