import { ProjectInput } from './types';

export const INITIAL_INPUT: ProjectInput = {
  projectName: '',
  client: 'SAB',
  eventType: 'Corporate Event',
  objective: '',
  message: '',
  tagline: '',
  location: 'Riyadh, Saudi Arabia',
  audience: 'Corporate Employees & Stakeholders',
  attendance: '',
  duration: '',
  zones: 'Entrance, Reception, Activation, VIP Lounge',
  experiences: '',
  brandColors: 'SAB Red, White, Silver, Charcoal',
  brandingElements: 'Modern geometric patterns, SAB Logo',
  environmentType: 'Modern Corporate / Futuristic',
  characterType: 'Saudi Professionals',
  style: 'Minimalist Luxury',
  luxuryLevel: 'High-End',
  language: 'en',
  notes: '',
  mode: 'director',
};

export const EVENT_TYPES = [
  'Corporate Event',
  'Product Launch',
  'Exhibition',
  'Conference',
  'Gala Dinner',
  'Activation',
  'Award Ceremony',
  'Cultural Festival',
];

export const LUXURY_LEVELS = [
  'Standard',
  'Premium',
  'High-End',
  'Ultra-Luxury',
];

export const SCENE_TEMPLATES = [
  { id: 'entrance', name: 'Entrance Gate' },
  { id: 'reception', name: 'Reception Area' },
  { id: 'screens', name: 'Interactive Screens' },
  { id: 'activation', name: 'Activation Zones' },
  { id: 'risklab', name: 'Risk Lab' },
  { id: 'photobooth', name: 'Photo Booth' },
  { id: 'gamezone', name: 'Game Zone' },
  { id: 'registration', name: 'Registration Area' },
  { id: 'corridors', name: 'Corridors' },
  { id: 'awareness', name: 'Awareness Displays' },
];
