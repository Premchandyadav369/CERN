import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'LHC-TriggerMind AI Lab & Browser Neural Network Trigger Inference',
  description:
    'Run reproducible machine learning trigger selection on ATLAS Higgs collision topologies directly in your browser using real quantized MLP weights, INT8 latency inspection, and XGBoost AMS benchmarks.',
  path: '/ai-lab',
  keywords: ['CERN AI physics benchmark', 'LHC Higgs ML TriggerMind', 'FPGA Level 1 trigger machine learning'],
});

export default function AiLabLayout({ children }: { children: React.ReactNode }) {
  return children;
}
