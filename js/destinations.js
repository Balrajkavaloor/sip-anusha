/**
 * Destinations Module
 * Handles destination pages and maps
 */

const Destinations = {
  /**
   * Initialize destinations page
   */
  init() {
    // Wait for App.data to be available
    if (!window.App || !App.data) {
      setTimeout(() => this.init(), 100);
      return;
    }
    
    const urlParams = new URLSearchParams(window.location.search);
    const slug = urlParams.get('slug');
    
    if (slug) {
      // Hide destinations container when viewing single destination
      const container = document.getElementById('destinations-container');
      if (container) container.style.display = 'none';
      this.loadDestination(slug);
    } else {
      // Hide destination content when viewing all destinations
      const content = document.querySelector('.destination-content');
      if (content) content.style.display = 'none';
      this.loadAllDestinations();
    }
  },
  
  /**
   * Load all destinations
   */
  loadAllDestinations() {
    if (!window.App || !App.data) {
      console.error('App.data not available');
      return;
    }
    
    const container = document.getElementById('destinations-container');
    if (!container) {
      console.error('destinations-container not found');
      return;
    }
    
    if (!App.data.destinations || App.data.destinations.length === 0) {
      container.innerHTML = '<p>No destinations available.</p>';
      return;
    }
    
    container.innerHTML = App.data.destinations.map(dest => {
      const imageUrl = (dest.images && dest.images.length > 0 && dest.images[0]) 
        ? dest.images[0] 
        : 'https://via.placeholder.com/800x600/008080/ffffff?text=' + encodeURIComponent(dest.name || 'Destination');
      
      const destName = dest.name || 'Unknown Destination';
      const destDesc = dest.description || 'No description available';
      const bestTime = dest.bestTimeToVisit || 'Year round';
      
      return `
        <div class="card">
          <img src="${imageUrl}" alt="${destName}" class="card-image" loading="lazy" onerror="this.onerror=null; this.src='https://via.placeholder.com/800x600/008080/ffffff?text=' + encodeURIComponent('${destName}'); this.classList.add('error');">
          <div class="card-content">
            <h3 class="card-title">${destName}</h3>
            <p>${destDesc}</p>
            <div class="destination-meta">
              <p><strong>Best Time to Visit:</strong> ${bestTime}</p>
            </div>
            <a href="destinations.html?slug=${dest.slug}" class="btn btn-primary">Explore Destination</a>
          </div>
        </div>
      `;
    }).join('');
    
    // Show container
    container.style.display = 'grid';
  },
  
  /**
   * Load single destination
   */
  loadDestination(slug) {
    if (!window.App || !App.data) {
      console.error('App.data not available');
      return;
    }
    
    const destination = App.data.destinations.find(d => d.slug === slug);
    if (!destination) {
      const container = document.querySelector('.destination-content') || document.querySelector('.main-content');
      if (container) {
        container.innerHTML = '<div class="loading"><h2>Destination not found</h2></div>';
      }
      return;
    }
    
    // Load destination header
    const container = document.querySelector('.destination-content');
    if (!container) {
      console.error('destination-content container not found');
      return;
    }
    
    // Show container
    container.style.display = 'block';
    
    const destImages = (destination.images && destination.images.length > 0) 
      ? destination.images 
      : ['https://via.placeholder.com/800x600/008080/ffffff?text=' + encodeURIComponent(destination.name || 'Destination')];
    
    container.innerHTML = `
      <article>
        <header class="destination-header">
          <h1>${destination.name || 'Destination'}</h1>
          <div class="destination-gallery">
            ${destImages.map(img => {
              const imageUrl = img || 'https://via.placeholder.com/800x600/008080/ffffff?text=' + encodeURIComponent(destination.name || 'Destination');
              return `<img src="${imageUrl}" alt="${destination.name || 'Destination'}" class="gallery-image" loading="lazy" onerror="this.onerror=null; this.src='https://via.placeholder.com/800x600/008080/ffffff?text=' + encodeURIComponent('${destination.name || 'Destination'}'); this.classList.add('error');">`;
            }).join('')}
          </div>
        </header>
        <div class="destination-body">
          <p class="destination-intro">${destination.description}</p>
          
          <section class="destination-section">
            <h2>Best Time to Visit</h2>
            <p>${destination.bestTimeToVisit}</p>
          </section>
          
          <section class="destination-section">
            <h2>Local Tips</h2>
            <ul class="tips-list">
              ${destination.localTips.map(tip => `<li>${tip}</li>`).join('')}
            </ul>
          </section>
          
          <section class="destination-section">
            <h2>Must-See Spots</h2>
            <div id="destination-map"></div>
            <div class="must-see-spots">
              ${destination.mustSee.map(spot => `
                <div class="spot-card">
                  <h3>${spot.name}</h3>
                  <p>${spot.description}</p>
                </div>
              `).join('')}
            </div>
          </section>
        </div>
      </article>
    `;
    
    // Load map
    if (typeof L !== 'undefined') {
      this.loadDestinationMap(destination);
    }
    
    // Load related posts
    this.loadRelatedPosts(destination);
  },
  
  /**
   * Load destination map with points of interest
   */
  loadDestinationMap(destination) {
    const mapContainer = document.getElementById('destination-map');
    if (!mapContainer) return;
    
    const map = L.map('destination-map').setView(
      [destination.location.lat, destination.location.lng], 
      12
    );
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);
    
    // Add main location marker
    L.marker([destination.location.lat, destination.location.lng])
      .addTo(map)
      .bindPopup(`<strong>${destination.name}</strong>`)
      .openPopup();
    
    // Add must-see spots markers
    destination.mustSee.forEach(spot => {
      L.marker([spot.lat, spot.lng])
        .addTo(map)
        .bindPopup(`<strong>${spot.name}</strong><br>${spot.description}`);
    });
    
    // Fit map to show all markers
    if (destination.mustSee.length > 0) {
      const group = new L.featureGroup([
        L.marker([destination.location.lat, destination.location.lng]),
        ...destination.mustSee.map(spot => L.marker([spot.lat, spot.lng]))
      ]);
      map.fitBounds(group.getBounds().pad(0.1));
    }
  },
  
  /**
   * Load related posts
   */
  loadRelatedPosts(destination) {
    if (!window.App || !App.data) return;
    
    const relatedPosts = App.data.posts.filter(p => 
      destination.relatedPosts.includes(p.id)
    );
    
    const container = document.getElementById('related-posts');
    if (!container) return;
    
    if (relatedPosts.length === 0) {
      container.innerHTML = '<p>No related posts yet.</p>';
      return;
    }
    
    container.innerHTML = `
      <h2>Related Posts</h2>
      <div class="grid grid-3">
        ${relatedPosts.map(post => App.createPostCard(post)).join('')}
      </div>
    `;
  }
};

window.Destinations = Destinations;

