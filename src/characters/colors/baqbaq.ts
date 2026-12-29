import {rich} from './tone';

export const baqbaq = {
  body: rich('#7F9BB0', '#4F6D85', '#33252B', '#B4CAD8'),
  lid: rich('#6B879D', '#4F6D85', '#33252B', '#9DB7C8'),
  /** نقش الأمواج المحفور على البطن. */
  wave: '#3F6A87',
  horn: rich('#4C6072', '#33465A', '#33252B', '#8298A9'),
  algae: rich('#6FA06A', '#4B7A50', '#33252B', '#A6CB92'),
  iris: {...rich('#2F9A94', '#1C6A70', '#33252B', '#8FE0CF'), pupil: '#1E2433'},
  brow: '#31475A',
  toe: '#B9CCD6',
  lip: '#56728A',
} as const;
