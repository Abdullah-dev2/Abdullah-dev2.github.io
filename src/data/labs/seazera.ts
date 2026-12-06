import { CASE_STUDIES } from '../caseStudies';
import type { Source } from '../types';

export interface SeazeraSample {
  id: string;
  imageSrc: string;
  alt: string;
  width: number;
  height: number;
  box: { x: number; y: number; width: number; height: number };
  diseaseLabel: string;
  maskPath: string;
  source: Source;
}

export interface SeazeraStep {
  id: 'detect' | 'classify' | 'segment';
  stepNumber: string;
  title: string;
  model: string;
  metric: string;
  plain: string;
  source: Source;
}

const seazera = CASE_STUDIES.find((c) => c.slug === 'seazera');
if (!seazera) {
  throw new Error('seazera case study missing');
}

const [diceVal, iouVal] = seazera.results[2].display.split('/').map((s) => s.trim());

export const SEAZERA_STEPS: SeazeraStep[] = [
  {
    id: 'detect',
    stepNumber: '01',
    title: 'Find the fish',
    model: 'YOLO',
    metric: `${seazera.results[0].display} mAP@0.5`,
    plain: 'Each model does one job: detection, classification, segmentation.',
    source: seazera.results[0].source,
  },
  {
    id: 'classify',
    stepNumber: '02',
    title: 'Name the disease',
    model: 'ResNet50',
    metric: `${seazera.results[1].display} test accuracy`,
    plain: 'Each model does one job: detection, classification, segmentation.',
    source: seazera.results[1].source,
  },
  {
    id: 'segment',
    stepNumber: '03',
    title: 'Outline the infected tissue',
    model: 'U-Net',
    metric: `Dice ${diceVal}, IoU ${iouVal}`,
    plain: 'Each model does one job: detection, classification, segmentation.',
    source: seazera.results[2].source,
  },
];

/** Owner-supplied real sample images (O4). Empty until provided; UI renders schematic SVG when empty. */
export const samples: SeazeraSample[] = [];
