import {Config} from '@remotion/cli/config';
// Usa o Chromium pré-instalado no ambiente (remotion.media está bloqueado na rede)
Config.setBrowserExecutable('/opt/pw-browsers/chromium');
// WebGL no Chromium headless (renderização por software)
Config.setChromiumOpenGlRenderer('swangle');
