import os
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename
from dotenv import load_dotenv
from models import db, Subject, Document, ChatHistory
from utils import (
    create_subject_folder_and_namespace,
    secure_pdf_filename,
    get_subject_pdf_paths
)
from VectorDB import VectorStoreManager
from RAG import RAGProcessor

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)
app.config['SECRET_KEY'] = os.getenv('FLASK_SECRET_KEY', 'dev-key-123')
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///rag.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['UPLOAD_FOLDER'] = os.path.join(os.path.dirname(__file__), 'uploads')
app.config['DATA_FOLDER'] = os.path.join(os.path.dirname(__file__), 'data')

# Initialize extensions
CORS(app, supports_credentials=True)
db.init_app(app)

# Create required directories
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
os.makedirs(app.config['DATA_FOLDER'], exist_ok=True)

# Initialize vector store and RAG processor
vector_store = VectorStoreManager(persist_directory=app.config['DATA_FOLDER'])

# Load default RAG prompt
default_prompt_text = "Error: Prompt file not found."
try:
    with open(os.getenv('DEFAULT_RAG_PROMPT_FILE'), 'r') as f_prompt:
        default_prompt_text = f_prompt.read()
except Exception as e:
    print(f"Warning: Could not load RAG prompt file: {e}")

rag_core = RAGProcessor(
    vector_store_manager=vector_store,
    gemini_api_key=os.getenv('GEMINI_API_KEY'),
    groq_api_key=os.getenv('GROQ_API_KEY'),
    default_llm_model=os.getenv('DEFAULT_LLM_MODEL'),
    embedding_model_name=os.getenv('EMBEDDING_MODEL_NAME'),
    rag_prompt_template=default_prompt_text
)

# Create database tables
with app.app_context():
    db.create_all()

# Helper function to validate user context
def validate_user_context(required_role=None):
    if request.method == 'GET':
        user_id = request.args.get('user_id')
    else:
        data = request.get_json() or {}
        user_id = data.get('user_id')
    if not user_id:
        return None, jsonify({'error': 'Missing user_id'}), 400
    return int(user_id), None

# Teacher routes
import shutil  # For folder deletion

@app.route('/api/teacher/subjects/<int:subject_id>', methods=['DELETE'])
def delete_subject(subject_id):
    user_id, error_response = validate_user_context()
    if error_response:
        return error_response

    subject = Subject.query.get_or_404(subject_id)
    if subject.teacher_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403

    # Delete upload folder
    if subject.upload_folder and os.path.exists(subject.upload_folder):
        try:
            shutil.rmtree(subject.upload_folder)
        except Exception as e:
            print(f'Error deleting folder: {e}')

    # Delete vector store collection
    try:
        vector_store.delete_subject_collection(subject.namespace)
    except Exception as e:
        print(f'Error deleting vector collection: {e}')

    db.session.delete(subject)
    db.session.commit()

    return jsonify({'message': 'Subject and all associated data deleted.'})

@app.route('/api/teacher/subjects', methods=['POST'])
def create_subject():
    user_id, error_response = validate_user_context()
    if error_response:
        return error_response

    data = request.json
    name = data.get('name')
    subject_id = data.get('id')

    if not name:
        return jsonify({'error': 'Subject name is required'}), 400
    
    if not subject_id:
        return jsonify({'error': 'Subject ID is required'}), 400

    # Check if subject ID already exists using Session.get()
    existing_subject = db.session.get(Subject, subject_id)
    if existing_subject:
        return jsonify({'error': 'Subject ID already exists'}), 400

    # Create subject record with placeholders for NOT NULL fields
    subject = Subject(
        id=subject_id,
        name=name,
        teacher_id=user_id,
        upload_folder='pending',  # temporary value
        namespace='pending'       # temporary value
    )
    db.session.add(subject)
    db.session.flush()  # Now subject.id is available

    # Create folder and namespace
    upload_folder, namespace = create_subject_folder_and_namespace(name, subject.id)
    subject.upload_folder = upload_folder
    subject.namespace = namespace

    db.session.commit()

    return jsonify({
        'message': 'Subject created successfully',
        'subject': {
            'id': subject.id,
            'name': subject.name,
            'status': subject.status
        }
    }), 201

@app.route('/api/teacher/subjects', methods=['GET'])
def list_teacher_subjects():
    user_id, error_response = validate_user_context()
    if error_response:
        return error_response

    subjects = Subject.query.filter_by(teacher_id=user_id).all()
    return jsonify({
        'subjects': [{
            'id': s.id,
            'name': s.name,
            'status': s.status,
            'document_count': len(s.documents)
        } for s in subjects]
    })

@app.route('/api/teacher/subjects/<int:subject_id>/upload', methods=['POST'])
def upload_pdfs(subject_id):
    subject = Subject.query.get_or_404(subject_id)
    if 'files[]' not in request.files:
        return jsonify({'error': 'No files provided'}), 400
    files = request.files.getlist('files[]')
    if not files:
        return jsonify({'error': 'No files selected'}), 400
    uploaded_files = []
    for file in files:
        if file.filename:
            filename = secure_pdf_filename(file.filename)
            filepath = os.path.join(subject.upload_folder, filename)
            file.save(filepath)
            document = Document(
                subject_id=subject.id,
                original_filename=filename,
                stored_filepath=filepath
            )
            db.session.add(document)
            uploaded_files.append(filename)
    subject.status = 'pending_processing'
    db.session.commit()
    return jsonify({
        'message': 'Files uploaded successfully',
        'files': uploaded_files
    })

@app.route('/api/subjects/<int:subject_id>/process', methods=['GET'])
def process_subject_open(subject_id):
    subject = Subject.query.get_or_404(subject_id)
    if subject.status != 'pending_processing':
        return jsonify({'error': 'Subject is not in pending_processing state'}), 400
    subject.status = 'processing'
    db.session.commit()
    try:
        pdf_paths = get_subject_pdf_paths(subject)
        if not pdf_paths:
            subject.status = 'error_processing'
            db.session.commit()
            return jsonify({'error': 'No PDF files found for processing'}), 400
        success = rag_core.process_subject(
            subject_id=subject.id,
            subject_namespace=subject.namespace,
            pdf_file_paths=pdf_paths
        )
        if not success:
            subject.status = 'error_processing'
            db.session.commit()
            return jsonify({'error': 'Failed to process PDFs'}), 500
        subject.status = 'processed'
        db.session.commit()
        return jsonify({
            'message': 'Subject processed successfully',
            'status': subject.status
        })
    except Exception as e:
        subject.status = 'error_processing'
        db.session.commit()
        return jsonify({'error': str(e)}), 500

@app.route('/api/subjects/<int:subject_id>/status', methods=['GET'])
def get_subject_status_open(subject_id):
    subject = Subject.query.get_or_404(subject_id)
    return jsonify({
        'status': subject.status,
        'document_count': len(subject.documents)
    })

@app.route('/api/teacher/subjects/<int:subject_id>/chat_history', methods=['GET'])
def get_subject_chat_history(subject_id):
    subject = Subject.query.get_or_404(subject_id)
    chat_histories = ChatHistory.query.filter_by(subject_id=subject_id).all()
    return jsonify({
        'chat_histories': [{
            'id': ch.id,
            'student_id': ch.student_id,
            'timestamp': ch.timestamp.isoformat(),
            'user_message': ch.user_message,
            'bot_response': ch.bot_response
        } for ch in chat_histories]
    })


# Student routes
@app.route('/api/student/subjects', methods=['GET'])
def list_student_subjects():
    user_id, error_response = validate_user_context()
    if error_response:
        return error_response

    subjects = Subject.query.all()
    return jsonify({
        'subjects': [{
            'id': s.id,
            'name': s.name,
            'teacher_id': s.teacher_id,
            'status': s.status
        } for s in subjects]
    })

@app.route('/api/student/chat/<int:subject_id>/send', methods=['POST'])
def send_chat_message(subject_id):
    data = request.get_json()
    user_id = data.get('user_id')
    if not user_id:
        return jsonify({'error': 'Missing user_id'}), 400
    if not data or 'message' not in data:
        return jsonify({'error': 'Message is required'}), 400
    subject = Subject.query.get_or_404(subject_id)
    if subject.status != 'processed':
        return jsonify({'error': 'Subject is not ready for chat'}), 400
    try:
        # Get response from RAG system
        response = rag_core.answer_query(
            subject_namespace=subject.namespace,
            query=data['message']
        )

        # Save chat history
        chat_history = ChatHistory(
            subject_id=subject_id,
            student_id=user_id,
            user_message=data['message'],
            bot_response=response
        )
        db.session.add(chat_history)
        db.session.commit()

        return jsonify({
            'response': remove_think_blocks(response),
            'chat_id': chat_history.id
        })
    except Exception as e:
        print(f"Error in chat: {str(e)}")
        return jsonify({'error': 'Failed to process chat message'}), 500

@app.route('/api/student/chat/<int:subject_id>/history', methods=['GET'])
def get_student_chat_history(subject_id):
    user_id, error_response = validate_user_context()
    if error_response:
        return error_response

    chat_histories = ChatHistory.query.filter_by(
        subject_id=subject_id,
        student_id=user_id
    ).order_by(ChatHistory.timestamp).all()

    return jsonify({
        'chat_histories': [{
            'id': ch.id,
            'timestamp': ch.timestamp.isoformat(),
            'user_message': ch.user_message,
            'bot_response': remove_think_blocks(ch.bot_response)
        } for ch in chat_histories]
    })

@app.route('/api/teacher/subjects/<int:subject_id>/pdf_paths', methods=['GET'])
def get_subject_pdf_paths_endpoint(subject_id):
    subject = Subject.query.get_or_404(subject_id)
    pdf_paths = get_subject_pdf_paths(subject)
    return jsonify({'pdf_paths': pdf_paths})



import re
def remove_think_blocks(text):
    """
    Remove <think>...</think> blocks from the text, including the tags and content inside.
    """
    # Improved: remove <think ...>...</think> blocks, robust to attributes, whitespace, multiline
    return re.sub(r'<think[^>]*?>.*?</think>', '', text, flags=re.IGNORECASE | re.DOTALL).strip()

@app.route('/api/files/<path:file_path>', methods=['GET'])
def serve_file(file_path):
    """
    Serve an uploaded file from the uploads directory.
    Example usage: /api/files/subject_11_uplad_files/2370271_3.pdf
    """
    try:
        print("file path:", file_path)
        uploads_dir = app.config['UPLOAD_FOLDER']
        # Security: Ensure the requested file is within the uploads directory
        requested_path = os.path.abspath(os.path.join(uploads_dir, file_path))
        if not requested_path.startswith(os.path.abspath(uploads_dir)):
            return jsonify({'error': 'Access denied'}), 403
            
        directory = os.path.dirname(requested_path)
        filename = os.path.basename(requested_path)
        print("requested path:", requested_path)
        if not os.path.exists(requested_path):
            return jsonify({'error': 'File not found'}), 404
            
        return send_from_directory(directory, filename)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=False)