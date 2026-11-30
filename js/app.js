// Get elements
const songsContainer = document.getElementById("songsContainer");
const emptyCollection = document.getElementById("emptyCollection");

// Display songs
function displaySongs(songList) {
  songsContainer.innerHTML = "";

  if (songList.length === 0) {
    emptyCollection.hidden = false;
    return;
  }

  emptyCollection.hidden = true;

  songList.forEach(song => {
    const card = document.createElement("article");
    card.className = "song-card";

    card.innerHTML = `
      <h3>${song.title}</h3>
      <p>${song.artist}</p>
      <p>${song.genre}</p>
      <p>${formatDuration(song.duration)}</p>
      <button class="add-btn" data-id="${song.id}">Add to Playlist</button>
    `;

    songsContainer.appendChild(card);
  });
}

// Helper function to format duration (seconds to mm:ss)
function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

// Show all songs when the page loads
displaySongs(songs);

// Get control elements
const searchInput = document.getElementById("searchInput");
const genreFilter = document.getElementById("genreFilter");
const sortSelect = document.getElementById("sortSelect");

// Fill genre dropdown with unique genres
function populateGenreFilter() {
  const genres = [...new Set(songs.map(song => song.genre))];
  genres.sort();

  genres.forEach(genre => {
    const option = document.createElement("option");
    option.value = genre;
    option.textContent = genre;
    genreFilter.appendChild(option);
  });
}

// Apply search, filter, and sort
function updateSongList() {
  let filtered = [...songs];

  // Search by title or artist
  const searchTerm = searchInput.value.toLowerCase();
  if (searchTerm) {
    filtered = filtered.filter(song =>
      song.title.toLowerCase().includes(searchTerm) ||
      song.artist.toLowerCase().includes(searchTerm)
    );
  }

  // Filter by genre
  const selectedGenre = genreFilter.value;
  if (selectedGenre !== "all") {
    filtered = filtered.filter(song => song.genre === selectedGenre);
  }

  // Sort
  const sortBy = sortSelect.value;
  filtered.sort((a, b) => {
    if (sortBy === "title") return a.title.localeCompare(b.title);
    if (sortBy === "artist") return a.artist.localeCompare(b.artist);
    if (sortBy === "duration") return a.duration - b.duration;
    return 0;
  });

  displaySongs(filtered);
}

// Event listeners
searchInput.addEventListener("input", updateSongList);
genreFilter.addEventListener("change", updateSongList);
sortSelect.addEventListener("change", updateSongList);

// Initialize
populateGenreFilter();
updateSongList();

// Playlist elements
const playlistContainer = document.getElementById("playlistContainer");
const emptyPlaylist = document.getElementById("emptyPlaylist");
const totalDurationEl = document.getElementById("totalDuration");

// Load playlist from localStorage or start empty
let myPlaylist = JSON.parse(localStorage.getItem("myPlaylist")) || [];

// Save playlist to localStorage
function savePlaylist() {
  localStorage.setItem("myPlaylist", JSON.stringify(myPlaylist));
}

// Display the playlist
function displayPlaylist() {
  playlistContainer.innerHTML = "";

  if (myPlaylist.length === 0) {
    emptyPlaylist.hidden = false;
    totalDurationEl.textContent = "Total duration: 0:00";
    return;
  }

  emptyPlaylist.hidden = true;

  let totalSeconds = 0;

  myPlaylist.forEach(song => {
    totalSeconds += song.duration;

    const item = document.createElement("div");
    item.className = "playlist-item";

    item.innerHTML = `
      <div>
        <strong>${song.title}</strong> – ${song.artist}
        <br><small>${formatDuration(song.duration)}</small>
      </div>
      <button class="remove-btn" data-id="${song.id}">Remove</button>
    `;

    playlistContainer.appendChild(item);
  });

  totalDurationEl.textContent = `Total duration: ${formatDuration(totalSeconds)}`;
}

// Add song to playlist
function addToPlaylist(songId) {
  const song = songs.find(s => s.id === songId);
  if (!song) return;

  // Prevent duplicates
  if (myPlaylist.some(s => s.id === songId)) {
    alert("This song is already in your playlist.");
    return;
  }

  myPlaylist.push(song);
  savePlaylist();
  displayPlaylist();
}

// Remove song from playlist
function removeFromPlaylist(songId) {
  myPlaylist = myPlaylist.filter(s => s.id !== songId);
  savePlaylist();
  displayPlaylist();
}

// Event listeners for add and remove buttons
songsContainer.addEventListener("click", (e) => {
  if (e.target.classList.contains("add-btn")) {
    const songId = Number(e.target.dataset.id);
    addToPlaylist(songId);
  }
});

playlistContainer.addEventListener("click", (e) => {
  if (e.target.classList.contains("remove-btn")) {
    const songId = Number(e.target.dataset.id);
    removeFromPlaylist(songId);
  }
});

// Show playlist on load
displayPlaylist();