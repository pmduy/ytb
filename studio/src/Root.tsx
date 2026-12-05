import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, Series, staticFile } from "remotion";
import demo from "./demo.json";
import { Avatar, Banner, Thumb } from "./Brand";
import { ShortThumb } from "./short/ShortScene";
import { SceneView } from "./SceneView";
import { sceneFrames, totalFrames, type Storyboard } from "./types";

const Video: React.FC<{ storyboard: Storyboard }> = ({ storyboard: sb }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Series>
      {sb.scenes.map((s, i) => (
        <Series.Sequence key={s.id} durationInFrames={sceneFrames(sb, i)}><SceneView s={s} /></Series.Sequence>
      ))}
    </Series>
    {sb.audio && <Sequence from={Math.round(((sb as any).offset ?? 0) * sb.fps)}><Audio src={staticFile(sb.audio)} /></Sequence>}
  </AbsoluteFill>
);

const One: React.FC<{ storyboard: Storyboard; index: number }> = ({ storyboard, index }) => (
  <AbsoluteFill style={{ background: "#000" }}><SceneView s={storyboard.scenes[index]} /></AbsoluteFill>
);

const meta = (sb: Storyboard, frames: number) => ({ durationInFrames: frames, fps: sb.fps, width: sb.width, height: sb.height });

export const Root: React.FC = () => (
  <>
    <Composition id="Video" component={Video as any} defaultProps={{ storyboard: demo as any }} durationInFrames={1} fps={30} width={1920} height={1080}
      calculateMetadata={({ props }: any) => meta(props.storyboard, totalFrames(props.storyboard))} />
    <Composition id="Scene" component={One as any} defaultProps={{ storyboard: demo as any, index: 0 }} durationInFrames={1} fps={30} width={1920} height={1080}
      calculateMetadata={({ props }: any) => meta(props.storyboard, sceneFrames(props.storyboard, props.index))} />
    <Composition id="Thumb" component={Thumb as any} durationInFrames={90} fps={30} width={1920} height={1080} defaultProps={{ map: { view: "usa" }, text: "Sample text", highlight: "text", stamp: "Sold" } as any} />
    <Composition id="ThumbShort" component={ShortThumb as any} durationInFrames={90} fps={30} width={1080} height={1920} defaultProps={{ style: "short", text: "Sample" } as any} />
    <Composition id="Avatar" component={Avatar as any} durationInFrames={90} fps={30} width={800} height={800} defaultProps={{ channel: { name: "Your Channel", highlight: "Channel", tagline: "History, mapped." } }} />
    <Composition id="Banner" component={Banner as any} durationInFrames={90} fps={30} width={2560} height={1440} defaultProps={{ channel: { name: "Your Channel", highlight: "Channel", tagline: "History, mapped." } }} />
  </>
);
