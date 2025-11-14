/**
 * Authentication Module (Demo)
 * Simulates user authentication with localStorage
 */

const Auth = {
  /**
   * Initialize authentication UI
   */
  init() {
    this.initLoginModal();
    this.initLoginForm();
  },
  
  /**
   * Initialize login modal
   */
  initLoginModal() {
    const loginBtn = document.getElementById('login-btn');
    const loginModal = document.getElementById('login-modal');
    const closeModal = document.querySelector('.modal-close');
    
    if (loginBtn) {
      loginBtn.addEventListener('click', () => {
        if (loginModal) {
          loginModal.style.display = 'flex';
          loginModal.setAttribute('aria-hidden', 'false');
        }
      });
    }
    
    if (closeModal) {
      closeModal.addEventListener('click', () => {
        if (loginModal) {
          loginModal.style.display = 'none';
          loginModal.setAttribute('aria-hidden', 'true');
        }
      });
    }
    
    // Close modal on outside click
    if (loginModal) {
      loginModal.addEventListener('click', (e) => {
        if (e.target === loginModal) {
          loginModal.style.display = 'none';
          loginModal.setAttribute('aria-hidden', 'true');
        }
      });
    }
  },
  
  /**
   * Initialize login form
   */
  initLoginForm() {
    const loginForm = document.getElementById('login-form');
    if (!loginForm) return;
    
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(loginForm);
      const username = formData.get('username');
      const role = formData.get('role');
      
      this.login(username, role);
    });
  },
  
  /**
   * Login user (demo)
   */
  login(username, role) {
    const user = {
      name: username,
      role: role,
      id: Date.now()
    };
    
    // Store in localStorage
    localStorage.setItem('nammaKudlaUser', JSON.stringify({
      user: user,
      role: role,
      loginTime: new Date().toISOString()
    }));
    
    // Update app state
    if (window.App) {
      App.currentUser = user;
      App.currentRole = role;
      App.updateUIForUser();
    }
    
    // Close modal
    const loginModal = document.getElementById('login-modal');
    if (loginModal) {
      loginModal.style.display = 'none';
      loginModal.setAttribute('aria-hidden', 'true');
    }
    
    // Show success message
    if (window.App) {
      App.showToast(`Welcome, ${username}!`, 'success');
    }
    
    // Reload page to update UI
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  },
  
  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    return !!localStorage.getItem('nammaKudlaUser');
  },
  
  /**
   * Check if user has specific role
   */
  hasRole(role) {
    const session = localStorage.getItem('nammaKudlaUser');
    if (!session) return false;
    const { role: userRole } = JSON.parse(session);
    return userRole === role;
  },
  
  /**
   * Get current user
   */
  getCurrentUser() {
    const session = localStorage.getItem('nammaKudlaUser');
    if (!session) return null;
    return JSON.parse(session).user;
  }
};

// Initialize on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => Auth.init());
} else {
  Auth.init();
}

window.Auth = Auth;

