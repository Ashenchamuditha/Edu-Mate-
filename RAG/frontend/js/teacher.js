// Load subjects on page load
// Also, fetch subjects when teacher ID changes

document.addEventListener('DOMContentLoaded', () => {
    const userIdInput = document.getElementById('user-id');
    const userRoleInput = document.getElementById('user-role');
    // Fetch subjects when teacher ID or role changes
    // Remove auto-fetching on input/change for teacher ID
    // Add event listener to the new 'Apply' button
    const applyUserIdBtn = document.getElementById('apply-user-id');
    applyUserIdBtn.addEventListener('click', () => {
        loadSubjects();
    });
    userRoleInput.addEventListener('change', () => {
        loadSubjects();
    });
    // Initial load (optional: comment out if you want blank first)
    // loadSubjects();
});

// Load subjects from API
async function loadSubjects() {
    try {
        const userIdInput = document.getElementById('user-id');
        const userRoleInput = document.getElementById('user-role');
        const userId = userIdInput.value;
        const role = userRoleInput.value;
        if (!userId || role !== 'teacher') {
            // Clear subjects if no teacher ID or not teacher role
            document.getElementById('subjectsList').innerHTML = '';
            return;
        }
        const response = await apiCall(`/api/teacher/subjects`);
        const subjectsList = document.getElementById('subjectsList');
        subjectsList.innerHTML = '';

        response.subjects.forEach(subject => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${subject.name}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${getStatusColor(subject.status)}">
                        ${subject.status}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${subject.document_count}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button onclick="openUploadModal(${subject.id})"
                        class="text-indigo-600 hover:text-indigo-900 mr-3">
                        Upload PDFs
                    </button>
                    <button onclick="processSubject(${subject.id})"
                        class="text-indigo-600 hover:text-indigo-900 mr-3"
                        ${subject.status !== 'pending_processing' ? 'disabled' : ''}>
                        Process
                    </button>
                    <button onclick="viewHistory(${subject.id})"
                        class="text-indigo-600 hover:text-indigo-900 mr-3">
                        View History
                    </button>
                    <button onclick="deleteSubject(${subject.id})"
                        class="text-red-600 hover:text-red-900">
                        Delete
                    </button>
                </td>
            `;
            subjectsList.appendChild(row);
        });
    } catch (error) {
        showError(error.message);
    }
}

// Get status color class
function getStatusColor(status) {
    switch (status) {
        case 'empty':
            return 'bg-gray-100 text-gray-800';
        case 'pending_processing':
            return 'bg-yellow-100 text-yellow-800';
        case 'processing':
            return 'bg-blue-100 text-blue-800';
        case 'processed':
            return 'bg-green-100 text-green-800';
        case 'error_processing':
            return 'bg-red-100 text-red-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
}

// Create new subject
const createSubjectForm = document.getElementById('createSubjectForm');
createSubjectForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('subjectName').value;
    const id = document.getElementById('subjectId').value;
    
    try {
        await apiCall('/api/teacher/subjects', {
            method: 'POST',
            body: JSON.stringify({ name, id })
        });
        
        showSuccess('Subject created successfully');
        createSubjectForm.reset();
        loadSubjects();
    } catch (error) {
        showError(error.message);
    }
});

// Upload modal functions
function openUploadModal(subjectId) {
    document.getElementById('uploadSubjectId').value = subjectId;
    document.getElementById('uploadModal').classList.remove('hidden');
}

function closeUploadModal() {
    document.getElementById('uploadModal').classList.add('hidden');
    document.getElementById('uploadForm').reset();
}

// Handle PDF upload
const uploadForm = document.getElementById('uploadForm');
uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const subjectId = document.getElementById('uploadSubjectId').value;
    const files = document.getElementById('pdfFiles').files;
    
    if (files.length === 0) {
        showError('Please select at least one PDF file');
        return;
    }
    
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
        formData.append('files[]', files[i]);
    }
    
    // Add user context to form data
    const userContext = getUserContext();
    formData.append('user_id', userContext.user_id);
    formData.append('role', userContext.role);
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/teacher/subjects/${subjectId}/upload`, {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Upload failed');
        }
        
        showSuccess('Files uploaded successfully');
        closeUploadModal();
        loadSubjects();
    } catch (error) {
        showError(error.message);
    }
});

// Process subject
async function processSubject(subjectId) {
    try {
        // Show processing modal
        document.getElementById('processingModal').classList.remove('hidden');
        document.getElementById('processingProgress').style.width = '0%';
        document.getElementById('processingStatus').textContent = 'Starting processing...';
        
        // Start processing
        await apiCall(`/api/teacher/subjects/${subjectId}/process`, {
            method: 'POST'
        });
        
        // Poll status
        const statusInterval = setInterval(async () => {
            try {
                const response = await apiCall(`/api/teacher/subjects/${subjectId}/status`);
                
                if (response.status === 'processed') {
                    clearInterval(statusInterval);
                    document.getElementById('processingModal').classList.add('hidden');
                    showSuccess('Processing completed successfully');
                    loadSubjects();
                } else if (response.status === 'error_processing') {
                    clearInterval(statusInterval);
                    document.getElementById('processingModal').classList.add('hidden');
                    showError('Error processing PDFs');
                    loadSubjects();
                } else {
                    // Update progress (this is a simple animation, not actual progress)
                    const progress = document.getElementById('processingProgress');
                    const currentWidth = parseInt(progress.style.width) || 0;
                    if (currentWidth < 90) {
                        progress.style.width = `${currentWidth + 10}%`;
                    }
                }
            } catch (error) {
                clearInterval(statusInterval);
                document.getElementById('processingModal').classList.add('hidden');
                showError('Error checking processing status');
            }
        }, 2000);
    } catch (error) {
        document.getElementById('processingModal').classList.add('hidden');
        showError(error.message);
    }
}

// Delete subject
async function deleteSubject(subjectId) {
    if (!confirm('Are you sure you want to delete this subject and all its data? This cannot be undone.')) return;
    try {
        await apiCall(`/api/teacher/subjects/${subjectId}`, {
            method: 'DELETE'
        });
        showSuccess('Subject deleted.');
        loadSubjects();
    } catch (error) {
        showError(error.message);
    }
}

// View chat history
async function viewHistory(subjectId) {
    try {
        const response = await apiCall(`/api/teacher/subjects/${subjectId}/chat_history`);
        
        // Create modal for history
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center';
        modal.innerHTML = `
            <div class="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[80vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-lg font-medium text-gray-900">Chat History</h3>
                    <button onclick="this.closest('.fixed').remove()" class="text-gray-400 hover:text-gray-500">
                        <span class="sr-only">Close</span>
                        <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                <div class="space-y-4">
                    ${response.chat_histories.map(chat => `
                        <div class="border rounded-lg p-4">
                            <div class="flex justify-between text-sm text-gray-500 mb-2">
                                <span>Student ID: ${chat.student_id}</span>
                                <span>${formatTimestamp(chat.timestamp)}</span>
                            </div>
                            <div class="space-y-2">
                                <p class="text-gray-700"><strong>Student:</strong> ${chat.user_message}</p>
                                <p class="text-gray-700"><strong>Bot:</strong> ${chat.bot_response}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    } catch (error) {
        showError(error.message);
    }
} 