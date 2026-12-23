<!--
=====================================================================
OM_PROFILE_NOTES.md: approved knowledge for "Om's AI Assistant"
=====================================================================

HOW THIS FILE IS USED
- This file and OM.pdf are the ONLY sources the chatbot answers from.
- If this file and OM.pdf disagree, THIS FILE WINS. Put the latest
  approved figures here (e.g. an updated CGPA) and the assistant will
  prefer them over the CV.
- Anything inside HTML comments (like this block) is stripped before
  indexing. It is never seen by the assistant.
- Sections that are empty after comments are removed are skipped.

HOW TO EDIT
1. Write in plain, factual sentences. One topic per "##" section.
   Use "###" for sub-topics. Headings are stored as source metadata.
2. Only write things Om has approved for public sharing. Do NOT add
   private data (home address, ID numbers, family details, etc.).
3. Replace or delete a placeholder comment when you fill a section.
4. After editing, re-index:
       cd backend
       python -m scripts.ingest
   Re-indexing is idempotent: unchanged chunks are kept, edited chunks
   are replaced, removed chunks are deleted.

Facts below were pre-filled from OM.pdf and from the public repository
descriptions on github.com/omm003. Om should review every line.
=====================================================================
-->

# Om Prakash Pradhan: Approved Profile Notes

Last reviewed: <!-- YYYY-MM-DD, update whenever you edit this file -->

## Introduction

Om Prakash Pradhan is an AI/ML Engineer, NLP & LLM Developer, Generative AI Specialist and Data Engineer based in Bhubaneswar, Odisha, India.
He completed his B.Tech in Computer Science and Engineering at KIIT University (2022–2026).
He builds end-to-end AI systems, from Retrieval-Augmented Generation (RAG) pipelines to full-stack Angular dashboards backed by FastAPI.
He is seeking a fresher role in AI/ML, Generative AI, NLP or Data Engineering.

<!-- Optional: add a short first-person introduction Om has approved. -->

## Contact and Profiles

- Email: ommprakashpradhan1@gmail.com
- Location: Bhubaneswar, Odisha, India
- GitHub: https://github.com/omm003
- LinkedIn: https://linkedin.com/in/om-prakash-pradhan-a525a832b

## Education

### B.Tech in Computer Science and Engineering, KIIT University

- Institution: KIIT University, Bhubaneswar
- Duration: 2022–2026
- CGPA: 7.68 / 10.0
<!-- Update the CGPA here if a newer approved figure exists. This file
     overrides the CV, so the assistant will use the value written here. -->

### Class XII (CBSE), Vikash Residential School

- School: Vikash Residential School, Bhubaneswar
- Year: 2022
- Score: 77.3%

### Class X (CBSE), Vikash Residential School

- School: Vikash Residential School, Bhubaneswar
- Year: 2020
- Score: 88.6%

## Academic Journey

<!-- Describe the academic journey in Om's own approved words: why he
     chose Computer Science, favourite subjects, academic milestones,
     final-year project, etc. Leave empty until approved. -->

## Professional Experience

### AI / ML Engineer Trainee, CTTC (Industrial Training)

- Type: Government-certified industrial training (not full-time employment)
- Organisation: Central Tool Room & Training Centre (CTTC), Ministry of MSME, Government of India
- Location: Bhubaneswar
- Dates: June 2024 – August 2024
- Built a real-time Face Recognition and Attendance System using FaceNet, OpenCV and dlib, achieving more than 92% accuracy across 50+ face profiles.
- Gained hands-on experience in Python, machine learning algorithms, deep learning (CNN, RNN), NLP pipelines, computer vision and Linux-based AI development environments.
- Delivered an end-to-end AI project covering data collection, model training, evaluation and deployment, simulating a production AI engineering workflow.

<!-- Add any other verified internships or jobs here with exact dates,
     and state clearly whether each one is training, an internship or
     employment. -->

## Projects

### Twiggy Genie

- Summary: A food-ordering commerce backend (search with delivery ETA, carts, orders, live status simulator) with a remote MCP server at /mcp using per-user bearer tokens, usable from Claude and Cursor. Genie is a streaming web agent built on the same MCP tools.
- Features: multi-turn edits, one clarifying question for vague requests, live cart and order tracking, voice ordering, Hinglish, group orders, usual-order memory, and free Groq-to-Gemini model failover.
- Safety: every rule is enforced in code, not the prompt. This includes allergen, diet and budget checks, a single-use confirmation id bound to the exact cart before any order, a second yes above Γé╣2,000, and stripped prompt injections.
- Result: the evaluation passed 25/25 intents with 0 constraint violations.
- Tech stack: TypeScript, Node.js, MCP, React, PostgreSQL (Neon), Docker, Groq, Gemini, Render
- Live app: https://twiggy-genie-i53x.onrender.com (free plan, so the first request after idle can take up to a minute)
- Repository: https://github.com/omm003/twiggy-genie

### SAIL Tender AI RAG

<!-- Om: please describe this project. Suggested fields:
     - Summary (2-3 sentences)
     - Problem it solves
     - Architecture (data sources, chunking, embeddings, vector store, LLM)
     - Tech stack
     - Om's contributions
     - Verified results / metrics (only real ones)
     - Public repository URL (only if it exists)
     The assistant will say it has no verified information until this
     section is filled in. -->

### KIIT-GPT

- Summary: KIIT-GPT is an AI-driven conversational assistant built with Hugging Face Transformers and modern NLP techniques. It answers academic, programming and general student queries.
- A related Streamlit version, KIIT-GPT-STREAMLIT, is an assistant designed for KIIT students that answers questions about KIIT University, including academics, campus facilities, events, departments, student life and examinations.
- Tech stack: Python, Hugging Face Transformers, NLP, Jupyter Notebook, Streamlit
- Repository: https://github.com/omm003/KIIT-GPT
- Streamlit repository: https://github.com/omm003/KIIT-GPT-STREAMLIT-

<!-- Add architecture details, Om's contributions and any verified results. -->

### AI-Powered Intelligent Document Assistant

- Summary: A full-stack Generative AI application for document question answering, using LangChain and LangGraph multi-agent workflows with a conversational interface that supports PDF and Word uploads.
- Architecture: RAG pipeline with FAISS for semantic search; fine-tuned BERT for document classification and named-entity recognition (89%+ accuracy); FaceNet face authentication for secure access; FastAPI backend with SQLite for query history and access logging; documents stored on AWS S3; containerised with Docker.
- The public repository also describes OCR, NLP document intelligence, analytics and support for multiple LLM providers, built with Angular 19 and FastAPI.
- Tech stack: LangChain, LangGraph, RAG, BERT, FAISS, FaceNet, CNN (ResNet50), FastAPI, Docker, AWS S3, Angular
- Repository: https://github.com/omm003/AI-Powered-Intelligent-Document-Assistant

### AI Analytics Dashboard

- Summary: A full-stack AI web application with an Angular dashboard for real-time machine learning predictions (Random Forest, XGBoost, neural networks) served through Python FastAPI REST APIs.
- Integrated Hugging Face Transformers for live sentiment analysis and NER, and built interactive Power BI reports for business analytics on MySQL data.
- Containerised with Docker; ML model inference deployed on GCP Vertex AI.
- Tech stack: Angular, FastAPI, XGBoost, TensorFlow, Hugging Face, MySQL, Power BI, Docker, GCP Vertex AI
- Repository: https://github.com/omm003/ai_dashboard

### Face Recognition System

- Summary: A Python face recognition system that detects and identifies faces in real time from images or a live webcam using computer vision. It stores and compares facial encodings, makes it easy to add new faces, and suits attendance automation and security use cases.
- Built during the CTTC AI/ML industrial training as a Face Recognition and Attendance System using FaceNet, OpenCV and dlib, achieving more than 92% accuracy across 50+ face profiles.
- Tech stack: Python, OpenCV, FaceNet, dlib, face encodings, deep learning
- Repository: https://github.com/omm003/face_recognization_system

## Technical Skills

- Languages: Python, Java, SQL, JavaScript, TypeScript, Bash / Linux (Ubuntu)
- Generative AI and LLMs: LangChain, LangGraph, RAG, Prompt Engineering, OpenAI API, Hugging Face, FAISS, ChromaDB, Pinecone
- Deep Learning and NLP: TensorFlow, PyTorch, Keras, BERT, Transformers, CNNs, RNNs, LSTMs, spaCy, NLTK, Word2Vec, GloVe
- Computer Vision: OpenCV, FaceNet, dlib, image classification, object detection, transfer learning (VGG16, ResNet50)
- Data Science and ML: Scikit-learn, Pandas, NumPy, Matplotlib, Seaborn, XGBoost, Random Forest, SVM, EDA, feature engineering
- BI and Visualisation: Power BI, Matplotlib, Seaborn, Chart.js, D3.js, dashboards and data storytelling
- Cloud and DevOps: AWS (S3, EC2, SageMaker basics), GCP (Vertex AI basics), Docker, Git, GitHub, REST APIs
- Full Stack and Tools: Angular, FastAPI, MySQL, SQLite, Linux CLI, Jupyter, VS Code, Google Colab

## Certifications

- Industrial Training in AI & ML, CTTC, Ministry of MSME, Government of India (2024)
- Complete Generative AI with LangChain & Hugging Face, Udemy, instructor Krish Naik (2024)
- Complete Data Science, ML, DL & NLP Bootcamp, Udemy, instructor Krish Naik (2024)
- Angular: The Complete Guide, Udemy, instructor Maximilian Schwarzmüller (2024)

## Sports and Achievements

- Athlete of the Year.
- Gold medals in the 100m sprint, 200m sprint, long jump, 4x100m relay and 4x400m relay.
- Participated at national and state level in javelin, long jump and relay.

<!-- Add the school/college, year and level for each medal if Om wants
     those details shared. -->

## Leadership

- Deputy Head Boy in Class XII.
- Vice Prefect / Prefect in Class X and Class XII: elected leadership roles covering discipline, mentorship and student welfare.

## Personal Interests

### Hobbies

<!-- Approved hobbies only. Leave empty if not shared. -->

### Fitness

- Om has a strong athletics background: sprinting (100m, 200m), long jump, relays and javelin.
<!-- Add current fitness routine or sports Om wants to share. -->

### Technology Interests

- Generative AI, large language models, RAG systems, NLP, computer vision and data engineering.

### Values

<!-- Approved personal values, e.g. in Om's own words. -->

## Career Goals and Ambitions

- Seeking a fresher role in AI/ML, Generative AI, NLP or Data Engineering.
<!-- Add longer-term ambitions Om has approved. -->

## Career Updates

<!-- Latest news: new roles, offers, publications, hackathons, etc.
     Include dates. Newer information here overrides the CV. -->
