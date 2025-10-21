import os
from typing import Optional, List
import google.generativeai as genai
from groq import Groq
from VectorDB import VectorStoreManager

class RAGProcessor:
    def __init__(
        self,
        vector_store_manager: VectorStoreManager,
        gemini_api_key: str,
        groq_api_key: str,
        default_llm_model: str,
        embedding_model_name: str,
        rag_prompt_template: str
    ):
        """Initialize the RAG processor with configuration."""
        self.vector_store_manager = vector_store_manager
        self.default_llm_model = default_llm_model
        self.embedding_model_name = embedding_model_name
        self.rag_prompt_template = rag_prompt_template
        
        # Configure LLM clients
        genai.configure(api_key=gemini_api_key)
        self.groq_client = Groq(api_key=groq_api_key)

    def _generate_rag_prompt(self, query: str, context: str) -> str:
        """Generate the RAG prompt with context and query."""
        return self.rag_prompt_template.format(
            context=context,
            query=query
        )

    def _get_relevant_context(
        self,
        namespace: str,
        query: str,
        k: int = 6
    ) -> str:
        """Get relevant context from the vector store."""
        context_docs = self.vector_store_manager.query_collection(
            namespace=namespace,
            query_text=query,
            embedding_model_name=self.embedding_model_name,
            k=k
        )
        
        if not context_docs:
            return ""
        
        return "\n".join(context_docs)

    def _generate_llm_answer(
        self,
        prompt: str,
        model_name: Optional[str] = None
    ) -> str:
        """Generate an answer using the specified LLM."""
        model_name = model_name or self.default_llm_model
        
        if model_name == 'gemini-pro':
            model = genai.GenerativeModel(model_name='gemini-pro')
            response = model.generate_content(prompt)
            return response.text
        else:
            # Use Groq for other models
            chat_completion = self.groq_client.chat.completions.create(
                messages=[{
                    "role": "user",
                    "content": prompt,
                }],
                model=model_name,
            )
            return chat_completion.choices[0].message.content

    def process_subject(
        self,
        subject_id: int,
        subject_namespace: str,
        pdf_file_paths: List[str]
    ) -> bool:
        """Process PDFs for a subject and update vector store."""
        try:
            success = self.vector_store_manager.process_subject_pdfs(
                namespace=subject_namespace,
                pdf_paths=pdf_file_paths,
                embedding_model_name=self.embedding_model_name
            )
            return success
        except Exception as e:
            print(f"Error processing subject {subject_id}: {str(e)}")
            return False

    def answer_query(
        self,
        subject_namespace: str,
        query: str,
        llm_model_override: Optional[str] = None
    ) -> str:
        """Generate an answer for a query using RAG."""
        # Get relevant context
        context = self._get_relevant_context(subject_namespace, query)
        
        if not context:
            print(f"[RAG] No relevant context found for query: {query}")
            return "I couldn't find relevant information for your query in the provided documents."
        
        # Generate RAG prompt
        prompt = self._generate_rag_prompt(query, context)
        # DEBUG LOGGING DISABLED - uncomment to enable
        # print("\n========== RAG DEBUG LOG ==========")
        # print(f"Query: {query}")
        # print(f"Context:\n{context}")
        # print(f"Prompt:\n{prompt}")
        # print("===================================\n")
        
        # Generate answer
        answer = self._generate_llm_answer(
            prompt,
            model_name=llm_model_override
        )
        
        return answer 