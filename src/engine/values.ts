/** قيم اللقطة الرقمية عند إطار: دالة نقية. */
import {lerp, smooth} from '../motions/core';
import type {TimelineShot, Values} from './schema';
import {resolveAt} from './timeline';

export const valuesAt = (values: Values, frame: number, shot: TimelineShot): Record<string, number> =>
  Object.fromEntries(Object.entries(values).map(([k, v]) => {
    if (typeof v === 'number') return [k, v];
    let x = v[0].to;
    for (const key of v.slice(1)) {
      const f = resolveAt(key.at, shot);
      if (frame >= f) x = key.frames === 0 ? key.to : lerp(x, key.to, smooth((frame - f) / key.frames));
    }
    return [k, x];
  }));
