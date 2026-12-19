import React from "react";
import { Composition } from "remotion";
import { Example } from "./Example";

// одна строка на ролик: durationInFrames = секунды × 30
// Example — образец (розыгрыш, 40 с). Своё видео: public/media/v1.mp4
export const Root: React.FC = () => (
  <>
    <Composition id="Example" component={Example} durationInFrames={Math.round(40.24 * 30)} fps={30} width={1080} height={1920} />
  </>
);
