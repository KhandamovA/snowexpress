Положите сюда ваше видео (.mp4 или .webm) для киноэкрана в Зале воспоминаний (Глава 8).
Затем пропишите путь и громкость в файле:
  public/js/core/media_manifest.js

Пример:
  video: {
    ch8_hall_cinema: {
      file: "assets/video/memories.mp4",
      loop: true,
      volume: 0.5,
      ...
    }
  }

Если оставить file: null — на экране будет идти встроенная пиксельная кинохроника.
