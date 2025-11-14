/**
 * Search Module
 * Handles search functionality and filters
 */

const Search = {
  /**
   * Initialize search
   */
  init() {
    this.initSearchInput();
    this.initURLFilters();
  },
  
  /**
   * Initialize search input with autocomplete
   */
  initSearchInput() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;
    
    let searchTimeout;
    
    searchInput.addEventListener('input', (e) => {
      clearTimeout(searchTimeout);
      const query = e.target.value.trim();
      
      if (query.length < 2) {
        this.hideSuggestions();
        return;
      }
      
      searchTimeout = setTimeout(() => {
        this.showSuggestions(query);
      }, 300);
    });
    
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.performSearch(searchInput.value);
      }
    });
    
    // Close suggestions on outside click
    document.addEventListener('click', (e) => {
      if (!searchInput.contains(e.target)) {
        this.hideSuggestions();
      }
    });
  },
  
  /**
   * Show search suggestions
   */
  showSuggestions(query) {
    if (!window.App || !App.data) return;
    
    const suggestions = this.getSuggestions(query);
    const container = document.getElementById('search-suggestions');
    
    if (!container) {
      // Create suggestions container
      const searchContainer = document.getElementById('search-input').parentElement;
      const suggestionsDiv = document.createElement('div');
      suggestionsDiv.id = 'search-suggestions';
      suggestionsDiv.className = 'search-suggestions';
      searchContainer.appendChild(suggestionsDiv);
    }
    
    const suggestionsDiv = document.getElementById('search-suggestions');
    
    if (suggestions.length === 0) {
      suggestionsDiv.innerHTML = '<div class="suggestion-item">No results found</div>';
    } else {
      suggestionsDiv.innerHTML = suggestions.map(item => `
        <div class="suggestion-item" data-type="${item.type}" data-id="${item.id}">
          <strong>${item.title}</strong>
          <small>${item.type}</small>
        </div>
      `).join('');
      
      // Add click handlers
      suggestionsDiv.querySelectorAll('.suggestion-item').forEach(item => {
        item.addEventListener('click', () => {
          const type = item.getAttribute('data-type');
          const id = item.getAttribute('data-id');
          this.navigateToResult(type, id);
        });
      });
    }
    
    suggestionsDiv.style.display = 'block';
  },
  
  /**
   * Hide search suggestions
   */
  hideSuggestions() {
    const container = document.getElementById('search-suggestions');
    if (container) {
      container.style.display = 'none';
    }
  },
  
  /**
   * Get search suggestions
   */
  getSuggestions(query) {
    if (!window.App || !App.data) return [];
    
    const lowerQuery = query.toLowerCase();
    const suggestions = [];
    
    // Search posts
    App.data.posts.forEach(post => {
      if (
        post.title.toLowerCase().includes(lowerQuery) ||
        post.summary.toLowerCase().includes(lowerQuery) ||
        post.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
      ) {
        suggestions.push({
          type: 'Post',
          id: post.id,
          title: post.title
        });
      }
    });
    
    // Search destinations
    App.data.destinations.forEach(dest => {
      if (
        dest.name.toLowerCase().includes(lowerQuery) ||
        dest.description.toLowerCase().includes(lowerQuery)
      ) {
        suggestions.push({
          type: 'Destination',
          id: dest.id,
          title: dest.name
        });
      }
    });
    
    // Search guides
    App.data.guides.forEach(guide => {
      if (
        guide.name.toLowerCase().includes(lowerQuery) ||
        guide.bio.toLowerCase().includes(lowerQuery)
      ) {
        suggestions.push({
          type: 'Guide',
          id: guide.id,
          title: guide.name
        });
      }
    });
    
    return suggestions.slice(0, 5);
  },
  
  /**
   * Perform full search
   */
  performSearch(query) {
    if (!window.App || !App.data) return;
    
    const results = {
      posts: [],
      destinations: [],
      guides: []
    };
    
    const lowerQuery = query.toLowerCase();
    
    // Search posts
    results.posts = App.data.posts.filter(post =>
      post.title.toLowerCase().includes(lowerQuery) ||
      post.summary.toLowerCase().includes(lowerQuery) ||
      post.content.toLowerCase().includes(lowerQuery) ||
      post.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
    
    // Search destinations
    results.destinations = App.data.destinations.filter(dest =>
      dest.name.toLowerCase().includes(lowerQuery) ||
      dest.description.toLowerCase().includes(lowerQuery)
    );
    
    // Search guides
    results.guides = App.data.guides.filter(guide =>
      guide.name.toLowerCase().includes(lowerQuery) ||
      guide.bio.toLowerCase().includes(lowerQuery) ||
      guide.expertise.some(exp => exp.toLowerCase().includes(lowerQuery))
    );
    
    this.displaySearchResults(results, query);
  },
  
  /**
   * Display search results
   */
  displaySearchResults(results, query) {
    const container = document.getElementById('search-results');
    if (!container) return;
    
    const totalResults = results.posts.length + results.destinations.length + results.guides.length;
    
    if (totalResults === 0) {
      container.innerHTML = `
        <div class="text-center">
          <h2>No results found for "${query}"</h2>
          <p>Try different keywords or browse our categories.</p>
        </div>
      `;
      return;
    }
    
    let html = `<h2>Search Results for "${query}" (${totalResults} found)</h2>`;
    
    if (results.posts.length > 0) {
      html += `
        <section>
          <h3>Posts (${results.posts.length})</h3>
          <div class="grid grid-3">
            ${results.posts.map(post => App.createPostCard(post)).join('')}
          </div>
        </section>
      `;
    }
    
    if (results.destinations.length > 0) {
      html += `
        <section>
          <h3>Destinations (${results.destinations.length})</h3>
          <div class="grid grid-3">
            ${results.destinations.map(dest => `
              <div class="card">
                <img src="${(dest.images && dest.images[0]) || 'https://via.placeholder.com/800x600/008080/ffffff?text=' + encodeURIComponent(dest.name)}" alt="${dest.name}" class="card-image" loading="lazy" onerror="this.onerror=null; this.src='https://via.placeholder.com/800x600/008080/ffffff?text=' + encodeURIComponent('${dest.name}'); this.classList.add('error');">
                <div class="card-content">
                  <h3 class="card-title">${dest.name}</h3>
                  <p>${dest.description.substring(0, 100)}...</p>
                  <a href="destinations.html?slug=${dest.slug}" class="btn btn-primary">Explore</a>
                </div>
              </div>
            `).join('')}
          </div>
        </section>
      `;
    }
    
    if (results.guides.length > 0) {
      html += `
        <section>
          <h3>Guides (${results.guides.length})</h3>
          <div class="grid grid-3">
            ${results.guides.map(guide => `
              <div class="card">
                <img src="${guide.avatar || 'https://via.placeholder.com/400x300/008080/ffffff?text=' + encodeURIComponent(guide.name)}" alt="${guide.name}" class="card-image" loading="lazy" onerror="this.onerror=null; this.src='https://via.placeholder.com/400x300/008080/ffffff?text=' + encodeURIComponent('${guide.name}'); this.classList.add('error');">
                <div class="card-content">
                  <h3 class="card-title">${guide.name}</h3>
                  <p>${guide.bio.substring(0, 100)}...</p>
                  <a href="guide-profile.html?id=${guide.id}" class="btn btn-primary">View Profile</a>
                </div>
              </div>
            `).join('')}
          </div>
        </section>
      `;
    }
    
    container.innerHTML = html;
  },
  
  /**
   * Navigate to search result
   */
  navigateToResult(type, id) {
    this.hideSuggestions();
    
    switch(type) {
      case 'Post':
        window.location.href = `post.html?id=${id}`;
        break;
      case 'Destination':
        const dest = App.data.destinations.find(d => d.id === parseInt(id));
        if (dest) {
          window.location.href = `destinations.html?slug=${dest.slug}`;
        }
        break;
      case 'Guide':
        window.location.href = `guide-profile.html?id=${id}`;
        break;
    }
  },
  
  /**
   * Initialize URL-based filters
   */
  initURLFilters() {
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    const tag = urlParams.get('tag');
    const search = urlParams.get('search');
    
    if (category && window.Posts) {
      Posts.filterPosts(category);
      const filter = document.getElementById('category-filter');
      if (filter) filter.value = category;
    }
    
    if (tag && window.Posts) {
      Posts.filterPosts(null, tag);
      const filter = document.getElementById('tag-filter');
      if (filter) filter.value = tag;
    }
    
    if (search) {
      const searchInput = document.getElementById('search-input');
      if (searchInput) {
        searchInput.value = search;
        this.performSearch(search);
      }
    }
  }
};

window.Search = Search;

