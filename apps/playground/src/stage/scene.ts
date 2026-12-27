export interface SceneProps {
  /** This scene is the one on screen */
  active: boolean;
  /** The story should move forward right now */
  playing: boolean;
  /** Autoplay is on, even if scrolled out of view */
  auto: boolean;
  /** Goes up each time a scene starts from the beginning */
  run: number;
  /** The visitor touched something, so autoplay stops */
  onTakeOver: () => void;
  onDone: () => void;
}
