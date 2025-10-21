import os
from typing import List, Dict, Optional, Callable
import chromadb
from chromadb.config import Settings
from langchain_community.embeddings import HuggingFaceEmbeddings

# Wrapper to ensure __call__ signature matches ChromaDB requirements
class ChromaCompatibleEmbeddingFunction:
    def __init__(self, embedding_model):
        self.embedding_model = embedding_model
    def __call__(self, input):
        return self.embedding_model.embed_documents(input)

from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.document_loaders import PyPDFLoader

class VectorStoreManager:
    def __init__(self, persist_directory: str):
        """Initialize the vector store manager with a persistent directory."""
        self.persist_directory = persist_directory
        self.client = chromadb.PersistentClient(
            path=persist_directory,
            settings=Settings(allow_reset=True)
        )

    def _get_or_create_collection(self, namespace: str, embedding_function) -> chromadb.Collection:
        """Get or create a ChromaDB collection for a specific namespace."""
        try:
            return self.client.get_collection(name=namespace)
        except ValueError:
            return self.client.create_collection(
                name=namespace,
                embedding_function=embedding_function
            )

    def add_texts_to_subject_collection(
        self,
        namespace: str,
        texts: List[str],
        metadatas: List[Dict],
        embedding_model_name: str
    ) -> None:
        """Add texts to a subject-specific collection."""
        embedding_function = HuggingFaceEmbeddings(model_name=embedding_model_name)
        embedding_function = ChromaCompatibleEmbeddingFunction(embedding_function)
        collection = self._get_or_create_collection(namespace, embedding_function)
        
        # Add texts with metadata
        collection.add(
            documents=texts,
            metadatas=metadatas,
            ids=[f"doc_{i}" for i in range(len(texts))]
        )

    def process_subject_pdfs(
        self,
        namespace: str,
        pdf_paths: List[str],
        embedding_model_name: str,
        progress_callback: Optional[Callable[[int, int], None]] = None
    ) -> bool:
        """Process PDFs for a specific subject and store in its namespace."""
        try:
            # Load embedding model
            embedding_function = HuggingFaceEmbeddings(model_name=embedding_model_name)
            embedding_function = ChromaCompatibleEmbeddingFunction(embedding_function)
            
            # Try to delete existing collection
            try:
                self.client.delete_collection(name=namespace)
            except ValueError:
                pass  # Collection didn't exist
            
            # Create new collection
            collection = self.client.create_collection(
                name=namespace,
                embedding_function=embedding_function
            )
            
            # Process PDFs
            docs = []
            total_files = len(pdf_paths)
            
            for i, pdf_path in enumerate(pdf_paths):
                loader = PyPDFLoader(pdf_path)
                docs.extend(loader.load())
                
                if progress_callback:
                    progress_callback(i + 1, total_files)
            
            # Split documents
            text_splitter = RecursiveCharacterTextSplitter(
                chunk_size=1500,
                chunk_overlap=150
            )
            split_docs = text_splitter.split_documents(docs)
            
            # Add to collection
            collection.add(
                documents=[doc.page_content for doc in split_docs],
                metadatas=[doc.metadata for doc in split_docs],
                ids=[f"chunk_{i}" for i in range(len(split_docs))]
            )
            
            return True
            
        except Exception as e:
            print(f"Error processing PDFs: {str(e)}")
            return False

    def query_collection(
        self,
        namespace: str,
        query_text: str,
        embedding_model_name: str,
        k: int = 5
    ) -> List[str]:
        """Query a subject-specific collection."""
        try:
            embedding_function = HuggingFaceEmbeddings(model_name=embedding_model_name)
            embedding_function = ChromaCompatibleEmbeddingFunction(embedding_function)
            collection = self.client.get_collection(
                name=namespace,
                embedding_function=embedding_function
            )
            
            # Ensure we do not request more results than exist in the collection
            doc_count = collection.count()
            n_results = min(k, doc_count)
            results = collection.query(
                query_texts=[query_text],
                n_results=n_results
            )
            return results['documents'][0] if results['documents'] else []
            
        except Exception as e:
            print(f"Error querying collection: {str(e)}")
            return []

    def collection_exists(self, namespace: str) -> bool:
        """Check if a collection exists."""
        try:
            self.client.get_collection(name=namespace)
            return True
        except ValueError:
            return False

    def delete_subject_collection(self, namespace: str) -> bool:
        """Delete a subject-specific collection."""
        try:
            self.client.delete_collection(name=namespace)
            return True
        except Exception as e:
            print(f"Error deleting collection: {str(e)}")
            return False 