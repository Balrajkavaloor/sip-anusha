# Namma Kudla - Travel Blog Website

A modern, responsive, and accessible travel blog website for exploring Mangalore and coastal Karnataka. Built with vanilla HTML5, CSS3, and JavaScript (ES6+).

## Features

- **Responsive Design**: Mobile-first approach with breakpoints for tablet and desktop
- **Blog System**: View posts, read articles, and leave comments
- **Destinations**: Explore destinations with interactive maps (Leaflet + OpenStreetMap)
- **Guide Profiles**: Connect with local travel experts
- **Travel Stories**: Submit your own travel experiences
- **Admin Dashboard**: Manage content with charts and CRUD operations (Chart.js)
- **Search & Filters**: Client-side search with autocomplete and category/tag filters
- **Demo Authentication**: Role-based access (Visitor, Blogger, Guide, Admin)
- **Accessibility**: Semantic HTML, ARIA labels, keyboard navigation

## Project Structure

```
namma-kudla/
├── index.html              # Home page
├── blog.html               # Blog listing page
├── post.html               # Single post view
├── destinations.html       # Destinations listing/detail
├── guide-profile.html      # Individual guide profile
├── guides.html             # All guides listing
├── dashboard.html          # Admin dashboard
├── about.html              # About page
├── contact.html            # Contact page
├── submit-story.html       # Travel story submission
├── css/
│   └── styles.css          # Main stylesheet (mobile-first, responsive)
├── js/
│   ├── app.js              # Main application logic
│   ├── posts.js            # Posts and comments handling
│   ├── guides.js           # Guide profiles
│   ├── destinations.js     # Destinations and maps
│   ├── auth.js             # Authentication (demo)
│   ├── search.js           # Search functionality
│   └── dashboard.js        # Admin dashboard
├── data/
│   └── seed.json           # Sample data (posts, guides, destinations, comments)
└── assets/
    ├── images/             # Image assets
    └── icons/              # Icon assets
```

## Setup & Installation

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- A local web server (optional, but recommended)

### Local Development

1. **Clone or download the project**
   ```bash
   git clone <repository-url>
   cd namma-kudla
   ```

2. **Start a local server**

   **Option A: Using Python**
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Python 2
   python -m SimpleHTTPServer 8000
   ```

   **Option B: Using Node.js (http-server)**
   ```bash
   npx http-server -p 8000
   ```

   **Option C: Using PHP**
   ```bash
   php -S localhost:8000
   ```

3. **Open in browser**
   ```
   http://localhost:8000
   ```

### Direct File Access

You can also open `index.html` directly in your browser, but note that:
- Some features may not work due to CORS restrictions when loading JSON files
- A local server is recommended for full functionality

## Usage

### Demo Authentication

The site includes a demo authentication system using localStorage:

1. Click "Login" in the navigation
2. Enter a username
3. Select a role:
   - **Visitor**: Basic access, can view and comment
   - **Blogger**: Can create posts
   - **Guide**: Guide profile access
   - **Admin**: Full access including dashboard

### Key Features

- **View Posts**: Browse blog posts on `/blog.html`
- **Read Articles**: Click any post to read full article with comments
- **Explore Destinations**: View destinations with interactive maps
- **Connect with Guides**: Browse guide profiles and contact them
- **Submit Stories**: Share your travel experiences via `/submit-story.html`
- **Admin Dashboard**: Access dashboard at `/dashboard.html` (admin role required)

## Data Storage

### Current Implementation (Demo)

- **Seed Data**: Initial data loaded from `data/seed.json`
- **localStorage**: All CRUD operations use browser localStorage
- **Data Persistence**: Data persists in browser until cleared

### Production Backend Integration

The codebase is designed to easily integrate with production backends. See the [Backend Integration Guide](#backend-integration) below.

## Deployment

### Netlify

1. **Install Netlify CLI** (optional)
   ```bash
   npm install -g netlify-cli
   ```

2. **Deploy**
   ```bash
   # Build (if needed)
   # Then deploy
   netlify deploy
   
   # Or drag and drop the folder to Netlify dashboard
   ```

3. **Configure**
   - No build process needed for static files
   - Ensure `data/seed.json` is accessible

### Vercel

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy**
   ```bash
   vercel
   ```

3. **Configure**
   - Static file deployment
   - No special configuration needed

### GitHub Pages

1. **Push to GitHub repository**

2. **Enable GitHub Pages**
   - Go to repository Settings > Pages
   - Select source branch (usually `main`)
   - Save

3. **Access**
   - Site will be available at `https://<username>.github.io/<repository-name>`

## Backend Integration

### Firebase Integration

#### Setup

1. **Install Firebase**
   ```bash
   npm install firebase
   ```

2. **Initialize Firebase**
   ```javascript
   // js/firebase-config.js
   import { initializeApp } from 'firebase/app';
   import { getFirestore } from 'firebase/firestore';
   import { getAuth } from 'firebase/auth';
   import { getStorage } from 'firebase/storage';
   
   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_AUTH_DOMAIN",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_STORAGE_BUCKET",
     messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
     appId: "YOUR_APP_ID"
   };
   
   const app = initializeApp(firebaseConfig);
   export const db = getFirestore(app);
   export const auth = getAuth(app);
   export const storage = getStorage(app);
   ```

#### Replace localStorage with Firebase

**Posts Example:**
```javascript
// js/posts-firebase.js
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from './firebase-config.js';

// Get all posts
async function getPosts() {
  const postsRef = collection(db, 'posts');
  const snapshot = await getDocs(postsRef);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

// Create post
async function createPost(postData) {
  const postsRef = collection(db, 'posts');
  return await addDoc(postsRef, postData);
}

// Update post
async function updatePost(postId, postData) {
  const postRef = doc(db, 'posts', postId);
  return await updateDoc(postRef, postData);
}

// Delete post
async function deletePost(postId) {
  const postRef = doc(db, 'posts', postId);
  return await deleteDoc(postRef);
}
```

**Authentication Example:**
```javascript
// js/auth-firebase.js
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from './firebase-config.js';

async function login(email, password) {
  return await signInWithEmailAndPassword(auth, email, password);
}

async function register(email, password) {
  return await createUserWithEmailAndPassword(auth, email, password);
}

async function logout() {
  return await signOut(auth);
}
```

### Supabase Integration

#### Setup

1. **Install Supabase**
   ```bash
   npm install @supabase/supabase-js
   ```

2. **Initialize Supabase**
   ```javascript
   // js/supabase-config.js
   import { createClient } from '@supabase/supabase-js';
   
   const supabaseUrl = 'YOUR_SUPABASE_URL';
   const supabaseKey = 'YOUR_SUPABASE_ANON_KEY';
   
   export const supabase = createClient(supabaseUrl, supabaseKey);
   ```

#### Replace localStorage with Supabase

**Posts Example:**
```javascript
// js/posts-supabase.js
import { supabase } from './supabase-config.js';

// Get all posts
async function getPosts() {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .order('date', { ascending: false });
  return data;
}

// Create post
async function createPost(postData) {
  const { data, error } = await supabase
    .from('posts')
    .insert([postData]);
  return data;
}

// Update post
async function updatePost(postId, postData) {
  const { data, error } = await supabase
    .from('posts')
    .update(postData)
    .eq('id', postId);
  return data;
}

// Delete post
async function deletePost(postId) {
  const { data, error } = await supabase
    .from('posts')
    .delete()
    .eq('id', postId);
  return data;
}
```

### Node.js + Express + MongoDB Integration

#### Backend API Example

```javascript
// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/nammakudla');

// Post Schema
const PostSchema = new mongoose.Schema({
  title: String,
  author: Object,
  date: Date,
  content: String,
  // ... other fields
});

const Post = mongoose.model('Post', PostSchema);

// API Routes
app.get('/api/posts', async (req, res) => {
  const posts = await Post.find().sort({ date: -1 });
  res.json(posts);
});

app.post('/api/posts', async (req, res) => {
  const post = new Post(req.body);
  await post.save();
  res.json(post);
});

app.put('/api/posts/:id', async (req, res) => {
  const post = await Post.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(post);
});

app.delete('/api/posts/:id', async (req, res) => {
  await Post.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

app.listen(3000, () => console.log('Server running on port 3000'));
```

#### Frontend Integration

```javascript
// js/api.js
const API_BASE = 'http://localhost:3000/api';

async function fetchPosts() {
  const response = await fetch(`${API_BASE}/posts`);
  return await response.json();
}

async function createPost(postData) {
  const response = await fetch(`${API_BASE}/posts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(postData)
  });
  return await response.json();
}
```

## Image Upload Integration

### Cloudinary

```javascript
// js/image-upload-cloudinary.js
async function uploadImage(file) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', 'YOUR_UPLOAD_PRESET');
  
  const response = await fetch('https://api.cloudinary.com/v1_1/YOUR_CLOUD_NAME/image/upload', {
    method: 'POST',
    body: formData
  });
  
  const data = await response.json();
  return data.secure_url;
}
```

### Firebase Storage

```javascript
// js/image-upload-firebase.js
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './firebase-config.js';

async function uploadImage(file) {
  const storageRef = ref(storage, `images/${Date.now()}_${file.name}`);
  await uploadBytes(storageRef, file);
  return await getDownloadURL(storageRef);
}
```

## Email Integration

### EmailJS

```javascript
// js/email-emailjs.js
import emailjs from '@emailjs/browser';

emailjs.init('YOUR_PUBLIC_KEY');

async function sendEmail(templateParams) {
  return await emailjs.send(
    'YOUR_SERVICE_ID',
    'YOUR_TEMPLATE_ID',
    templateParams
  );
}
```

### Server-Side Endpoint

```javascript
// server.js (Node.js example)
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'your-email@gmail.com',
    pass: 'your-password'
  }
});

app.post('/api/send-email', async (req, res) => {
  const { to, subject, text } = req.body;
  
  await transporter.sendMail({
    from: 'your-email@gmail.com',
    to,
    subject,
    text
  });
  
  res.json({ success: true });
});
```

## Comments Integration

### Disqus

Add to `post.html`:

```html
<div id="disqus_thread"></div>
<script>
  var disqus_config = function () {
    this.page.url = window.location.href;
    this.page.identifier = 'post-' + postId;
  };
  
  (function() {
    var d = document, s = d.createElement('script');
    s.src = 'https://YOUR_DISQUS_SHORTNAME.disqus.com/embed.js';
    s.setAttribute('data-timestamp', +new Date());
    (d.head || d.body).appendChild(s);
  })();
</script>
```

### Firebase Comments

```javascript
// js/comments-firebase.js
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { db } from './firebase-config.js';

async function addComment(postId, commentData) {
  const commentsRef = collection(db, 'comments');
  return await addDoc(commentsRef, {
    postId,
    ...commentData,
    date: new Date().toISOString()
  });
}

async function getComments(postId) {
  const commentsRef = collection(db, 'comments');
  const q = query(commentsRef, where('postId', '==', postId), where('approved', '==', true));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Accessibility Features

- Semantic HTML5 elements
- ARIA labels and roles
- Keyboard navigation support
- Alt text for images
- Focus indicators
- Screen reader friendly

## Performance

- Lazy loading for images (can be added)
- Optimized CSS (mobile-first)
- Minimal JavaScript dependencies
- Efficient localStorage usage

## License

This project is open source and available for educational purposes.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues, questions, or contributions, please open an issue on the repository.

---

**Note**: This is a demo project. For production use, integrate with a proper backend service (Firebase, Supabase, or custom API) as described in the Backend Integration section.

