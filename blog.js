// Blog System
class BlogSystem {
    constructor() {
        this.posts = [];
        this.currentCategory = 'all';
        this.currentPost = null;
        this.init();
    }

    async init() {
        await this.loadPosts();
        this.setupEventListeners();
        this.renderBlogList();
    }

    async loadPosts() {
        try {
            const response = await fetch('blog-posts.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            this.posts = data.posts;
        } catch (error) {
            console.error('Error loading blog posts:', error);
            this.showErrorMessage('Failed to load blog posts. Please try again later.');
            // Fallback to empty array
            this.posts = [];
        }
    }

    showErrorMessage(message) {
        const blogGrid = document.getElementById('blog-grid');
        if (blogGrid) {
            blogGrid.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>${message}</p>
                    <button onclick="location.reload()" class="btn btn-primary">Retry</button>
                </div>
            `;
        }
    }

    // Fallback posts for development (remove in production)
    getFallbackPosts() {
        return [];
    }

    setupEventListeners() {
        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.currentCategory = e.target.dataset.category;
                this.updateActiveFilter(e.target);
                this.renderBlogList();
            });
        });
    }

    updateActiveFilter(activeBtn) {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        activeBtn.classList.add('active');
    }

    renderBlogList() {
        const blogGrid = document.getElementById('blog-grid');
        const filteredPosts = this.currentCategory === 'all' 
            ? this.posts 
            : this.posts.filter(post => post.category === this.currentCategory);

        blogGrid.innerHTML = filteredPosts.map(post => `
            <article class="blog-card" data-category="${post.category}">
                <div class="blog-card-header">
                    <span class="blog-category">${this.capitalizeFirst(post.category)}</span>
                    <span class="blog-date">${this.formatDate(post.date)}</span>
                </div>
                <h2 class="blog-card-title">
                    <a href="#" onclick="blogSystem.showPost('${post.id}')">${post.title}</a>
                </h2>
                <p class="blog-card-excerpt">${post.excerpt}</p>
                <div class="blog-card-footer">
                    <div class="blog-tags">
                        ${post.tags.map(tag => `<span class="blog-tag">${tag}</span>`).join('')}
                    </div>
                    <span class="blog-read-time">${post.readTime}</span>
                </div>
            </article>
        `).join('');

        // Show blog list, hide post view
        document.getElementById('blog-list').style.display = 'block';
        document.getElementById('blog-post').style.display = 'none';
    }

    showPost(postId) {
        const post = this.posts.find(p => p.id === postId);
        if (!post) return;

        this.currentPost = post;
        
        // Convert markdown to HTML
        const htmlContent = marked.parse(post.content);
        
        // Update post content
        document.getElementById('post-content').innerHTML = htmlContent;
        
        // Update page title
        document.title = `${post.title} - Nathan Smith's Blog`;
        
        // Show post view, hide list
        document.getElementById('blog-list').style.display = 'none';
        document.getElementById('blog-post').style.display = 'block';
        
        // Scroll to top
        window.scrollTo(0, 0);
        
        // Highlight code blocks
        if (typeof Prism !== 'undefined') {
            Prism.highlightAll();
        }
    }

    capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    }
}

// Global functions
function showBlogList() {
    if (window.blogSystem) {
        window.blogSystem.renderBlogList();
        document.title = 'Blog - Nathan Smith';
    }
}

// Initialize blog system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.blogSystem = new BlogSystem();
});
