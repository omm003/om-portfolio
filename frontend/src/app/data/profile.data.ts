/**
 * Website content for Om Prakash Pradhan.
 *
 * Every fact here comes from OM.pdf (the official CV), OM_PROFILE_NOTES.md, or
 * the public repository descriptions on github.com/omm003. Keep this file in
 * sync with backend/knowledge/OM_PROFILE_NOTES.md when the profile changes;
 * the notes file is what the AI assistant answers from.
 */
import {
  Achievement,
  Certification,
  Education,
  Experience,
  InterestCard,
  LeadershipRole,
  Project,
  ProjectCategory,
  SkillCategory,
} from './profile.models';

export const PROFILE = {
  name: 'Om Prakash Pradhan',
  firstName: 'Om',
  headline: ['AI/ML Engineer', 'NLP & LLM Developer', 'GenAI Specialist', 'Data Engineer'],
  location: 'Bhubaneswar, Odisha, India',
  email: 'ommprakashpradhan1@gmail.com',
  phone: '+91 7749025505',
  github: 'https://github.com/omm003',
  linkedin: 'https://linkedin.com/in/om-prakash-pradhan-a525a832b',
  portrait: '/images/om-portrait.jpeg',
  cvUrl: '/cv/OM_Prakash_Pradhan_CV.pdf',
  cvFileName: 'OM_Prakash_Pradhan_CV.pdf',
  intro:
    'B.Tech Computer Science graduate from KIIT University (2022–2026) building end-to-end AI systems, from RAG pipelines and LLM agents to full-stack Angular dashboards powered by FastAPI.',
} as const;

export const ABOUT = {
  introduction:
    'I am an AI/ML engineer focused on Generative AI, large language models and NLP. I build end-to-end AI systems: retrieval-augmented assistants, LangChain and LangGraph multi-agent workflows, computer-vision systems and full-stack data dashboards.',
  academic:
    'I completed my B.Tech in Computer Science and Engineering at KIIT University, Bhubaneswar (2022–2026). Before that I studied at Vikash Residential School, Bhubaneswar, where I finished Class X (CBSE) in 2020 and Class XII (CBSE) in 2022.',
  professional:
    'In 2024 I completed a government-certified AI/ML industrial training at CTTC (Ministry of MSME), where I built a real-time face recognition and attendance system. The same year I completed Udemy programmes in Generative AI with LangChain & Hugging Face, the Data Science, ML, DL & NLP bootcamp, and Angular.',
  ambitions:
    'I am seeking a fresher role in AI/ML, Generative AI, NLP or Data Engineering.',
  strengths: [
    { title: 'End-to-end builder', detail: 'From data and model training to APIs, Docker and cloud deployment.', icon: 'rocket' },
    { title: 'GenAI & RAG focus', detail: 'LangChain, LangGraph, vector databases and prompt engineering.', icon: 'sparkles' },
    { title: 'Leadership', detail: 'Elected Deputy Head Boy and Prefect, leading discipline, mentorship and student welfare.', icon: 'users' },
    { title: 'Athlete’s discipline', detail: 'Athlete of the Year with gold medals in sprints, long jump and relays.', icon: 'trophy' },
  ],
  stats: [
    { value: '7.68', label: 'CGPA at KIIT' },
    { value: '4', label: 'Certifications' },
    { value: '5', label: 'Gold medal events' },
    { value: '>92%', label: 'Face recognition accuracy' },
  ],
} as const;

export const EXPERIENCE: Experience[] = [
  {
    role: 'AI / ML Engineer Trainee',
    organisation: 'CTTC, Ministry of MSME, Govt. of India',
    location: 'Bhubaneswar',
    start: 'Jun 2024',
    end: 'Aug 2024',
    type: 'Industrial Training',
    description: 'Government-certified AI/ML industrial training programme.',
    highlights: [
      'Built a real-time Face Recognition & Attendance System using FaceNet, OpenCV and dlib, achieving >92% accuracy across 50+ face profiles.',
      'Gained hands-on experience in Python, ML algorithms, deep learning (CNN, RNN), NLP pipelines, computer vision and Linux-based AI development environments.',
      'Delivered an end-to-end AI project (data collection, model training, evaluation and deployment) simulating a production AI engineering workflow.',
    ],
    skills: ['Python', 'FaceNet', 'OpenCV', 'dlib', 'CNN', 'RNN', 'NLP', 'Linux'],
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'languages',
    title: 'Programming Languages',
    icon: 'code',
    description: 'Core languages for AI, data and web development.',
    skills: ['Python', 'Java', 'SQL', 'JavaScript', 'TypeScript', 'Bash / Linux (Ubuntu)'],
  },
  {
    id: 'genai',
    title: 'Generative AI & LLMs',
    icon: 'sparkles',
    description: 'Building LLM applications, agents and retrieval pipelines.',
    skills: ['LangChain', 'LangGraph', 'RAG', 'Prompt Engineering', 'OpenAI API', 'Hugging Face', 'FAISS', 'ChromaDB', 'Pinecone'],
  },
  {
    id: 'ml-dl',
    title: 'Machine Learning & Deep Learning',
    icon: 'brain',
    description: 'Classical ML through modern neural architectures.',
    skills: ['TensorFlow', 'PyTorch', 'Keras', 'Scikit-learn', 'XGBoost', 'Random Forest', 'SVM', 'CNNs', 'RNNs', 'LSTMs', 'Transformers', 'Feature Engineering'],
  },
  {
    id: 'nlp-cv',
    title: 'NLP & Computer Vision',
    icon: 'scan-face',
    description: 'Language understanding and visual recognition.',
    skills: ['BERT', 'spaCy', 'NLTK', 'Word2Vec', 'GloVe', 'OpenCV', 'FaceNet', 'dlib', 'Image Classification', 'Object Detection', 'Transfer Learning (VGG16, ResNet50)'],
  },
  {
    id: 'data',
    title: 'Data Analytics & Visualisation',
    icon: 'chart',
    description: 'EDA, BI dashboards and data storytelling.',
    skills: ['Pandas', 'NumPy', 'EDA', 'Power BI', 'Matplotlib', 'Seaborn', 'Chart.js', 'D3.js', 'Dashboards & Data Storytelling'],
  },
  {
    id: 'cloud',
    title: 'Cloud & DevOps',
    icon: 'cloud',
    description: 'Shipping and deploying AI services.',
    skills: ['AWS (S3, EC2, SageMaker basics)', 'GCP (Vertex AI basics)', 'Docker', 'Git', 'GitHub', 'REST APIs'],
  },
  {
    id: 'fullstack',
    title: 'Full-Stack Development',
    icon: 'layers',
    description: 'APIs, databases and modern frontends.',
    skills: ['Angular', 'FastAPI', 'MySQL', 'SQLite', 'Linux CLI', 'Jupyter', 'VS Code', 'Google Colab'],
  },
];

export const PROJECT_CATEGORIES: ProjectCategory[] = ['GenAI & RAG', 'NLP', 'Computer Vision', 'Full-Stack & Analytics'];

export const PROJECTS: Project[] = [
  {
    id: 'twiggy-genie',
    title: 'Twiggy Genie',
    categories: ['GenAI & RAG', 'Full-Stack & Analytics'],
    summary:
      'A food-ordering commerce backend (search with delivery ETA, carts, orders, live status simulator) with a remote MCP server at /mcp using per-user bearer tokens, usable from Claude and Cursor. Genie, a streaming web agent, runs on the same MCP tools.',
    tags: ['TypeScript', 'Node.js', 'MCP', 'React', 'PostgreSQL', 'Docker', 'Groq', 'Gemini', 'Render'],
    architecture: [
      'One Node/TypeScript service with three parts: the commerce API, a remote Streamable HTTP MCP server at /mcp, and the Genie web agent.',
      'Genie is an MCP client of the same server: streaming chat, a visible tool-call trace, a live cart and live order tracking over SSE.',
      'Multi-turn edits, one clarifying question for vague requests, voice ordering, Hinglish, group orders, and usual-order memory.',
      'Free-tier model failover from Groq to Gemini (and OpenRouter) when a model hits a rate limit.',
      'Safety rules enforced in code, not the prompt: allergen, diet and budget checks, a single-use confirmation id bound to the exact cart before any order, a second confirmation above Γé╣2,000, and sanitised prompt injections.',
      'Deployed as a Docker image on Render with a Neon Postgres database; CI runs typecheck, tests and a Docker boot check.',
    ],
    contributions: ['Built the commerce API, MCP server, Genie agent, web app, evaluation suite and deployment.'],
    highlights: ['Eval passed 25/25 intents with 0 constraint violations.'],
    links: [
      { label: 'Live app', url: 'https://twiggy-genie-i53x.onrender.com' },
      { label: 'GitHub', url: 'https://github.com/omm003/twiggy-genie' },
    ],
  },
  {
    id: 'sail-tender-ai-rag',
    title: 'SAIL Tender AI RAG',
    categories: ['GenAI & RAG'],
    summary: 'A Retrieval-Augmented Generation project. The full write-up is being prepared and will be published here soon.',
    tags: ['RAG', 'Generative AI'],
    architecture: [],
    contributions: [],
    highlights: [],
    links: [],
    pending: true,
  },
  {
    id: 'kiit-gpt',
    title: 'KIIT-GPT',
    categories: ['GenAI & RAG', 'NLP'],
    summary:
      'An AI-driven conversational assistant built with Hugging Face Transformers and modern NLP techniques that answers academic, programming and general student queries.',
    tags: ['Python', 'Hugging Face Transformers', 'NLP', 'Streamlit', 'Jupyter'],
    architecture: [
      'Conversational assistant built on Hugging Face Transformers.',
      'Streamlit edition (KIIT-GPT-STREAMLIT) tailored to KIIT University: academics, campus facilities, events, departments, student life and examinations.',
    ],
    contributions: [],
    highlights: [],
    links: [
      { label: 'KIIT-GPT', url: 'https://github.com/omm003/KIIT-GPT' },
      { label: 'Streamlit edition', url: 'https://github.com/omm003/KIIT-GPT-STREAMLIT-' },
    ],
  },
  {
    id: 'document-assistant',
    title: 'AI-Powered Intelligent Document Assistant',
    categories: ['GenAI & RAG', 'NLP', 'Computer Vision', 'Full-Stack & Analytics'],
    summary:
      'A full-stack Generative AI app for document Q&A with LangChain and LangGraph multi-agent workflows and a conversational interface supporting PDF and Word uploads.',
    tags: ['LangChain', 'LangGraph', 'RAG', 'BERT', 'FAISS', 'FaceNet', 'ResNet50', 'FastAPI', 'Docker', 'AWS S3'],
    architecture: [
      'RAG pipeline with FAISS for semantic search over uploaded documents.',
      'LangGraph multi-agent workflows behind a conversational AI interface.',
      'Fine-tuned BERT for document classification and named-entity recognition.',
      'FaceNet face authentication for secure access.',
      'FastAPI backend with SQLite for query history and access logging; files stored on AWS S3; containerised with Docker.',
    ],
    contributions: [
      'Built the full-stack application end to end: retrieval pipeline, agents, NLP models, authentication and deployment.',
    ],
    highlights: ['89%+ accuracy for BERT document classification and NER.'],
    links: [{ label: 'GitHub', url: 'https://github.com/omm003/AI-Powered-Intelligent-Document-Assistant' }],
  },
  {
    id: 'ai-analytics-dashboard',
    title: 'AI Analytics Dashboard',
    categories: ['Full-Stack & Analytics', 'NLP'],
    summary:
      'A full-stack AI web app with an Angular dashboard for real-time ML predictions (Random Forest, XGBoost, neural networks) served through FastAPI REST APIs.',
    tags: ['Angular', 'FastAPI', 'XGBoost', 'TensorFlow', 'Hugging Face', 'MySQL', 'Power BI', 'Docker', 'GCP Vertex AI'],
    architecture: [
      'Angular dashboard consuming Python FastAPI REST APIs for live predictions.',
      'Hugging Face Transformers for live sentiment analysis and NER.',
      'Interactive Power BI reports for business analytics on MySQL data.',
      'Containerised with Docker; model inference deployed on GCP Vertex AI.',
    ],
    contributions: ['Built the dashboard, ML inference APIs, NLP integration, BI reports and cloud deployment.'],
    highlights: ['Cloud-native AI deployment on GCP Vertex AI.'],
    links: [{ label: 'GitHub', url: 'https://github.com/omm003/ai_dashboard' }],
  },
  {
    id: 'face-recognition',
    title: 'Face Recognition System',
    categories: ['Computer Vision'],
    summary:
      'A real-time face recognition and attendance system that detects and identifies faces from images or a live webcam using FaceNet, OpenCV and dlib.',
    tags: ['Python', 'OpenCV', 'FaceNet', 'dlib', 'Deep Learning'],
    architecture: [
      'Real-time face detection with OpenCV.',
      'Face encodings with FaceNet and dlib, stored and compared for identification.',
      'Simple enrolment flow for adding new faces.',
    ],
    contributions: ['Delivered end to end during the CTTC AI/ML industrial training: data collection, training, evaluation and deployment.'],
    highlights: ['>92% accuracy across 50+ face profiles.'],
    links: [{ label: 'GitHub', url: 'https://github.com/omm003/face_recognization_system' }],
    context: 'Built during CTTC industrial training (Jun–Aug 2024)',
  },
];

export const EDUCATION: Education[] = [
  {
    institution: 'KIIT University',
    qualification: 'B.Tech, Computer Science & Engineering',
    location: 'Bhubaneswar',
    period: '2022 – 2026',
    score: '7.68 / 10',
    scoreLabel: 'CGPA',
  },
  {
    institution: 'Vikash Residential School',
    qualification: 'Class XII, CBSE',
    location: 'Bhubaneswar',
    period: '2022',
    score: '77.3%',
    scoreLabel: 'Score',
  },
  {
    institution: 'Vikash Residential School',
    qualification: 'Class X, CBSE',
    location: 'Bhubaneswar',
    period: '2020',
    score: '88.6%',
    scoreLabel: 'Score',
  },
];

export const CERTIFICATIONS: Certification[] = [
  { title: 'Industrial Training: AI & ML', issuer: 'CTTC, Ministry of MSME, Govt. of India', year: '2024' },
  { title: 'Complete Generative AI with LangChain & Hugging Face', issuer: 'Udemy · Krish Naik', year: '2024' },
  { title: 'Complete Data Science, ML, DL & NLP Bootcamp', issuer: 'Udemy · Krish Naik', year: '2024' },
  { title: 'Angular: The Complete Guide', issuer: 'Udemy · Maximilian Schwarzmüller', year: '2024' },
];

export const ACHIEVEMENTS: Achievement[] = [
  { title: 'Athlete of the Year', detail: 'Awarded Athlete of the Year.', icon: 'trophy', tier: 'highlight' },
  { title: '100m Sprint', detail: 'Gold medal', icon: 'medal', tier: 'gold' },
  { title: '200m Sprint', detail: 'Gold medal', icon: 'medal', tier: 'gold' },
  { title: 'Long Jump', detail: 'Gold medal', icon: 'medal', tier: 'gold' },
  { title: '4×100m Relay', detail: 'Gold medal', icon: 'medal', tier: 'gold' },
  { title: '4×400m Relay', detail: 'Gold medal', icon: 'medal', tier: 'gold' },
  { title: 'National & State Level', detail: 'Competed in javelin, long jump and relay.', icon: 'flag', tier: 'participation' },
];

export const LEADERSHIP: LeadershipRole[] = [
  { title: 'Vice Prefect / Prefect', period: 'Class X & XII', detail: 'Elected leadership in discipline, mentorship and student welfare.' },
  { title: 'Deputy Head Boy', period: 'Class XII', detail: 'Elected school leadership role.' },
];

/** Empty `items` render as "coming soon" placeholders until Om approves the content. */
export const INTERESTS: InterestCard[] = [
  { title: 'Technology Interests', icon: 'cpu', items: ['Generative AI & LLMs', 'RAG systems', 'NLP', 'Computer vision', 'Data engineering'] },
  { title: 'Fitness', icon: 'dumbbell', items: ['Sprinting (100m, 200m)', 'Long jump', 'Relays', 'Javelin'] },
  { title: 'Future Ambitions', icon: 'target', items: ['A fresher role in AI/ML, GenAI, NLP or Data Engineering'] },
  { title: 'Hobbies', icon: 'heart', items: [] },
  { title: 'Values', icon: 'compass', items: [] },
];
