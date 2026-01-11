// public/client.js

document.addEventListener("DOMContentLoaded", () => {
  // get the search form element
  const searchForm = document.getElementById("searchForm");
  // get the search input element
  const queryInput = document.getElementById("query");

  // get the hero section element
  const hero = document.getElementById("hero");
  // get the hero title element
  const heroTitle = document.getElementById("heroTitle");
  // get the hero tagline element
  const heroTagline = document.getElementById("heroTagline");

  // get the poster image element
  const posterImg = document.getElementById("poster");
  // get the movie title element
  const movieTitleEl = document.getElementById("movieTitle");
  // get the movie meta element
  const movieMetaEl = document.getElementById("movieMeta");
  // get the movie overview element
  const movieOverviewEl = document.getElementById("movieOverview");
  // get the homepage link element
  const homepageLink = document.getElementById("homepageLink");

  // get the star container element
  const movieStarsEl = document.getElementById("movieStars");

  // get the bullets list element
  const movieBulletsEl = document.getElementById("movieBullets");
  // get the director text element
  const directorNameEl = document.getElementById("directorName");
  // get the writers text element
  const writerNamesEl = document.getElementById("writerNames");

  // get the rating stat element
  const statRatingEl = document.getElementById("statRating");
  // get the runtime stat element
  const statRuntimeEl = document.getElementById("statRuntime");
  // get the language stat element
  const statLangEl = document.getElementById("statLang");
  // get the release stat element
  const statReleaseEl = document.getElementById("statRelease");
  // get the year element if it exists
  const movieYearEl = document.getElementById("movieYear");

  // get the related section title element
  const relatedTitleEl = document.getElementById("relatedTitle");
  // get the related movies container element
  const relatedListEl = document.getElementById("relatedList");
  // get the left scroll button element
  const relLeftBtn = document.getElementById("relLeft");
  // get the right scroll button element
  const relRightBtn = document.getElementById("relRight");

  // get the footer year element
  const yearEl = document.getElementById("year");
  // set the current year in the footer if the element exists
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // get the hamburger button
  const hamburger = document.querySelector(".hamburger");
  // get the side menu element
  const sideMenu = document.getElementById("sideMenu");
  // get the close menu button
  const closeMenu = document.getElementById("closeMenu");
  // get the dark overlay element
  const menuOverlay = document.getElementById("menuOverlay");

  // open the side menu
  function openMenu() {
    // stop if the menu elements do not exist on this page
    if (!sideMenu || !menuOverlay) return;
    // add the open class to slide in the menu
    sideMenu.classList.add("open");
    // show the overlay behind the menu
    menuOverlay.classList.add("show");
    // prevent scrolling while menu is open
    document.body.style.overflow = "hidden";
  }

  // close the side menu
  function closeMenuFn() {
    // stop if the menu elements do not exist on this page
    if (!sideMenu || !menuOverlay) return;
    // remove the open class to hide the menu
    sideMenu.classList.remove("open");
    // hide the overlay
    menuOverlay.classList.remove("show");
    // restore scrolling
    document.body.style.overflow = "";
  }

  // open the menu when hamburger is clicked
  hamburger?.addEventListener("click", openMenu);
  // close the menu when close button is clicked
  closeMenu?.addEventListener("click", closeMenuFn);
  // close the menu when overlay is clicked
  menuOverlay?.addEventListener("click", closeMenuFn);

  // close the menu when escape key is pressed
  document.addEventListener("keydown", (e) => {
    // only run if escape was pressed
    if (e.key !== "Escape") return;
    // close the menu
    closeMenuFn();
  });

  // build a tmdb poster image url
  const posterUrl = (path, size = "w342") =>
    path ? `https://image.tmdb.org/t/p/${size}${path}` : "";

  // build a tmdb backdrop image url
  const backdropUrl = (path, size = "w1280") =>
    path ? `https://image.tmdb.org/t/p/${size}${path}` : "";

  // safely set text on an element
  const setText = (el, text) => el && (el.textContent = text ?? "");

  // safely clear html inside an element
  const clearEl = (el) => el && (el.innerHTML = "");

  // convert minutes into hours and minutes
  const formatRuntime = (mins) => {
    // return a dash if runtime is missing
    if (mins === null || mins === undefined) return "—";
    // compute hours
    const h = Math.floor(mins / 60);
    // compute remaining minutes
    const m = mins % 60;
    // return formatted string
    return h ? `${h}h ${m}m` : `${m}m`;
  };

  // format tmdb vote average as x.x/10
  const formatRating10 = (v) =>
    typeof v === "number" ? `${v.toFixed(1)}/10` : "—";

  // set the hero background image
  const setHeroBackground = (backdropPath) => {
    // stop if hero does not exist on this page
    if (!hero) return;
    // compute the image url
    const url = backdropUrl(backdropPath);
    // set the background image
    hero.style.backgroundImage = url ? `url("${url}")` : "";
  };

  // draw star icons based on vote average
  function renderStars(voteAverage) {
    // stop if the stars element does not exist on this page
    if (!movieStarsEl) return;

    // clear existing stars
    movieStarsEl.innerHTML = "";

    // stop if vote average is missing
    if (typeof voteAverage !== "number") return;

    // convert 10-point rating to 5 stars
    const stars = Math.round(voteAverage / 2);

    // create 5 stars total
    for (let i = 1; i <= 5; i++) {
      // create the icon
      const star = document.createElement("i");
      // set filled vs empty style
      star.className =
        i <= stars ? "fa-solid fa-star" : "fa-regular fa-star star-empty";
      // add the icon to the container
      movieStarsEl.appendChild(star);
    }
  }

  // render the bullet list under the plot
  function renderBullets(details) {
    // stop if bullets element does not exist
    if (!movieBulletsEl) return;

    // read status
    const status = details.status || "—";
    // read vote count
    const votes =
      typeof details.vote_count === "number"
        ? details.vote_count.toLocaleString()
        : "—";
    // read popularity
    const popularity =
      typeof details.popularity === "number"
        ? details.popularity.toFixed(0)
        : "—";

    // render the bullets html
    movieBulletsEl.innerHTML = `
      <li><strong>Status:</strong> ${status}</li>
      <li><strong>Votes:</strong> ${votes}</li>
      <li><strong>Popularity:</strong> ${popularity}</li>
    `;
  }

  // render director and writers in the credits panel
  function renderCredits(credits) {
    // set director name if element exists
    if (directorNameEl) directorNameEl.textContent = credits?.director || "—";

    // set writers names if element exists
    if (writerNamesEl) {
      // read writer array
      const writers = credits?.writers || [];
      // show writers or dash
      writerNamesEl.textContent = writers.length ? writers.join(", ") : "—";
    }
  }

  // call the search api route
  async function apiSearch(q) {
    // request the api
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
    // parse json
    const data = await res.json();
    // throw an error if request failed
    if (!res.ok) throw new Error(data.error || "search failed");
    // return results
    return data.results || [];
  }

  // call the details api route
  async function apiDetails(id) {
    // request the api
    const res = await fetch(`/api/details/${encodeURIComponent(id)}`);
    // parse json
    const data = await res.json();
    // throw an error if request failed
    if (!res.ok) throw new Error(data.error || "details failed");
    // return details
    return data;
  }

  // call the similar api route
  async function apiSimilar(id) {
    // request the api
    const res = await fetch(`/api/similar/${encodeURIComponent(id)}`);
    // parse json
    const data = await res.json();
    // throw an error if request failed
    if (!res.ok) throw new Error(data.error || "similar failed");
    // return results
    return data.results || [];
  }

  // call the credits api route
  async function apiCredits(id) {
    // request the api
    const res = await fetch(`/api/credits/${encodeURIComponent(id)}`);
    // parse json
    const data = await res.json();
    // throw an error if request failed
    if (!res.ok) throw new Error(data.error || "credits failed");
    // return credits
    return data;
  }

  // update the movie profile section
  function renderProfile(details) {
    // set poster image if the element exists
    if (posterImg) {
      posterImg.src = posterUrl(details.poster_path, "w500") || "";
      posterImg.alt = details.title || "";
    }

    // set hero background
    setHeroBackground(details.backdrop_path);

    // set main title
    setText(movieTitleEl, details.title || "—");
    // set hero title
    setText(heroTitle, details.title || "FlixTwin");
    // set hero tagline
    setText(heroTagline, details.tagline || "");

    // compute the release year
    const year = details.release_date?.slice(0, 4) || "—";
    // compute the runtime
    const runtime = formatRuntime(details.runtime);
    // compute the genres string
    const genres = (details.genres || []).join(", ") || "—";
    // set the meta line
    setText(movieMetaEl, `${year} • ${runtime} • ${genres}`);

    // set optional year element if it exists
    if (movieYearEl) movieYearEl.textContent = `(${year})`;

    // set overview text
    setText(movieOverviewEl, details.overview || "no overview available.");

    // render stars
    renderStars(details.vote_average);

    // set stat values (if elements exist)
    setText(statRatingEl, formatRating10(details.vote_average));
    setText(statRuntimeEl, runtime);
    setText(statLangEl, (details.original_language || "—").toUpperCase());
    setText(statReleaseEl, details.release_date || "—");

    // render bullets under plot
    renderBullets(details);

    // show or hide the homepage link
    if (homepageLink) {
      if (details.homepage) {
        homepageLink.href = details.homepage;
        homepageLink.style.display = "inline-block";
      } else {
        homepageLink.style.display = "none";
        homepageLink.href = "#";
      }
    }
  }

  // render the related movies row
  function renderRelated(movies, title = "") {
    // clear previous related cards
    clearEl(relatedListEl);

    // set the section title
    setText(relatedTitleEl, title ? `Related to ${title}` : "Related Movies");

    // show a message if no results
    if (!movies.length) {
      if (relatedListEl) relatedListEl.textContent = "No related movies found.";
      return;
    }

    // create a card for each related movie
    movies.slice(0, 20).forEach((m) => {
      // create the card element
      const card = document.createElement("div");
      // set the class for styling
      card.className = "relCard";

      // build the card html
      card.innerHTML = `
        <img src="${posterUrl(m.poster_path)}" alt="${m.title || ""}">
        <div class="relTitle">${m.title || "—"}</div>
        <div class="relMeta">
          ${m.release_date?.slice(0, 4) || "—"} • ⭐ ${
        typeof m.rating === "number" ? m.rating.toFixed(1) : "—"
      }/10
        </div>
      `;

      // when user clicks a related card , load that movie
      card.onclick = () => {
        // update the search input if it exists
        if (queryInput) queryInput.value = m.title || "";
        // load the new movie by id
        loadMovieById(m.id);
        // scroll to the top smoothly
        window.scrollTo({ top: 0, behavior: "smooth" });
      };

      // append the card to the related row
      relatedListEl?.appendChild(card);
    });
  }

  // create one observer used for all reveal animations
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  // observe all elements that should reveal on scroll
  function observeReveals() {
    document.querySelectorAll(".reveal-on-scroll").forEach((el) => {
      el.classList.remove("revealed");
      revealObserver.observe(el);
    });
  }

  // load a movie by tmdb id and then show details , credits , and similar
  async function loadMovieById(id) {
    // show loading text in hero
    setText(heroTitle, "Loading…");
    // clear the hero tagline
    setText(heroTagline, "");
    // show loading text in overview area
    setText(movieOverviewEl, "Loading movie details…");

    // clear bullets
    if (movieBulletsEl) movieBulletsEl.innerHTML = "";
    // reset director
    setText(directorNameEl, "—");
    // reset writers
    setText(writerNamesEl, "—");

    // clear related list
    clearEl(relatedListEl);

    // reset stats while loading
    setText(statRatingEl, "—");
    setText(statRuntimeEl, "—");
    setText(statLangEl, "—");
    setText(statReleaseEl, "—");
    if (movieYearEl) movieYearEl.textContent = "(—)";
    if (movieStarsEl) movieStarsEl.innerHTML = "";

    try {
      // fetch movie details
      const details = await apiDetails(id);
      // render details into the page
      renderProfile(details);
      // set up reveal observers after the dom updates
      observeReveals();

      // start fetching similar in parallel
      const similarPromise = apiSimilar(id);

      // start fetching credits in parallel (but do not crash if it fails)
      const creditsPromise = apiCredits(id).catch((err) => {
        console.warn("credits failed:", err.message);
        return { director: null, writers: [] };
      });

      // wait for both requests
      const [similar, credits] = await Promise.all([
        similarPromise,
        creditsPromise,
      ]);

      // render credits into the page
      renderCredits(credits);
      // render similar movies
      renderRelated(similar, details.title);
      // observe reveals again because credits text changed
      observeReveals();
    } catch (err) {
      // show an error title
      setText(heroTitle, "Something went wrong");
      // show the error message in the overview
      setText(movieOverviewEl, err.message);
    }
  }

  // search for a title , then load the first result
  async function handleSearch(q) {
    // show searching in hero
    setText(heroTitle, "Searching…");
    // clear hero tagline
    setText(heroTagline, "");
    // clear hero background while searching
    if (hero) hero.style.backgroundImage = "";

    try {
      // request matching movies
      const results = await apiSearch(q);

      // handle no results
      if (!results.length) {
        setText(heroTitle, "No results");
        setText(movieOverviewEl, "Try another title.");
        return;
      }

      // load the first movie result
      await loadMovieById(results[0].id);
    } catch (err) {
      // show a friendly error title
      setText(heroTitle, "Search failed");
      // show the error message in the overview
      setText(movieOverviewEl, err.message);
    }
  }

  // handle search form submit on every page
  searchForm?.addEventListener("submit", (e) => {
    // read the search query
    const q = queryInput?.value?.trim();
    // stop if user typed nothing
    if (!q) return;

    // check if we are on the home page
    const onHomePage =
      window.location.pathname === "/" ||
      window.location.pathname.endsWith("/index.html");

    // if not on home page , redirect to home with the query
    if (!onHomePage) {
      window.location.href = `/?q=${encodeURIComponent(q)}`;
      return;
    }

    // prevent the browser from reloading the page on home
    e.preventDefault();
    // run the in-page search
    handleSearch(q);
  });

  // scroll the related row left when button is clicked
  relLeftBtn?.addEventListener("click", () => {
    if (!relatedListEl) return;
    relatedListEl.scrollBy({ left: -420, behavior: "smooth" });
  });

  // scroll the related row right when button is clicked
  relRightBtn?.addEventListener("click", () => {
    if (!relatedListEl) return;
    relatedListEl.scrollBy({ left: 420, behavior: "smooth" });
  });

  // observe reveal elements on initial load (about page uses this)
  observeReveals();

  // read query string from the url
  const params = new URLSearchParams(window.location.search);
  // get the q param value
  const qParam = params.get("q");

  // check if we are on the home page
  const onHomePage =
    window.location.pathname === "/" ||
    window.location.pathname.endsWith("/index.html");

  // if on home and there is a query param , search that title
  if (onHomePage && qParam && qParam.trim()) {
    if (queryInput) queryInput.value = qParam.trim();
    handleSearch(qParam.trim());
  }

  // if on home and there is no query param , load the default movie
  if (onHomePage && (!qParam || !qParam.trim())) {
    handleSearch("Ponyo");
  }
});
