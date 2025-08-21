// Exploria - Media sharing functionality

document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on the media page
    const mediaForm = document.getElementById('media-upload-form');
    if (!mediaForm) return;
    
    // File preview functionality
    const fileInput = document.getElementById('media-file');
    const photoPreview = document.getElementById('photo-preview');
    const videoPreview = document.getElementById('video-preview');
    const previewContainer = document.getElementById('media-preview');
    
    fileInput.addEventListener('change', function() {
        const file = this.files[0];
        if (!file) return;
        
        // Show the preview container
        previewContainer.classList.remove('hidden');
        
        // Check if it's an image or video
        if (file.type.startsWith('image/')) {
            // It's an image
            photoPreview.classList.remove('hidden');
            videoPreview.classList.add('hidden');
            
            const reader = new FileReader();
            reader.onload = function(e) {
                photoPreview.src = e.target.result;
            };
            reader.readAsDataURL(file);
            
            // Auto-select the photo radio button
            document.querySelector('input[name="media-type"][value="photo"]').checked = true;
        } else if (file.type.startsWith('video/')) {
            // It's a video
            photoPreview.classList.add('hidden');
            videoPreview.classList.remove('hidden');
            
            const url = URL.createObjectURL(file);
            videoPreview.src = url;
            
            // Auto-select the video radio button
            document.querySelector('input[name="media-type"][value="video"]').checked = true;
        }
    });
    
    // Handle form submission
    mediaForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Check if user is logged in
        const user = JSON.parse(localStorage.getItem('exploriaUser'));
        if (!user || !user.isLoggedIn) {
            openSignInModal();
            return;
        }
        
        // Get form values
        const title = document.getElementById('media-title').value;
        const description = document.getElementById('media-description').value;
        const location = document.getElementById('media-location').value;
        const mediaType = document.querySelector('input[name="media-type"]:checked').value;
        const file = document.getElementById('media-file').files[0];
        
        // Validate form
        if (!title || !description || !location || !file) {
            alert('Please fill in all fields and upload a file');
            return;
        }
        
        // In a real app, you would upload the file to a server
        // For this demo, we'll just create a post with the file preview
        
        // Create a new post object
        const post = {
            id: 'post-' + Date.now(),
            title,
            description,
            location,
            mediaType,
            userName: user.name,
            userImage: 'https://i.pinimg.com/1200x/22/b4/45/22b44585ea3e341e1b1cb1b4bde78268.jpg', // Default image
            timestamp: new Date().toISOString(),
            likes: 0,
            comments: []
        };
        
        // For demo purposes, we'll use localStorage
        // Get existing posts or create an empty array
        const posts = JSON.parse(localStorage.getItem('exploriaPosts')) || [];
        
        // Convert file to data URL for storage (this is not recommended for large files in a real app)
        const reader = new FileReader();
        reader.onload = function(e) {
            post.mediaUrl = e.target.result;
            
            // Add new post to the beginning of the array
            posts.unshift(post);
            
            // Save to localStorage
            localStorage.setItem('exploriaPosts', JSON.stringify(posts));
            
            // Show success message
            showToast('Your post has been shared successfully!');
            
            // Reset form
            resetForm();
            
            // Refresh feed
            refreshMediaFeed();
        };
        reader.readAsDataURL(file);
    });
    
    // Load existing posts
    refreshMediaFeed();
    
    // Add drag and drop functionality
    const dropZone = document.querySelector('.border-dashed');
    
    dropZone.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.classList.add('border-custom', 'bg-custom/5');
    });
    
    dropZone.addEventListener('dragleave', function(e) {
        e.preventDefault();
        this.classList.remove('border-custom', 'bg-custom/5');
    });
    
    dropZone.addEventListener('drop', function(e) {
        e.preventDefault();
        this.classList.remove('border-custom', 'bg-custom/5');
        
        const file = e.dataTransfer.files[0];
        if (file) {
            fileInput.files = e.dataTransfer.files;
            
            // Trigger change event manually
            const event = new Event('change');
            fileInput.dispatchEvent(event);
        }
    });
});

function resetForm() {
    document.getElementById('media-title').value = '';
    document.getElementById('media-description').value = '';
    document.getElementById('media-location').value = '';
    document.getElementById('media-file').value = '';
    document.getElementById('media-preview').classList.add('hidden');
    document.getElementById('photo-preview').classList.add('hidden');
    document.getElementById('video-preview').classList.add('hidden');
}

function refreshMediaFeed() {
    const mediaFeed = document.getElementById('media-feed');
    if (!mediaFeed) return;
    
    // Get posts from localStorage
    const posts = JSON.parse(localStorage.getItem('exploriaPosts')) || [];
    
    // If no user posts, keep the sample posts
    if (posts.length === 0) return;
    
    // Clear the feed
    mediaFeed.innerHTML = '';
    
    // Add posts to the feed
    posts.forEach(post => {
        const postElement = document.createElement('div');
        postElement.className = 'bg-white rounded-lg shadow-sm overflow-hidden';
        
        // Format the timestamp
        const timestamp = new Date(post.timestamp);
        const timeAgo = getTimeAgo(timestamp);
        
        // Create HTML based on media type
        let mediaHtml = '';
        if (post.mediaType === 'photo') {
            mediaHtml = `<img src="${post.mediaUrl}" class="w-full h-48 object-cover" alt="${post.title}">`;
        } else {
            mediaHtml = `<video src="${post.mediaUrl}" class="w-full h-48 object-cover" controls></video>`;
        }
        
        postElement.innerHTML = `
            ${mediaHtml}
            <div class="p-4">
                <div class="flex items-center mb-3">
                    <img src="${post.userImage}" class="w-8 h-8 rounded-full mr-2" alt="${post.userName}">
                    <div>
                        <p class="text-sm font-semibold">${post.userName}</p>
                        <p class="text-xs text-gray-500">${post.location}</p>
                    </div>
                </div>
                <h3 class="font-medium mb-2">${post.title}</h3>
                <p class="text-sm text-gray-600 mb-3">${post.description}</p>
                <div class="flex items-center justify-between text-sm text-gray-500">
                    <div class="flex space-x-3">
                        <button class="flex items-center" onclick="likePost('${post.id}')">
                            <i class="far fa-heart mr-1"></i> ${post.likes}
                        </button>
                        <button class="flex items-center" onclick="showComments('${post.id}')">
                            <i class="far fa-comment mr-1"></i> ${post.comments.length}
                        </button>
                    </div>
                    <span>${timeAgo}</span>
                </div>
            </div>
        `;
        
        mediaFeed.appendChild(postElement);
    });
}

function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    let interval = seconds / 31536000; // years
    if (interval > 1) {
        return Math.floor(interval) + ' years ago';
    }
    
    interval = seconds / 2592000; // months
    if (interval > 1) {
        return Math.floor(interval) + ' months ago';
    }
    
    interval = seconds / 86400; // days
    if (interval > 1) {
        return Math.floor(interval) + ' days ago';
    }
    
    interval = seconds / 3600; // hours
    if (interval > 1) {
        return Math.floor(interval) + ' hours ago';
    }
    
    interval = seconds / 60; // minutes
    if (interval > 1) {
        return Math.floor(interval) + ' minutes ago';
    }
    
    return 'just now';
}

function likePost(postId) {
    // Get user
    const user = JSON.parse(localStorage.getItem('exploriaUser'));
    if (!user || !user.isLoggedIn) {
        openSignInModal();
        return;
    }
    
    // Get posts
    const posts = JSON.parse(localStorage.getItem('exploriaPosts')) || [];
    
    // Find the post
    const postIndex = posts.findIndex(post => post.id === postId);
    if (postIndex === -1) return;
    
    // Increment likes
    posts[postIndex].likes += 1;
    
    // Save to localStorage
    localStorage.setItem('exploriaPosts', JSON.stringify(posts));
    
    // Refresh feed
    refreshMediaFeed();
}

function showComments(postId) {
    // Show a toast for now
    showToast('Comments feature coming soon!');
}

function showToast(message) {
    // Create toast if it doesn't exist
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast';
        document.body.appendChild(toast);
    }
    
    // Set message and show
    toast.textContent = message;
    toast.style.display = 'block';
    
    // Hide after 3 seconds
    setTimeout(() => {
        toast.style.display = 'none';
    }, 3000);
}
