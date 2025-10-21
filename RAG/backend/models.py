from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class Subject(db.Model):
    id = db.Column(db.Integer, primary_key=True, autoincrement=False)
    name = db.Column(db.String(100), nullable=False)
    teacher_id = db.Column(db.Integer, nullable=False)
    upload_folder = db.Column(db.String(200), unique=True, nullable=False)
    namespace = db.Column(db.String(200), unique=True, nullable=False)
    status = db.Column(db.String(20), default='empty')  # empty, pending_processing, processing, processed, error_processing
    documents = db.relationship('Document', backref='subject', cascade="all, delete-orphan")
    chat_histories = db.relationship('ChatHistory', backref='subject', cascade="all, delete-orphan")

class Document(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    subject_id = db.Column(db.Integer, db.ForeignKey('subject.id'), nullable=False)
    original_filename = db.Column(db.String(200), nullable=False)
    stored_filepath = db.Column(db.String(200), unique=True, nullable=False)
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(20), default='uploaded')

class ChatHistory(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    subject_id = db.Column(db.Integer, db.ForeignKey('subject.id'), nullable=False)
    student_id = db.Column(db.Integer, nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    user_message = db.Column(db.Text, nullable=False)
    bot_response = db.Column(db.Text, nullable=False) 