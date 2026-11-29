// Estrutura de dados em memória (sem banco de dados), seguindo a especificação do Escutify.
// Este arquivo é compartilhado entre todas as partes do trio.

const albums = [
  {
    id: 1,
    title: "Random Access Memories",
    artist: "Daft Punk",
    genre: "Eletrônica",
    releaseYear: 2013,
    image: "/images/random-access-memories.jpg",
    createdAt: new Date("2026-01-10T10:00:00")
  },
  {
    id: 2,
    title: "After Hours",
    artist: "The Weeknd",
    genre: "Synth-Pop",
    releaseYear: 2020,
    image: "/images/after-hours.jpg",
    createdAt: new Date("2026-01-11T12:00:00")
  },
  {
    id: 3,
    title: "Sobrevivendo no Inferno",
    artist: "Racionais MC's",
    genre: "Rap",
    releaseYear: 1997,
    image: "/images/sobrevivendo-no-inferno.jpg",
    createdAt: new Date("2026-01-12T15:30:00")
  }
];

const songs = [
  {
    id: 1,
    title: "Get Lucky",
    artist: "Daft Punk",
    albumId: 1,
    genre: "Disco",
    duration: 369,
    audio: "/audio/get-lucky.mp3",
    image: "/images/get-lucky.jpg",
    rating: 9.5,
    evaluations: [
      {
        id: 1,
        score: 10,
        comment: "Essa música é incrível!",
        createdAt: new Date("2026-01-10T11:00:00")
      },
      {
        id: 2,
        score: 9,
        comment: "Groove marcante do começo ao fim.",
        createdAt: new Date("2026-01-10T14:20:00")
      }
    ],
    createdAt: new Date("2026-01-10T10:05:00")
  },
  {
    id: 2,
    title: "Instant Crush",
    artist: "Daft Punk",
    albumId: 1,
    genre: "Eletrônica",
    duration: 337,
    audio: "/audio/instant-crush.mp3",
    image: "/images/instant-crush.jpg",
    rating: 9.2,
    evaluations: [
      {
        id: 1,
        score: 9.2,
        comment: "Vocal e sintetizadores perfeitos.",
        createdAt: new Date("2026-01-10T16:00:00")
      }
    ],
    createdAt: new Date("2026-01-10T10:10:00")
  },
  {
    id: 3,
    title: "Blinding Lights",
    artist: "The Weeknd",
    albumId: 2,
    genre: "Synth-Pop",
    duration: 200,
    audio: "/audio/blinding-lights.mp3",
    image: "/images/blinding-lights.jpg",
    rating: 9.0,
    evaluations: [
      {
        id: 1,
        score: 9,
        comment: "Clássico moderno dos anos 80.",
        createdAt: new Date("2026-01-11T13:00:00")
      }
    ],
    createdAt: new Date("2026-01-11T12:15:00")
  },
  {
    id: 4,
    title: "Save Your Tears",
    artist: "The Weeknd",
    albumId: 2,
    genre: "Pop",
    duration: 215,
    audio: "/audio/save-your-tears.mp3",
    image: "/images/save-your-tears.jpg",
    rating: 8.7,
    evaluations: [],
    createdAt: new Date("2026-01-11T12:20:00")
  },
  {
    id: 5,
    title: "Diário de um Detento",
    artist: "Racionais MC's",
    albumId: 3,
    genre: "Rap",
    duration: 451,
    audio: "/audio/diario-de-um-detento.mp3",
    image: "/images/diario-de-um-detento.jpg",
    rating: 9.8,
    evaluations: [
      {
        id: 1,
        score: 9.8,
        comment: "Letra histórica e impactante.",
        createdAt: new Date("2026-01-12T16:00:00")
      }
    ],
    createdAt: new Date("2026-01-12T15:35:00")
  }
];

function getAlbums() {
  return albums;
}

function getSongs() {
  return songs;
}

function getAlbumById(id) {
  return albums.find((album) => album.id === Number(id)) || null;
}

function getSongById(id) {
  return songs.find((song) => song.id === Number(id)) || null;
}

function getSongsByAlbumId(albumId) {
  return songs.filter((song) => song.albumId === Number(albumId));
}

function formatDuration(seconds) {
  const total = Number(seconds) || 0;
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function calculateAverageRating(evaluations = []) {
  if (!evaluations.length) return 0;
  const sum = evaluations.reduce((acc, item) => acc + Number(item.score || 0), 0);
  return Number((sum / evaluations.length).toFixed(1));
}

function getNextAlbumId() {
  return albums.length ? Math.max(...albums.map((a) => a.id)) + 1 : 1;
}

function getNextSongId() {
  return songs.length ? Math.max(...songs.map((s) => s.id)) + 1 : 1;
}

window.EscutifyData = {
  albums,
  songs,
  getAlbums,
  getSongs,
  getAlbumById,
  getSongById,
  getSongsByAlbumId,
  formatDuration,
  calculateAverageRating,
  getNextAlbumId,
  getNextSongId
};
