import os
import re
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename

def set_password(password):
    """Hash a password for storing."""
    return generate_password_hash(password)

def check_password(hashed_password, password):
    """Check hashed password against provided password."""
    return check_password_hash(hashed_password, password)

def create_subject_folder_and_namespace(subject_name, subject_id):
    """Generate safe folder name and namespace for a subject."""
    # Create a safe folder name by removing special characters and spaces
    safe_name = re.sub(r'[^a-zA-Z0-9]', '_', subject_name.lower())
    safe_name = re.sub(r'_+', '_', safe_name)  # Replace multiple underscores with single
    safe_name = safe_name.strip('_')  # Remove leading/trailing underscores
    
    # Create folder name and namespace
    folder_name = f"subject_{subject_id}_{safe_name}"
    namespace = f"{folder_name}_ns"
    
    # Create the upload folder if it doesn't exist
    upload_folder = os.path.join('uploads', folder_name)
    os.makedirs(upload_folder, exist_ok=True)
    
    return upload_folder, namespace

def secure_pdf_filename(filename):
    """Secure a PDF filename and ensure it has .pdf extension."""
    filename = secure_filename(filename)
    if not filename.lower().endswith('.pdf'):
        filename += '.pdf'
    return filename

def get_subject_pdf_paths(subject):
    """Get list of PDF file paths for a subject."""
    pdf_paths = []
    for document in subject.documents:
        if document.status == 'uploaded':
            pdf_paths.append(document.stored_filepath)
    return pdf_paths 