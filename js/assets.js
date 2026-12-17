/**
 * ============================================================================
 * ASSETS.JS - Image Preloader & Audio Subsystem (BGM & SFX)
 * ============================================================================
 */

class AssetManager {
  constructor() {
    this.images = {};
    this.sounds = {};
    this.currentMusic = null;
    this.currentMusicName = null;
    this.muted = false;
    this.sfxEnabled = true;
    this.musicEnabled = false; // Music stays off until user toggles it on
    this.audioUnlocked = false;
    this.onAudioStateChange = null;
  }

  preloadImage(name, src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        this.images[name] = img;
        resolve(img);
      };
      img.onerror = () => {
        console.warn(`Failed to load image: ${src}`);
        resolve(null);
      };
      img.src = src;
    });
  }

  preloadSound(name, src, isMusic = false) {
    const audio = new Audio();
    audio.preload = isMusic ? 'none' : 'auto';
    audio.src = src;
    this.sounds[name] = audio;
  }

  async loadAll() {
    const imageList = [
      //BackGround
      ['castle_background', 'assets/sprites/castle_background.png'],
      // Environments & HUD
      ['night', 'assets/sprites/night.png'],
      ['blue', 'assets/sprites/blue.png'],
      ['ubw', 'assets/sprites/ubw.png'],
      ['excalibur', 'assets/sprites/excalibur.png'],
      ['brick', 'assets/sprites/brick.png'],
      ['pillar', 'assets/sprites/pillar.png'],
      ['holy_grail', 'assets/sprites/holy_grail.png'],

      // Saber
      ['saber_face', 'assets/sprites/saber_face.png'],
      ['saber_walk', 'assets/sprites/saber_walk.png'],
      ['saber_slash', 'assets/sprites/saber_slash.png'],
      ['saber_jump1', 'assets/sprites/saber_jump1.png'],
      ['saber_jump2', 'assets/sprites/saber_jump2.png'],
      ['saber_hurt', 'assets/sprites/saber_hurt.png'],

      // Archer
      ['archer_face', 'assets/sprites/archer_face.png'],
      ['archer_walk', 'assets/sprites/archer_walk.png'],
      ['archer_slash', 'assets/sprites/archer_slash.png'],
      ['archer_jump1', 'assets/sprites/archer_jump1.png'],
      ['archer_jump2', 'assets/sprites/archer_jump2.png'],
      ['archer_hurt', 'assets/sprites/archer_hurt.png'],

      // Caster
      ['caster_face', 'assets/sprites/caster_face.png'],
      ['caster_walk', 'assets/sprites/caster_walk.png'],
      ['caster_attack', 'assets/sprites/caster_attack.png'],
      ['caster_jump1', 'assets/sprites/caster_jump1.png'],
      ['caster_jump2', 'assets/sprites/caster_jump2.png'],
      ['caster_hurt', 'assets/sprites/caster_hurt.png'],

      // Assassin
      ['assassin_face', 'assets/sprites/assassin_face.png'],
      ['assassin_walk', 'assets/sprites/assassin_walk.png'],
      ['assassin_attack', 'assets/sprites/assassin_attack.png'],
      ['assassin_jump1', 'assets/sprites/assassin_jump1.png'],
      ['assassin_jump2', 'assets/sprites/assassin_jump2.png'],
      ['assassin_hurt', 'assets/sprites/assassin_hurt.png']
    ];

    const soundList = [
      ['menu_switch', 'assets/soundfx/menu_switch.wav', false],
      ['menu_select', 'assets/soundfx/menu_select.wav', false],
      ['woosh', 'assets/soundfx/woosh.wav', false],
      ['beam', 'assets/soundfx/beam.wav', false],
      ['thud', 'assets/soundfx/thud.wav', false],
      ['hit', 'assets/soundfx/hit.wav', false],
      ['bgm_menu', 'assets/music/kodoku-na-junrei.wav', true],
      ['bgm_battle', 'assets/music/oath-sign-orchestra.wav', true]
    ];

    soundList.forEach(([name, src, isMusic]) => this.preloadSound(name, src, isMusic));
    await Promise.all(imageList.map(([name, src]) => this.preloadImage(name, src)));
  }

  playSound(name) {
    if (!this.audioUnlocked || this.muted || !this.sfxEnabled || !this.sounds[name]) return;
    try {
      const clone = this.sounds[name].cloneNode();
      clone.volume = 0.7;
      clone.play().catch(() => {});
    } catch (e) {}
  }

  playMusic(name) {
    if (this.currentMusicName === name) {
      if (this.audioUnlocked && this.musicEnabled && this.currentMusic && this.currentMusic.paused) {
        this.currentMusic.volume = 0.6;
        this.currentMusic.play().catch(() => {});
      }
      return;
    }
    this.stopMusic();
    this.currentMusicName = name;
    if (!this.sounds[name]) return;

    this.currentMusic = this.sounds[name];
    this.currentMusic.loop = true;
    this.currentMusic.volume = this.musicEnabled ? 0.6 : 0.0;
    if (this.audioUnlocked && this.musicEnabled) {
      this.currentMusic.play().catch(() => {});
    }
  }

  stopMusic() {
    if (this.currentMusic) {
      this.currentMusic.pause();
      this.currentMusic.currentTime = 0;
    }
  }

  toggleMusic() {
    this.audioUnlocked = true;
    this.musicEnabled = !this.musicEnabled;
    if (this.musicEnabled) {
      if (!this.currentMusic && this.currentMusicName && this.sounds[this.currentMusicName]) {
        this.currentMusic = this.sounds[this.currentMusicName];
      }
      if (this.currentMusic) {
        this.currentMusic.loop = true;
        this.currentMusic.volume = 0.6;
        this.currentMusic.play().catch(() => {});
      }
    } else {
      this.stopMusic();
    }
    if (this.onAudioStateChange) this.onAudioStateChange();
    return this.musicEnabled;
  }

  toggleMute() {
    this.audioUnlocked = true;
    this.sfxEnabled = !this.sfxEnabled;
    this.muted = !this.sfxEnabled;
    if (this.onAudioStateChange) this.onAudioStateChange();
    return this.muted;
  }

  unlockAudio() {
    this.audioUnlocked = true;
    // Do not start music automatically on Click to Play; only play if user enabled music
    if (this.currentMusic && this.musicEnabled) {
      this.currentMusic.volume = 0.6;
      this.currentMusic.play().catch(() => {});
    }
  }
}

export const assets = new AssetManager();
