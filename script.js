// Podcast episodes. Keep the audio file in the /audio folder.
const episodes = [
  {
    title: "Academese – Episode 01",
    description: "Discover English through our podcast and improve your listening skills.",
    level: "Beginner – Intermediate",
    duration: "Full episode",
    icon: "🎧",
    file: "audio/episode-01.mp3"
  }
];

const grid = document.getElementById("episodeGrid");
const audio = document.getElementById("audioPlayer");
const playButton = document.getElementById("playButton");
const progress = document.getElementById("progress");
const volume = document.getElementById("volume");
const volumeIcon = document.getElementById("volumeIcon");
const playerTitle = document.getElementById("playerTitle");
const playerSubtitle = document.getElementById("playerSubtitle");
const playerStatus = document.getElementById("playerStatus");
const currentTimeText = document.getElementById("currentTime");
const durationText = document.getElementById("duration");

let currentEpisode = -1;
let isSeeking = false;

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${minutes}:${String(secs).padStart(2, "0")}`;
}

function renderEpisodes() {
  grid.innerHTML = episodes.map((episode, index) => `
    <article class="episode-card">
      <div class="episode-cover">${episode.icon}</div>
      <h3>${episode.title}</h3>
      <p>${episode.description}</p>
      <div class="episode-meta">
        <span>${episode.level}</span>
        <span>${episode.duration}</span>
      </div>
      <button type="button" data-episode-index="${index}">▶ Play episode</button>
    </article>
  `).join("");

  grid.querySelectorAll("[data-episode-index]").forEach((button) => {
    button.addEventListener("click", () => {
      playEpisode(Number(button.dataset.episodeIndex));
    });
  });
}

async function playEpisode(index) {
  const episode = episodes[index];
  if (!episode) return;

  if (currentEpisode !== index) {
    currentEpisode = index;
    audio.pause();
audio.src = episode.file;
console.log("Audio URL:", audio.src);
audio.load();

    playerTitle.textContent = episode.title;
    playerSubtitle.textContent = `Academese · ${episode.level}`;
    playerStatus.textContent = "Loading audio…";
    currentTimeText.textContent = "0:00";
    durationText.textContent = "0:00";
    progress.value = 0;
  }

  if (audio.paused) {
    try {
      await audio.play();
    } catch (error) {
      playerStatus.textContent = "Could not play audio. Check the MP3 file path.";
      playButton.textContent = "▶";
      playButton.setAttribute("aria-label", "Play");
    }
  } else {
    audio.pause();
  }
}

playButton.addEventListener("click", () => {
  if (currentEpisode === -1) {
    playEpisode(0);
  } else if (audio.paused) {
    audio.play().catch(() => {
      playerStatus.textContent = "Could not play audio. Check the MP3 file path.";
    });
  } else {
    audio.pause();
  }
});

audio.addEventListener("loadedmetadata", () => {
  durationText.textContent = formatTime(audio.duration);
  playerStatus.textContent = "Ready to play";
});

audio.addEventListener("play", () => {
  playButton.textContent = "Ⅱ";
  playButton.setAttribute("aria-label", "Pause");
  playerStatus.textContent = "Now playing";
});

audio.addEventListener("pause", () => {
  playButton.textContent = "▶";
  playButton.setAttribute("aria-label", "Play");
  if (!audio.ended && currentEpisode !== -1) {
    playerStatus.textContent = "Paused";
  }
});

audio.addEventListener("ended", () => {
  playButton.textContent = "▶";
  playButton.setAttribute("aria-label", "Play");
  playerStatus.textContent = "Episode finished";
  progress.value = 100;
});

audio.addEventListener("timeupdate", () => {
  if (!isSeeking) {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      progress.value = (audio.currentTime / audio.duration) * 100;
    }
    currentTimeText.textContent = formatTime(audio.currentTime);
  }
});

audio.addEventListener("durationchange", () => {
  if (Number.isFinite(audio.duration)) {
    durationText.textContent = formatTime(audio.duration);
  }
});

audio.addEventListener("error", () => {
  if (currentEpisode !== -1) {
    playerStatus.textContent = "Audio file not found. Check audio/episode-01.mp3.";
  }
  playButton.textContent = "▶";
  playButton.setAttribute("aria-label", "Play");
});

progress.addEventListener("input", () => {
  isSeeking = true;
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    const previewTime = (Number(progress.value) / 100) * audio.duration;
    currentTimeText.textContent = formatTime(previewTime);
  }
});

progress.addEventListener("change", () => {
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    audio.currentTime = (Number(progress.value) / 100) * audio.duration;
  }
  isSeeking = false;
});

function updateVolume() {
  const level = Number(volume.value);
  audio.volume = level;
  audio.muted = level === 0;
  volumeIcon.textContent = level === 0 ? "🔇" : level < 0.5 ? "🔉" : "🔊";
}

volume.addEventListener("input", updateVolume);
audio.volume = Number(volume.value);
updateVolume();

renderEpisodes();
