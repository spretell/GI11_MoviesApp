// index.js

// import express to create the web server
import express from "express";

// import dotenv to load environment variables from the .env file
import dotenv from "dotenv";

// import path to help work with file paths
import path from "path";

// import fileurltopath to safely recreate __dirname in esm
import { fileURLToPath } from "url";

// load environment variables into process.env
dotenv.config();

// create an express application
const app = express();

// set the port
const PORT = process.env.PORT || 3000;

// get the current file path
const __filename = fileURLToPath(import.meta.url);

// get the directory name
const __dirname = path.dirname(__filename);

// serve static files (css, js, images) from the public folder
app.use(express.static(path.join(__dirname, "public")));

// allow express to read json data from requests
app.use(express.json());

// create a reusable function to fetch data from tmdb
async function tmdbGet(endpoint, params = {}) {
  // get the tmdb api key from environment variables
  const apiKey = process.env.TMDB_API_KEY;

  // if the api key is missing , stop the app and show an error
  if (!apiKey) {
    throw new Error("missing tmdb_api_key in environment variables");
  }

  // build the full tmdb api url
  const url = new URL(`https://api.themoviedb.org/3${endpoint}`);

  // attach the api key to the request
  url.searchParams.set("api_key", apiKey);

  // add any optional query parameters
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  // make the request to tmdb
  const response = await fetch(url);

  // if tmdb responds with an error , throw it
  if (!response.ok) {
    const text = await response.text();
    const error = new Error(`tmdb error ${response.status}: ${text}`);
    error.status = response.status;
    throw error;
  }

  // return the parsed json data
  return response.json();
}

// serve the home page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

// serve the about page
app.get("/about", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "about.html"));
});

// search for movies by title
app.get("/api/search", async (req, res) => {
  try {
    // read the search query from the url
    const q = (req.query.q || "").toString().trim();

    // if no search term is provided , return an error
    if (!q) {
      return res.status(400).json({ error: "missing query parameter: q" });
    }

    // fetch search results from tmdb
    const data = await tmdbGet("/search/movie", {
      query: q,
      include_adult: false,
      language: "en-US",
      page: 1,
    });

    // simplify the movie data for the frontend
    const results = (data.results || []).slice(0, 20).map((movie) => ({
      id: movie.id,
      title: movie.title,
      year: movie.release_date ? movie.release_date.slice(0, 4) : "—",
      rating:
        typeof movie.vote_average === "number" ? movie.vote_average : null,
      release_date: movie.release_date,
      poster_path: movie.poster_path,
      backdrop_path: movie.backdrop_path,
    }));

    // send the results to the client
    res.json({ results });
  } catch (err) {
    // handle any errors
    res.status(err.status || 500).json({ error: err.message });
  }
});

// get similar movies based on a movie id
app.get("/api/similar/:id", async (req, res) => {
  try {
    // get the movie id from the url
    const id = req.params.id;

    // fetch similar movies from tmdb
    const data = await tmdbGet(`/movie/${id}/similar`, {
      language: "en-US",
      page: 1,
    });

    // format the response data
    const results = (data.results || []).slice(0, 20).map((movie) => ({
      id: movie.id,
      title: movie.title,
      year: movie.release_date ? movie.release_date.slice(0, 4) : "—",
      rating:
        typeof movie.vote_average === "number" ? movie.vote_average : null,
      release_date: movie.release_date,
      poster_path: movie.poster_path,
      backdrop_path: movie.backdrop_path,
    }));

    // send similar movies to the client
    res.json({ results });
  } catch (err) {
    // handle errors
    res.status(err.status || 500).json({ error: err.message });
  }
});

// get full movie details for a specific movie
app.get("/api/details/:id", async (req, res) => {
  try {
    // get the movie id from the url
    const id = req.params.id;

    // fetch movie details from tmdb
    const data = await tmdbGet(`/movie/${id}`, {
      language: "en-US",
    });

    // send only the needed movie details
    res.json({
      id: data.id,
      title: data.title,
      tagline: data.tagline,
      overview: data.overview,
      release_date: data.release_date,
      runtime: data.runtime,
      vote_average: data.vote_average,
      vote_count: data.vote_count,
      popularity: data.popularity,
      status: data.status,
      original_language: data.original_language,
      homepage: data.homepage,
      genres: (data.genres || []).map((g) => g.name),
      poster_path: data.poster_path,
      backdrop_path: data.backdrop_path,
    });
  } catch (err) {
    // handle errors
    res.status(err.status || 500).json({ error: err.message });
  }
});

// get movie credits
app.get("/api/credits/:id", async (req, res) => {
  try {
    // get the movie id from the url
    const id = req.params.id;

    // fetch movie credits from tmdb
    const data = await tmdbGet(`/movie/${id}/credits`, {
      language: "en-US",
    });

    // get the crew list
    const crew = data.crew || [];

    // find the director
    const director =
      crew.find((person) => person.job === "Director")?.name || null;

    // define which jobs count as writers
    const writerJobs = new Set(["Writer", "Screenplay", "Story"]);

    // extract writer names
    const writers = crew
      .filter((person) => writerJobs.has(person.job))
      .map((person) => person.name);

    // remove duplicate writers and limit to three
    const uniqueWriters = [...new Set(writers)].slice(0, 3);

    // send the credits to the client
    res.json({ director, writers: uniqueWriters });
  } catch (err) {
    // handle errors
    res.status(err.status || 500).json({ error: err.message });
  }
});

// simple health check route to confirm server is running
app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

// start the server and listen for requests
app.listen(PORT, () => {
  console.log(`server running at http://localhost:${PORT}`);
});
