/** إعداد Remotion Studio وCLI. scripts/render.mjs لا يقرأ هذا الملف. */
import {Config} from '@remotion/cli/config';

Config.setPublicDir('audio');
Config.setConcurrency(2);
Config.setVideoImageFormat('jpeg');
if (process.env.REMOTION_BROWSER) Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
