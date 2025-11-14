/**
 * Dashboard Module
 * Handles admin dashboard functionality
 */

const Dashboard = {
  /**
   * Initialize dashboard
   */
  init() {
    // Check if user is admin
    if (!window.Auth || !Auth.hasRole('admin')) {
      window.location.href = 'index.html';
      return;
    }
    
    this.loadStats();
    this.loadCharts();
    this.loadRecentComments();
    this.loadPendingStories();
    this.initCRUD();
  },
  
  /**
   * Load dashboard statistics
   */
  loadStats() {
    if (!window.App || !App.data) return;
    
    const stats = {
      totalPosts: App.data.posts.length,
      totalUsers: App.data.guides.length + 10, // Mock user count
      totalComments: App.data.comments.length,
      pendingComments: App.data.comments.filter(c => !c.approved).length,
      pendingStories: App.data.travelStories.filter(s => s.status === 'pending').length
    };
    
    // Update stat cards
    const elements = {
      'stat-posts': stats.totalPosts,
      'stat-users': stats.totalUsers,
      'stat-comments': stats.totalComments,
      'stat-pending': stats.pendingComments + stats.pendingStories
    };
    
    Object.entries(elements).forEach(([id, value]) => {
      const element = document.getElementById(id);
      if (element) {
        element.textContent = value;
      }
    });
  },
  
  /**
   * Load charts using Chart.js
   */
  loadCharts() {
    if (!window.App || !App.data || typeof Chart === 'undefined') return;
    
    // Posts by Category Chart
    const categoryCtx = document.getElementById('category-chart');
    if (categoryCtx) {
      const categoryData = {};
      App.data.posts.forEach(post => {
        categoryData[post.category] = (categoryData[post.category] || 0) + 1;
      });
      
      new Chart(categoryCtx, {
        type: 'bar',
        data: {
          labels: Object.keys(categoryData),
          datasets: [{
            label: 'Posts by Category',
            data: Object.values(categoryData),
            backgroundColor: '#008080',
            borderColor: '#006666',
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          scales: {
            y: {
              beginAtZero: true
            }
          }
        }
      });
    }
    
    // Monthly Posts Chart
    const monthlyCtx = document.getElementById('monthly-chart');
    if (monthlyCtx) {
      const monthlyData = {};
      App.data.posts.forEach(post => {
        const month = new Date(post.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        monthlyData[month] = (monthlyData[month] || 0) + 1;
      });
      
      new Chart(monthlyCtx, {
        type: 'line',
        data: {
          labels: Object.keys(monthlyData),
          datasets: [{
            label: 'Posts per Month',
            data: Object.values(monthlyData),
            borderColor: '#FF6B35',
            backgroundColor: 'rgba(255, 107, 53, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          scales: {
            y: {
              beginAtZero: true
            }
          }
        }
      });
    }
  },
  
  /**
   * Load recent comments
   */
  loadRecentComments() {
    if (!window.App || !App.data) return;
    
    const container = document.getElementById('recent-comments');
    if (!container) return;
    
    const recentComments = App.data.comments
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 10);
    
    container.innerHTML = recentComments.map(comment => {
      const post = App.data.posts.find(p => p.id === comment.postId);
      return `
        <div class="comment ${comment.approved ? '' : 'pending'}">
          <div class="comment-header">
            <span class="comment-author">${comment.author}</span>
            <span class="comment-date">${App.formatDate(comment.date)}</span>
            <span class="comment-status">${comment.approved ? 'Approved' : 'Pending'}</span>
          </div>
          <p>${comment.comment}</p>
          <small>On: ${post ? post.title : 'Unknown Post'}</small>
          ${!comment.approved ? `
            <div class="comment-actions">
              <button class="btn btn-primary btn-sm" onclick="Dashboard.approveComment(${comment.id})">Approve</button>
              <button class="btn btn-secondary btn-sm" onclick="Dashboard.rejectComment(${comment.id})">Reject</button>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  },
  
  /**
   * Load pending travel stories
   */
  loadPendingStories() {
    if (!window.App || !App.data) return;
    
    const container = document.getElementById('pending-stories');
    if (!container) return;
    
    const pending = App.data.travelStories.filter(s => s.status === 'pending');
    
    if (pending.length === 0) {
      container.innerHTML = '<p>No pending stories.</p>';
      return;
    }
    
    container.innerHTML = pending.map(story => `
      <div class="card">
        <div class="card-content">
          <h3>${story.title}</h3>
          <p><strong>By:</strong> ${story.author}</p>
          <p><strong>Destination:</strong> ${story.destination}</p>
          <p>${story.content.substring(0, 200)}...</p>
          <div class="story-actions">
            <button class="btn btn-primary" onclick="Dashboard.approveStory(${story.id})">Approve</button>
            <button class="btn btn-secondary" onclick="Dashboard.rejectStory(${story.id})">Reject</button>
          </div>
        </div>
      </div>
    `).join('');
  },
  
  /**
   * Initialize CRUD operations
   */
  initCRUD() {
    // Post management
    this.initPostManagement();
    
    // Comment management
    this.initCommentManagement();
  },
  
  /**
   * Initialize post management
   */
  initPostManagement() {
    const container = document.getElementById('posts-management');
    if (!container) return;
    
    // Load posts table
    this.loadPostsTable();
  },
  
  /**
   * Load posts table
   */
  loadPostsTable() {
    if (!window.App || !App.data) return;
    
    const container = document.getElementById('posts-table');
    if (!container) return;
    
    container.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Author</th>
            <th>Date</th>
            <th>Category</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${App.data.posts.map(post => `
            <tr>
              <td>${post.title}</td>
              <td>${post.author.name}</td>
              <td>${App.formatDate(post.date)}</td>
              <td>${post.category}</td>
              <td>${post.approved !== false ? 'Published' : 'Draft'}</td>
              <td>
                <button class="btn btn-sm btn-primary" onclick="Dashboard.editPost(${post.id})">Edit</button>
                <button class="btn btn-sm btn-secondary" onclick="Dashboard.deletePost(${post.id})">Delete</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  },
  
  /**
   * Initialize comment management
   */
  initCommentManagement() {
    // Handled in loadRecentComments
  },
  
  /**
   * Approve comment
   */
  approveComment(commentId) {
    if (!window.App || !App.data) return;
    
    const comment = App.data.comments.find(c => c.id === commentId);
    if (comment) {
      comment.approved = true;
      App.saveData();
      this.loadRecentComments();
      if (window.App) {
        App.showToast('Comment approved!', 'success');
      }
    }
  },
  
  /**
   * Reject comment
   */
  rejectComment(commentId) {
    if (!window.App || !App.data) return;
    
    App.data.comments = App.data.comments.filter(c => c.id !== commentId);
    App.saveData();
    this.loadRecentComments();
    if (window.App) {
      App.showToast('Comment rejected and removed.', 'success');
    }
  },
  
  /**
   * Approve story
   */
  approveStory(storyId) {
    if (!window.App || !App.data) return;
    
    const story = App.data.travelStories.find(s => s.id === storyId);
    if (story) {
      story.status = 'approved';
      App.saveData();
      this.loadPendingStories();
      this.loadStats();
      if (window.App) {
        App.showToast('Story approved!', 'success');
      }
    }
  },
  
  /**
   * Reject story
   */
  rejectStory(storyId) {
    if (!window.App || !App.data) return;
    
    App.data.travelStories = App.data.travelStories.filter(s => s.id !== storyId);
    App.saveData();
    this.loadPendingStories();
    this.loadStats();
    if (window.App) {
      App.showToast('Story rejected and removed.', 'success');
    }
  },
  
  /**
   * Edit post
   */
  editPost(postId) {
    // Navigate to edit page or show modal
    window.location.href = `post-edit.html?id=${postId}`;
  },
  
  /**
   * Delete post
   */
  deletePost(postId) {
    if (confirm('Are you sure you want to delete this post?')) {
      if (window.Posts) {
        Posts.deletePost(postId);
        this.loadPostsTable();
        this.loadStats();
        if (window.App) {
          App.showToast('Post deleted!', 'success');
        }
      }
    }
  }
};

window.Dashboard = Dashboard;

