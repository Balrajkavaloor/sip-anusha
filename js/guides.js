/**
 * Guides Module
 * Handles guide profiles and guide-related functionality
 */

const Guides = {
  /**
   * Initialize guide profile page
   */
  initProfile() {
    const urlParams = new URLSearchParams(window.location.search);
    const guideId = parseInt(urlParams.get('id'));
    
    if (guideId) {
      this.loadGuide(guideId);
    }
    
    this.initContactForm();
  },
  
  /**
   * Load guide profile
   */
  loadGuide(guideId) {
    if (!window.App || !App.data) return;
    
    const guide = App.data.guides.find(g => g.id === guideId);
    if (!guide) {
      document.querySelector('.main-content').innerHTML = 
        '<div class="loading"><h2>Guide not found</h2></div>';
      return;
    }
    
    // Load guide header
    const header = document.querySelector('.guide-header');
    if (header) {
      const avatarUrl = guide.avatar || 'https://via.placeholder.com/300x300/008080/ffffff?text=' + encodeURIComponent(guide.name.charAt(0));
      header.innerHTML = `
        <img src="${avatarUrl}" alt="${guide.name}" class="guide-avatar" loading="lazy" onerror="this.onerror=null; this.src='https://via.placeholder.com/300x300/008080/ffffff?text=' + encodeURIComponent('${guide.name.charAt(0)}'); this.classList.add('error');">
        <h1>${guide.name}</h1>
        <p class="guide-role">${guide.role}</p>
        <div class="rating">
          <span class="stars">${'★'.repeat(Math.floor(guide.rating))}${'☆'.repeat(5 - Math.floor(guide.rating))}</span>
          <span>${guide.rating} (${guide.reviews.length} reviews)</span>
        </div>
        <p class="guide-bio">${guide.bio}</p>
        <div class="guide-expertise">
          ${guide.expertise.map(exp => `<span class="expertise-tag">${exp}</span>`).join('')}
        </div>
        <div class="guide-languages">
          <strong>Languages:</strong> ${guide.languages.join(', ')}
        </div>
        <div class="guide-contact-buttons">
          <a href="mailto:${guide.email}" class="btn btn-primary">Email Guide</a>
          <button class="btn btn-secondary" id="message-guide-btn">Send Message</button>
        </div>
      `;
    }
    
    // Load guide's posts
    this.loadGuidePosts(guide);
    
    // Load reviews
    this.loadReviews(guide);
  },
  
  /**
   * Load guide's posts
   */
  loadGuidePosts(guide) {
    if (!window.App || !App.data) return;
    
    const guidePosts = App.data.posts.filter(p => 
      guide.posts.includes(p.id)
    );
    
    const container = document.getElementById('guide-posts');
    if (!container) return;
    
    if (guidePosts.length === 0) {
      container.innerHTML = '<p>No posts yet.</p>';
      return;
    }
    
    container.innerHTML = `
      <h2>Posts by ${guide.name}</h2>
      <div class="grid grid-3">
        ${guidePosts.map(post => App.createPostCard(post)).join('')}
      </div>
    `;
  },
  
  /**
   * Load reviews
   */
  loadReviews(guide) {
    const container = document.getElementById('guide-reviews');
    if (!container) return;
    
    if (guide.reviews.length === 0) {
      container.innerHTML = '<p>No reviews yet.</p>';
      return;
    }
    
    container.innerHTML = `
      <h2>Reviews</h2>
      ${guide.reviews.map(review => `
        <div class="comment">
          <div class="comment-header">
            <span class="comment-author">${review.author}</span>
            <span class="rating">
              ${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}
            </span>
            <span class="comment-date">${App.formatDate(review.date)}</span>
          </div>
          <p>${review.comment}</p>
        </div>
      `).join('')}
    `;
  },
  
  /**
   * Initialize contact form
   */
  initContactForm() {
    const form = document.getElementById('guide-contact-form');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const message = {
        id: Date.now(),
        guideId: parseInt(new URLSearchParams(window.location.search).get('id')),
        name: formData.get('name'),
        email: formData.get('email'),
        message: formData.get('message'),
        date: new Date().toISOString()
      };
      
      // Store in localStorage (demo)
      const messages = JSON.parse(localStorage.getItem('guideMessages') || '[]');
      messages.push(message);
      localStorage.setItem('guideMessages', JSON.stringify(messages));
      
      if (window.App) {
        App.showToast('Message sent successfully!', 'success');
      }
      
      form.reset();
    });
    
    // Show/hide message form
    const messageBtn = document.getElementById('message-guide-btn');
    const messageForm = document.getElementById('message-form-container');
    
    if (messageBtn && messageForm) {
      messageBtn.addEventListener('click', () => {
        messageForm.style.display = messageForm.style.display === 'none' ? 'block' : 'none';
      });
    }
  },
  
  /**
   * Load all guides
   */
  loadAllGuides() {
    if (!window.App || !App.data) return;
    
    const container = document.getElementById('guides-container');
    if (!container) return;
    
    container.innerHTML = App.data.guides.map(guide => {
      const avatarUrl = guide.avatar || 'https://via.placeholder.com/400x300/008080/ffffff?text=' + encodeURIComponent(guide.name);
      return `
        <div class="card">
          <img src="${avatarUrl}" alt="${guide.name}" class="card-image" loading="lazy" onerror="this.onerror=null; this.src='https://via.placeholder.com/400x300/008080/ffffff?text=' + encodeURIComponent('${guide.name}'); this.classList.add('error');">
          <div class="card-content">
            <h3 class="card-title">${guide.name}</h3>
          <p class="guide-role">${guide.role}</p>
          <div class="rating">
            <span class="stars">${'★'.repeat(Math.floor(guide.rating))}${'☆'.repeat(5 - Math.floor(guide.rating))}</span>
            <span>${guide.rating}</span>
          </div>
          <p>${guide.bio.substring(0, 100)}...</p>
          <div class="guide-expertise">
            ${guide.expertise.slice(0, 3).map(exp => `<span class="expertise-tag">${exp}</span>`).join('')}
          </div>
          <a href="guide-profile.html?id=${guide.id}" class="btn btn-primary">View Profile</a>
        </div>
      </div>
    `;
    }).join('');
  }
};

window.Guides = Guides;

