import React from 'react';
import {Composition} from 'remotion';
import {HelloWorld} from './HelloWorld';
import {KaiEp01Teste} from './kai/KaiEp01Teste';
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="HelloWorld" component={HelloWorld} durationInFrames={90} fps={30} width={1280} height={720} />
    <Composition id="KaiEp01Teste" component={KaiEp01Teste} durationInFrames={360} fps={24} width={1080} height={1920} />
  </>
);
