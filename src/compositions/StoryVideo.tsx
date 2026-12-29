import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useVideoConfig} from 'remotion';
import {CinematicScene} from '../components/CinematicScene';
import {ComparisonChart, FinanceCard} from '../components/FinanceCard';
import {
  AmbientParticles,
  CalloutPill,
  ChapterLightSweep,
  EndCard,
  VideoProgressBar,
} from '../components/SceneAnimations';
import {SrtSubtitleTrack, SubtitleOverlay} from '../components/SubtitleOverlay';
import {ChapterBadge} from '../components/TitleCard';
import type {EpisodeData, SceneTransition} from '../types';

export type StoryVideoProps = {
  episode: EpisodeData;
};

interface SfxEvent {
  id: string;
  from: number;
  durationInFrames: number;
  src: string;
  volume: number;
  label: string;
}

const TRANSITION_FRAMES = 14;
const AUTO_TRANSITIONS: SceneTransition[] = ['fade', 'slide', 'zoom'];

export const StoryVideo: React.FC<StoryVideoProps> = ({episode}) => {
  const {fps, durationInFrames: totalFrames} = useVideoConfig();

  const bgmBaseVolume = episode.bgmVolume ?? 0.1;
  const sfxBaseVolume = episode.sfx?.volume ?? 0.65;

  const sceneLayouts: Array<{
    from: number;
    durationInFrames: number;
    index: number;
  }> = [];
  const sfxEvents: SfxEvent[] = [];

  let cursorFrame = 0;

  episode.scenes.forEach((scene, index) => {
    const durationInFrames = Math.max(1, Math.round(scene.durationSec * fps));
    const from = cursorFrame;
    cursorFrame += durationInFrames;

    sceneLayouts.push({from, durationInFrames, index});

    if (!episode.sfx) {
      return;
    }

    const prevChapter = index > 0 ? episode.scenes[index - 1].chapter : undefined;
    const isIntro = index === 0;
    const isNewChapter = Boolean(index > 0 && scene.chapter && scene.chapter !== prevChapter);

    // Transisi whoosh hanya di pembuka dan pergantian babak besar (agar tidak ramai)
    if (episode.sfx.whoosh && (isIntro || isNewChapter) && !scene.endCard) {
      sfxEvents.push({
        id: `sfx-whoosh-${scene.id}`,
        from,
        durationInFrames: Math.min(Math.round(fps * 0.8), durationInFrames),
        src: episode.sfx.whoosh,
        volume: sfxBaseVolume,
        label: isIntro ? 'SFX: Whoosh (Intro)' : `SFX: Whoosh (${scene.chapter})`,
      });
    }

    // Kartu angka / grafik / endCard: pop atau chime
    const hasOverlayCard = Boolean(scene.financeCard || scene.comparisonChart || scene.endCard);
    if (hasOverlayCard) {
      const isChime =
        (scene.financeCard?.accent === 'emerald' || Boolean(scene.endCard)) &&
        Boolean(episode.sfx.chime);
      const cardSrc = isChime ? episode.sfx.chime : episode.sfx.pop;
      if (cardSrc) {
        const cardDelay = Math.min(10, Math.max(0, durationInFrames - 2));
        sfxEvents.push({
          id: `sfx-card-${scene.id}`,
          from: from + cardDelay,
          durationInFrames: Math.min(
            Math.round(fps * 1.1),
            Math.max(1, durationInFrames - cardDelay),
          ),
          src: cardSrc,
          volume: Math.min(1, sfxBaseVolume * 1.05),
          label: scene.endCard
            ? 'SFX: Chime (EndCard)'
            : isChime
              ? `SFX: Chime (${scene.id})`
              : `SFX: Pop (${scene.id})`,
        });
      }
    }
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#090b10'}}>
      {/* Track Audio Utama */}
      {episode.voiceover ? (
        <Sequence name="Voiceover" from={0} durationInFrames={totalFrames}>
          <Audio src={staticFile(episode.voiceover)} volume={1} />
        </Sequence>
      ) : null}

      {episode.bgm ? (
        <Sequence name="BGM" from={0} durationInFrames={totalFrames}>
          <Audio
            src={staticFile(episode.bgm)}
            loop
            volume={(f) => {
              const fadeIn = interpolate(f, [0, Math.round(fps * 2)], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              const fadeOut = interpolate(
                f,
                [Math.max(0, totalFrames - Math.round(fps * 3)), totalFrames],
                [1, 0],
                {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
              );
              return bgmBaseVolume * Math.min(fadeIn, fadeOut);
            }}
          />
        </Sequence>
      ) : null}

      {/* Track Visual per Shot (overlap TRANSITION_FRAMES agar transisi mulus tanpa kedip hitam) */}
      {sceneLayouts.map(({from, durationInFrames, index}) => {
        const scene = episode.scenes[index];
        const prevChapter = index > 0 ? episode.scenes[index - 1].chapter : undefined;
        const isNewChapter = Boolean(index > 0 && scene.chapter && scene.chapter !== prevChapter);
        const sequenceDuration =
          index < sceneLayouts.length - 1 ? durationInFrames + TRANSITION_FRAMES : durationInFrames;
        const transition: SceneTransition =
          scene.transition ?? (isNewChapter ? 'wipe' : AUTO_TRANSITIONS[index % AUTO_TRANSITIONS.length]);

        return (
          <Sequence
            key={scene.id}
            name={`Visual: ${scene.id}`}
            from={from}
            durationInFrames={sequenceDuration}
          >
            <CinematicScene
              image={scene.image}
              video={scene.video}
              camera={scene.camera}
              framing={scene.framing}
              durationInFrames={sequenceDuration}
              transitionFrames={TRANSITION_FRAMES}
              transition={transition}
              isFirst={index === 0}
              fallbackGradient={scene.fallbackGradient}
            />
            <AmbientParticles />
            {isNewChapter && !scene.endCard ? <ChapterLightSweep /> : null}
            <Sequence from={0} durationInFrames={durationInFrames} layout="none">
              {scene.chapter ? (
                <ChapterBadge
                  chapter={scene.chapter}
                  title={index === 0 ? episode.title : undefined}
                />
              ) : null}
              {scene.callout ? (
                <CalloutPill callout={scene.callout} durationInFrames={durationInFrames} />
              ) : null}
              {scene.financeCard ? <FinanceCard card={scene.financeCard} /> : null}
              {scene.comparisonChart ? <ComparisonChart chart={scene.comparisonChart} /> : null}
              {scene.endCard ? <EndCard data={scene.endCard} /> : null}
              {!episode.srt && scene.narration ? (
                <SubtitleOverlay
                  text={scene.narration}
                  durationInFrames={durationInFrames}
                  styleMode={episode.captionStyle}
                />
              ) : null}
            </Sequence>
          </Sequence>
        );
      })}

      {/* Track SFX Terpisah (terlihat jelas di timeline Remotion Studio) */}
      {sfxEvents.map((ev) => (
        <Sequence
          key={ev.id}
          name={ev.label}
          from={ev.from}
          durationInFrames={ev.durationInFrames}
        >
          <Audio src={staticFile(ev.src)} volume={ev.volume} />
        </Sequence>
      ))}

      {/* Track Subtitle Global (.srt) */}
      {episode.srt ? (
        <SrtSubtitleTrack srtPath={episode.srt} styleMode={episode.captionStyle} />
      ) : null}

      {/* Progress Bar Halus di Tepi Bawah */}
      <VideoProgressBar />
    </AbsoluteFill>
  );
};
