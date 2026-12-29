import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import {CinematicScene} from '../components/CinematicScene';
import {ComparisonChart, FinanceCard} from '../components/FinanceCard';
import {SrtSubtitleTrack, SubtitleOverlay} from '../components/SubtitleOverlay';
import {ChapterBadge} from '../components/TitleCard';
import type {EpisodeData} from '../types';

export type StoryVideoProps = {
  episode: EpisodeData;
};

export const StoryVideo: React.FC<StoryVideoProps> = ({episode}) => {
  const {fps} = useVideoConfig();

  let cursorFrame = 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#090b10'}}>
      {episode.voiceover ? <Audio src={staticFile(episode.voiceover)} volume={1} /> : null}
      {episode.bgm ? (
        <Audio src={staticFile(episode.bgm)} volume={episode.bgmVolume ?? 0.14} loop />
      ) : null}

      {episode.scenes.map((scene, index) => {
        const durationInFrames = Math.max(1, Math.round(scene.durationSec * fps));
        const from = cursorFrame;
        cursorFrame += durationInFrames;

        return (
          <Sequence key={scene.id} from={from} durationInFrames={durationInFrames}>
            <CinematicScene
              image={scene.image}
              video={scene.video}
              camera={scene.camera}
              framing={scene.framing}
              durationInFrames={durationInFrames}
              fallbackGradient={scene.fallbackGradient}
            />
            {scene.chapter ? (
              <ChapterBadge
                chapter={scene.chapter}
                title={index === 0 ? episode.title : undefined}
              />
            ) : null}
            {scene.financeCard ? <FinanceCard card={scene.financeCard} /> : null}
            {scene.comparisonChart ? <ComparisonChart chart={scene.comparisonChart} /> : null}
            {!episode.srt ? (
              <SubtitleOverlay
                text={scene.narration}
                durationInFrames={durationInFrames}
                styleMode={episode.captionStyle}
              />
            ) : null}
          </Sequence>
        );
      })}

      {episode.srt ? (
        <SrtSubtitleTrack
          srtPath={episode.srt}
          styleMode={episode.captionStyle}
        />
      ) : null}
    </AbsoluteFill>
  );
};
