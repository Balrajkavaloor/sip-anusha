/**
 * Namma Kudla - Main Application JavaScript
 * Handles initialization, navigation, and common utilities
 */

// Application State
const App = {
  data: null,
  currentUser: null,
  currentRole: 'visitor',
  
  /**
   * Initialize the application
   */
  async init() {
    // Load seed data
    await this.loadData();
    
    // Load user session
    this.loadUserSession();
    
    // Initialize navigation
    this.initNavigation();
    
    // Initialize common features
    this.initCommonFeatures();
    
    // Initialize page-specific features
    this.initPageFeatures();
  },
  
  /**
   * Load data from seed.json or localStorage
   */
  async loadData() {
    try {
      // Try to load from localStorage first
      const storedData = localStorage.getItem('nammaKudlaData');
      
      if (storedData) {
        this.data = JSON.parse(storedData);
      } else {
        // Load from seed.json
        const response = await fetch('./data/seed.json');
        if (!response.ok) throw new Error('Failed to load data');
        this.data = await response.json();
        // Store in localStorage
        localStorage.setItem('nammaKudlaData', JSON.stringify(this.data));
      }
    } catch (error) {
      console.error('Error loading data:', error);
      // Fallback to empty data structure
      this.data = {
        posts: [],
        guides: [],
        destinations: [],
        comments: [],
        categories: [],
        travelStories: []
      };
    }
  },
  
  /**
   * Save data to localStorage
   */
  saveData() {
    localStorage.setItem('nammaKudlaData', JSON.stringify(this.data));
  },
  
  /**
   * Load user session from localStorage
   */
  loadUserSession() {
    const userSession = localStorage.getItem('nammaKudlaUser');
    if (userSession) {
      const session = JSON.parse(userSession);
      this.currentUser = session.user;
      this.currentRole = session.role;
      this.updateUIForUser();
    }
  },
  
  /**
   * Update UI based on user role
   */
  updateUIForUser() {
    // Show/hide role-specific elements
    const createPostBtn = document.getElementById('create-post-btn');
    const dashboardLink = document.getElementById('dashboard-link');
    const loginBtn = document.getElementById('login-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const userInfo = document.getElementById('user-info');
    
    if (this.currentRole === 'blogger' || this.currentRole === 'admin') {
      if (createPostBtn) createPostBtn.style.display = 'inline-block';
    }
    
    if (this.currentRole === 'admin') {
      if (dashboardLink) dashboardLink.style.display = 'block';
    }
    
    if (this.currentUser) {
      if (loginBtn) loginBtn.style.display = 'none';
      if (logoutBtn) logoutBtn.style.display = 'block';
      if (userInfo) {
        userInfo.textContent = `Welcome, ${this.currentUser.name}`;
        userInfo.style.display = 'block';
      }
    }
  },
  
  /**
   * Initialize navigation menu
   */
  initNavigation() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (navToggle && navMenu) {
      navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        navToggle.setAttribute('aria-expanded', 
          navMenu.classList.contains('active') ? 'true' : 'false'
        );
      });
      
      // Close menu when clicking outside
      document.addEventListener('click', (e) => {
        if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
          navMenu.classList.remove('active');
          navToggle.setAttribute('aria-expanded', 'false');
        }
      });
    }
  },
  
  /**
   * Initialize common features (newsletter, toast, etc.)
   */
  initCommonFeatures() {
    // Newsletter form
    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
      newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = newsletterForm.querySelector('input[type="email"]').value;
        this.subscribeNewsletter(email);
      });
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        this.logout();
      });
    }
  },
  
  /**
   * Initialize page-specific features
   */
  initPageFeatures() {
    const page = document.body.getAttribute('data-page');
    
    switch(page) {
      case 'home':
        this.initHomePage();
        break;
      case 'blog':
        if (window.Posts) Posts.init();
        break;
      case 'post':
        if (window.Posts) Posts.initPost();
        break;
      case 'destinations':
        if (window.Destinations) Destinations.init();
        break;
      case 'guide':
        if (window.Guides) Guides.initProfile();
        break;
      case 'dashboard':
        if (window.Dashboard) Dashboard.init();
        break;
      case 'contact':
        this.initContactForm();
        break;
    }
  },
  
  /**
   * Initialize home page features
   */
  initHomePage() {
    // Initialize carousel
    this.initCarousel();
    
    // Load featured posts
    this.loadFeaturedPosts();
    
    // Load recent posts
    this.loadRecentPosts();
    
    // Load popular destinations
    this.loadPopularDestinations();
    
    // Load popular categories
    this.loadPopularCategories();
  },
  
  /**
   * Initialize featured posts carousel
   */
  initCarousel() {
    const carousel = document.querySelector('.carousel');
    if (!carousel) return;
    
    const container = carousel.querySelector('.carousel-container');
    const items = carousel.querySelectorAll('.carousel-item');
    const prevBtn = carousel.querySelector('.carousel-nav.prev');
    const nextBtn = carousel.querySelector('.carousel-nav.next');
    const dots = carousel.querySelectorAll('.carousel-dot');
    
    if (!items.length) return;
    
    let currentIndex = 0;
    const totalItems = items.length;
    
    const updateCarousel = () => {
      container.style.transform = `translateX(-${currentIndex * 100}%)`;
      
      // Update dots
      dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentIndex);
      });
    };
    
    const nextSlide = () => {
      currentIndex = (currentIndex + 1) % totalItems;
      updateCarousel();
    };
    
    const prevSlide = () => {
      currentIndex = (currentIndex - 1 + totalItems) % totalItems;
      updateCarousel();
    };
    
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);
    
    // Auto-play carousel
    setInterval(nextSlide, 5000);
    
    // Initialize dots
    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        currentIndex = index;
        updateCarousel();
      });
    });
    
    updateCarousel();
  },
  
  /**
   * Load and display featured posts
   */
  loadFeaturedPosts() {
    const featuredPosts = this.data.posts.filter(post => post.featured);
    const carousel = document.querySelector('.carousel-container');
    
    if (carousel && featuredPosts.length) {
      carousel.innerHTML = featuredPosts.map(post => {
        const imageUrl = post.image || 'https://via.placeholder.com/1200x400/008080/ffffff?text=' + encodeURIComponent(post.title);
        return `
          <div class="carousel-item">
            <img src="${imageUrl}" alt="${post.title}" class="carousel-image" loading="lazy" onerror="this.onerror=null; this.src='https://via.placeholder.com/1200x400/008080/ffffff?text=' + encodeURIComponent('${post.title}'); this.classList.add('error');">
            <div class="carousel-content">
              <h2>${post.title}</h2>
              <p>${post.summary}</p>
              <a href="post.html?id=${post.id}" class="btn btn-outline">Read More</a>
            </div>
          </div>
        `;
      }).join('');
      
      // Add navigation dots
      const dotsContainer = document.querySelector('.carousel-dots');
      if (dotsContainer) {
        dotsContainer.innerHTML = featuredPosts.map((_, index) => 
          `<button class="carousel-dot ${index === 0 ? 'active' : ''}" aria-label="Go to slide ${index + 1}"></button>`
        ).join('');
      }
      
      // Re-initialize carousel after content is loaded
      setTimeout(() => this.initCarousel(), 100);
    }
  },
  
  /**
   * Load and display recent posts
   */
  loadRecentPosts() {
    const container = document.getElementById('recent-posts');
    if (!container) return;
    
    const recentPosts = this.data.posts
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 6);
    
    container.innerHTML = recentPosts.map(post => this.createPostCard(post)).join('');
  },
  
  /**
   * Load and display popular destinations
   */
  loadPopularDestinations() {
    const container = document.getElementById('popular-destinations');
    if (!container) return;
    
    container.innerHTML = this.data.destinations.map(dest => {
      const imageUrl = (dest.images && dest.images[0]) || 'https://via.placeholder.com/800x600/008080/ffffff?text=' + encodeURIComponent(dest.name);
      return `
        <div class="card">
          <img src="${imageUrl}" alt="${dest.name}" class="card-image" loading="lazy" onerror="this.onerror=null; this.src='https://via.placeholder.com/800x600/008080/ffffff?text=' + encodeURIComponent('${dest.name}'); this.classList.add('error');">
          <div class="card-content">
            <h3 class="card-title">${dest.name}</h3>
            <p>${dest.description.substring(0, 100)}...</p>
            <a href="destinations.html?slug=${dest.slug}" class="btn btn-primary">Explore</a>
          </div>
        </div>
      `;
    }).join('');
  },
  
  /**
   * Load and display popular categories
   */
  loadPopularCategories() {
    const container = document.getElementById('popular-categories');
    if (!container) return;
    
    const categories = this.data.categories || [];
    container.innerHTML = categories.map(cat => `
      <a href="blog.html?category=${encodeURIComponent(cat)}" class="tag" style="margin: var(--spacing-xs); font-size: 1rem; padding: var(--spacing-sm) var(--spacing-md);">
        ${cat}
      </a>
    `).join('');
  },
  
  /**
   * Create a post card HTML
   */
  createPostCard(post) {
    const imageUrl = post.image || 'https://via.placeholder.com/800x600/008080/ffffff?text=' + encodeURIComponent(post.title);
    return `
      <div class="card">
        <img src="${imageUrl}" alt="${post.title}" class="card-image" loading="lazy" onerror="this.onerror=null; this.src='https://via.placeholder.com/800x600/008080/ffffff?text=' + encodeURIComponent('${post.title}'); this.classList.add('error');">
        <div class="card-content">
          <h3 class="card-title">
            <a href="post.html?id=${post.id}">${post.title}</a>
          </h3>
          <div class="card-meta">
            <span>By ${post.author.name}</span>
            <span>•</span>
            <span>${this.formatDate(post.date)}</span>
            <span>•</span>
            <span>${post.readTime}</span>
          </div>
          <p>${post.summary}</p>
          <div class="card-tags">
            ${post.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
          </div>
          <a href="post.html?id=${post.id}" class="btn btn-primary mt-2">Read More</a>
        </div>
      </div>
    `;
  },
  
  /**
   * Initialize contact form
   */
  initContactForm() {
    const form = document.getElementById('contact-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);
        
        // Store message in localStorage (demo)
        const messages = JSON.parse(localStorage.getItem('contactMessages') || '[]');
        messages.push({
          ...data,
          date: new Date().toISOString()
        });
        localStorage.setItem('contactMessages', JSON.stringify(messages));
        
        this.showToast('Message sent successfully!', 'success');
        form.reset();
      });
    }
  },
  
  /**
   * Subscribe to newsletter
   */
  subscribeNewsletter(email) {
    const subscribers = JSON.parse(localStorage.getItem('newsletterSubscribers') || '[]');
    if (!subscribers.includes(email)) {
      subscribers.push(email);
      localStorage.setItem('newsletterSubscribers', JSON.stringify(subscribers));
      this.showToast('Successfully subscribed to newsletter!', 'success');
    } else {
      this.showToast('You are already subscribed!', 'error');
    }
  },
  
  /**
   * Show toast notification
   */
  showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toast.setAttribute('role', 'alert');
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'slideIn 0.3s ease reverse';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  },
  
  /**
   * Format date
   */
  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  },
  
  /**
   * Logout user
   */
  logout() {
    localStorage.removeItem('nammaKudlaUser');
    this.currentUser = null;
    this.currentRole = 'visitor';
    this.updateUIForUser();
    window.location.href = 'index.html';
  }
};

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => App.init());
} else {
  App.init();
}

// Export for use in other modules
window.App = App;

