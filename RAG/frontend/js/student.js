// Load subjects on page load and when user ID changes
document.addEventListener('DOMContentLoaded', () => {
    // Initial load
    loadSubjects();
    
    // Add event listener for user ID changes
    document.getElementById('user-id').addEventListener('change', () => {
        console.log('User ID changed, reloading subjects...'); // Debug log
        loadSubjects();
    });
    
    // Add event listener for role changes
    document.getElementById('user-role').addEventListener('change', () => {
        console.log('Role changed, reloading subjects...'); // Debug log
        loadSubjects();
    });
});

// Load available subjects
async function loadSubjects() {
    try {
        console.log('Loading subjects...'); // Debug log
        const response = await apiCall('/api/student/subjects');
        console.log('API Response:', response); // Debug log
        
        const subjectSelect = document.getElementById('subjectSelect');
        console.log('Subject Select Element:', subjectSelect); // Debug log
        
        // Clear existing options except the first one
        while (subjectSelect.options.length > 1) {
            subjectSelect.remove(1);
        }
        
        // Parse response if it's a string
        const subjects = typeof response === 'string' ? JSON.parse(response).subjects : response.subjects;
        
        // Add subjects
        if (subjects && subjects.length > 0) {
            console.log('Adding subjects:', subjects); // Debug log
            subjects.forEach(subject => {
            const option = document.createElement('option');
            option.value = subject.id;
            option.textContent = subject.name;
            subjectSelect.appendChild(option);
                console.log('Added option:', option); // Debug log
        });
        } else {
            console.log('No subjects found in response'); // Debug log
        }
    } catch (error) {
        console.error('Error loading subjects:', error); // Debug log
        showError(error.message);
    }
}

// Handle subject selection
document.getElementById('subjectSelect').addEventListener('change', function() {
    const subjectId = this.value;
    if (subjectId) {
        // Clear chat messages
        document.getElementById('chatMessages').innerHTML = '';
        // Load chat history for selected subject
        loadChatHistory(subjectId);
    }
});

// Load chat history for a subject
async function loadChatHistory(subjectId) {
    try {
        const response = await apiCall(`/api/student/chat/${subjectId}/history`);
        const chatMessages = document.getElementById('chatMessages');
        
        // bot_response is already filtered by the backend to remove <think> blocks for students
        response.chat_histories.forEach(chat => {
            appendMessage(chat.user_message, 'user');
            appendMessage(chat.bot_response, 'bot');
        });
        
        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
    } catch (error) {
        showError(error.message);
    }
}

// Handle chat form submission
document.getElementById('chatForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const subjectId = document.getElementById('subjectSelect').value;
    if (!subjectId) {
        showError('Please select a subject first');
        return;
    }
    
    const messageInput = document.getElementById('messageInput');
    const message = messageInput.value.trim();
    
    if (!message) return;
    
    // Clear input
    messageInput.value = '';
    
    // Append user message
    appendMessage(message, 'user');
    
    // Show loading indicator
    document.getElementById('loadingIndicator').classList.remove('hidden');
    
    try {
        // Send message to API
        const response = await apiCall(`/api/student/chat/${subjectId}/send`, {
            method: 'POST',
            body: JSON.stringify({ message })
        });
        
        // Append bot response
        appendMessage(response.response, 'bot');
    } catch (error) {
        showError(error.message);
    } finally {
        // Hide loading indicator
        document.getElementById('loadingIndicator').classList.add('hidden');
    }
});

// Append message to chat
function appendMessage(message, sender) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    
    messageDiv.className = `flex ${sender === 'user' ? 'justify-end' : 'justify-start'}`;
    messageDiv.innerHTML = `
        <div class="max-w-3xl rounded-lg px-4 py-2 ${
            sender === 'user' 
                ? 'bg-indigo-600 text-white' 
                : 'bg-gray-100 text-gray-900'
        }">
            <p class="text-sm">${escapeHtml(message)}</p>
        </div>
    `;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Escape HTML to prevent XSS
function escapeHtml(unsafe) {
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
} 