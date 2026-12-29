/** الخط العربي المضمّن. لا يُرسم إطار قبل تحميله فعلاً. */
import '@fontsource/baloo-bhaijaan-2/600.css';
import '@fontsource/baloo-bhaijaan-2/800.css';
import {useEffect, useState} from 'react';
import type {FC, ReactNode} from 'react';
import {cancelRender, continueRender, delayRender} from 'remotion';

/** الاسم ينتهي برقم فيلزمه علامتا اقتباس. */
export const FONT = '"Baloo Bhaijaan 2"';

export const FontGate: FC<{children: ReactNode}> = ({children}) => {
  const [handle] = useState(() => delayRender(`font ${FONT}`));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([600, 800].map((w) => document.fonts.load(`${w} 54px ${FONT}`, 'خبر عاجل ABC 0123')))
      .then((faces) => {
        if (faces.some((f) => f.length === 0)) throw new Error(`${FONT} did not load`);
        setReady(true);
        continueRender(handle);
      })
      .catch((e: unknown) => cancelRender(e));
  }, [handle]);
  return ready ? <>{children}</> : null;
};
