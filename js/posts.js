/**
 * Posts Module
 * Handles blog posts, comments, and post creation/editing
 */

const Posts = {
  /**
   * Initialize blog list page
   */
  init() {
    this.loadPosts();
    this.initFilters();
    if (window.Search) {
      Search.init();
    }
  },
  
  /**
   * Initialize single post page
   */
  initPost() {
    const urlParams = new URLSearchParams(window.location.search);
    const postId = parseInt(urlParams.get('id'));
    
    if (postId) {
      this.loadPost(postId);
    }
    
    this.initCommentForm();
  },
  
  /**
   * Load all posts
   */
  loadPosts() {
    if (!window.App || !App.data) return;
    
    const container = document.getElementById('posts-container');
    if (!container) return;
    
    const posts = App.data.posts.sort((a, b) => 
      new Date(b.date) - new Date(a.date)
    );
    
    container.innerHTML = posts.map(post => App.createPostCard(post)).join('');
  },
  
  /**
   * Load single post
   */
  loadPost(postId) {
    if (!window.App || !App.data) return;
    
    const post = App.data.posts.find(p => p.id === postId);
    if (!post) {
      document.querySelector('.main-content').innerHTML = 
        '<div class="loading"><h2>Post not found</h2></div>';
      return;
    }
    
    const container = document.querySelector('.post-content');
    if (!container) return;
    
    // Load post content
    const imageUrl = post.image || 'https://via.placeholder.com/1200x600/008080/ffffff?text=' + encodeURIComponent(post.title);
    container.innerHTML = `
      <article>
        <header class="post-header">
          <h1>${post.title}</h1>
          <div class="card-meta">
            <span>By <strong>${post.author.name}</strong></span>
            <span>•</span>
            <span>${App.formatDate(post.date)}</span>
            <span>•</span>
            <span>${post.readTime} read</span>
            <span>•</span>
            <span class="tag">${post.category}</span>
          </div>
          <img src="${imageUrl}" alt="${post.title}" class="post-featured-image" loading="lazy" onerror="this.onerror=null; this.src='https://via.placeholder.com/1200x600/008080/ffffff?text=' + encodeURIComponent('${post.title}'); this.classList.add('error');">
        </header>
        <div class="post-body">
          ${post.content}
        </div>
        ${post.youtubeVideo ? `
          <div class="video-container">
            <iframe 
              width="100%" 
              height="400" 
              src="${post.youtubeVideo}" 
              frameborder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowfullscreen>
            </iframe>
          </div>
        ` : ''}
        ${post.location ? `
          <div class="map-container" id="post-map"></div>
        ` : ''}
        <div class="post-tags">
          <h3>Tags:</h3>
          ${post.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
        </div>
      </article>
    `;
    
    // Load map if location exists
    if (post.location && typeof L !== 'undefined') {
      this.loadPostMap(post.location);
    }
    
    // Load comments
    this.loadComments(postId);
    
    // Load sidebar
    this.loadSidebar();
  },
  
  /**
   * Load map for post location
   */
  loadPostMap(location) {
    const mapContainer = document.getElementById('post-map');
    if (!mapContainer) return;
    
    const map = L.map('post-map').setView([location.lat, location.lng], 13);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);
    
    L.marker([location.lat, location.lng])
      .addTo(map)
      .bindPopup(`<strong>${location.name}</strong>`)
      .openPopup();
  },
  
  /**
   * Load comments for a post
   */
  loadComments(postId) {
    if (!window.App || !App.data) return;
    
    const comments = App.data.comments.filter(c => 
      c.postId === postId && c.approved
    );
    
    const container = document.getElementById('comments-list');
    if (!container) return;
    
    if (comments.length === 0) {
      container.innerHTML = '<p>No comments yet. Be the first to comment!</p>';
      return;
    }
    
    container.innerHTML = comments.map(comment => `
      <div class="comment">
        <div class="comment-header">
          <span class="comment-author">${comment.author}</span>
          <span class="comment-date">${App.formatDate(comment.date)}</span>
        </div>
        <p>${comment.comment}</p>
      </div>
    `).join('');
  },
  
  /**
   * Initialize comment form
   */
  initCommentForm() {
    const form = document.getElementById('comment-form');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const comment = {
        id: Date.now(),
        postId: parseInt(new URLSearchParams(window.location.search).get('id')),
        author: formData.get('author') || 'Anonymous',
        email: formData.get('email') || '',
        comment: formData.get('comment'),
        date: new Date().toISOString(),
        approved: false // Requires moderation
      };
      
      // Add to data
      if (window.App && App.data) {
        App.data.comments.push(comment);
        App.saveData();
      }
      
      // Show success message
      if (window.App) {
        App.showToast('Comment submitted! It will be visible after moderation.', 'success');
      }
      
      form.reset();
      
      // Reload comments
      this.loadComments(comment.postId);
    });
  },
  
  /**
   * Initialize filters
   */
  initFilters() {
    // Populate category filter
    const categoryFilter = document.getElementById('category-filter');
    if (categoryFilter && window.App && App.data) {
      const categories = [...new Set(App.data.posts.map(p => p.category))];
      categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        categoryFilter.appendChild(option);
      });
      
      categoryFilter.addEventListener('change', (e) => {
        this.filterPosts(e.target.value);
      });
    }
    
    // Populate tag filter
    const tagFilter = document.getElementById('tag-filter');
    if (tagFilter && window.App && App.data) {
      const allTags = [...new Set(App.data.posts.flatMap(p => p.tags))];
      allTags.forEach(tag => {
        const option = document.createElement('option');
        option.value = tag;
        option.textContent = tag;
        tagFilter.appendChild(option);
      });
      
      tagFilter.addEventListener('change', (e) => {
        this.filterPosts(null, e.target.value);
      });
    }
  },
  
  /**
   * Filter posts
   */
  filterPosts(category, tag) {
    if (!window.App || !App.data) return;
    
    let filtered = [...App.data.posts];
    
    if (category && category !== 'all') {
      filtered = filtered.filter(p => p.category === category);
    }
    
    if (tag && tag !== 'all') {
      filtered = filtered.filter(p => p.tags.includes(tag));
    }
    
    const container = document.getElementById('posts-container');
    if (container) {
      container.innerHTML = filtered.map(post => App.createPostCard(post)).join('');
    }
  },
  
  /**
   * Load sidebar content
   */
  loadSidebar() {
    if (!window.App || !App.data) return;
    
    // Categories
    const categoriesWidget = document.getElementById('categories-widget');
    if (categoriesWidget) {
      const categories = [...new Set(App.data.posts.map(p => p.category))];
      categoriesWidget.innerHTML = `
        <ul class="widget-list">
          ${categories.map(cat => `
            <li><a href="blog.html?category=${encodeURIComponent(cat)}">${cat}</a></li>
          `).join('')}
        </ul>
      `;
    }
    
    // Recent posts
    const recentPostsWidget = document.getElementById('recent-posts-widget');
    if (recentPostsWidget) {
      const recent = App.data.posts
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
      recentPostsWidget.innerHTML = `
        <ul class="widget-list">
          ${recent.map(post => `
            <li>
              <a href="post.html?id=${post.id}">${post.title}</a>
              <small>${App.formatDate(post.date)}</small>
            </li>
          `).join('')}
        </ul>
      `;
    }
    
    // Tag cloud
    const tagsWidget = document.getElementById('tags-widget');
    if (tagsWidget) {
      const allTags = App.data.posts.flatMap(p => p.tags);
      const tagCounts = {};
      allTags.forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
      
      tagsWidget.innerHTML = `
        <div class="card-tags">
          ${Object.keys(tagCounts).map(tag => 
            `<span class="tag"><a href="blog.html?tag=${encodeURIComponent(tag)}">${tag}</a></span>`
          ).join('')}
        </div>
      `;
    }
  },
  
  /**
   * Create new post (for bloggers/admins)
   */
  createPost(postData) {
    if (!window.App || !App.data) return;
    
    const newPost = {
      id: Date.now(),
      ...postData,
      date: new Date().toISOString().split('T')[0],
      approved: false,
      featured: false
    };
    
    App.data.posts.push(newPost);
    App.saveData();
    
    return newPost;
  },
  
  /**
   * Update existing post
   */
  updatePost(postId, postData) {
    if (!window.App || !App.data) return;
    
    const index = App.data.posts.findIndex(p => p.id === postId);
    if (index === -1) return null;
    
    App.data.posts[index] = {
      ...App.data.posts[index],
      ...postData
    };
    
    App.saveData();
    return App.data.posts[index];
  },
  
  /**
   * Delete post
   */
  deletePost(postId) {
    if (!window.App || !App.data) return;
    
    App.data.posts = App.data.posts.filter(p => p.id !== postId);
    App.saveData();
  }
};

window.Posts = Posts;

