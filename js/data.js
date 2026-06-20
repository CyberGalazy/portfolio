/* ============================================================================
 * data.js — PORTFOLIO CONTENT
 * ----------------------------------------------------------------------------
 * All personal content lives here. Edit values to update the site.
 * (TODO: add GitHub profile URL + per-project repo links where marked.)
 * ========================================================================== */

const portfolioData = {
  // --- Basic profile -------------------------------------------------------
  profile: {
    name: "Gauransh Kumar",
    handle: "gauransh-kumar",          // shown in the prompt -> gauransh-kumar@portfolio
    title: "Data Science and ML Engineer",
    tagline: "I learn and I build.",
    location: "Pune, India",
    email: "kumar.gauransh@gmail.com",
    available: false,
  },

  // --- About / bio ---------------------------------------------------------
  about: [
    "I'm a passionate Data Science and ML Engineer with a strong foundation in Python, machine learning, and AI. I thrive on solving complex problems and building impactful projects that leverage data to drive insights and innovation.",
    "With hands-on experience in developing ML pipelines, building language models from scratch, and deploying applications on AWS, I enjoy the entire lifecycle of data-driven solutions — from data collection and cleaning to model training and deployment.",
    "I'm always eager to learn new technologies and techniques in the rapidly evolving field of AI and data science, and I'm excited to contribute my skills to meaningful projects that make a difference.",
    "I am also into automation and full-stack development, with experience building dashboards and bots to streamline workflows. Whether it's a data science project, an AI application, or a web app, I love the process of creating something from scratch and seeing it come to life.",
  ],

  // --- Skills (grouped) ----------------------------------------------------
  skills: {
    Languages:       ["Python", "SQL", "Java"],
    "ML & Data":     ["Scikit-learn", "TensorFlow", "Pandas", "NumPy", "Matplotlib", "NLP", "Deep Learning"],
    "AI / LLM":      ["Transformers", "LangChain"],
    "Web & Apps":    ["Flask", "Streamlit", "Plotly", "HTML/CSS"],
    "Tools & MLOps": ["Git", "AWS EC2", "MLOps Pipelines", "Jupyter", "Selenium", "BeautifulSoup"],
    Quant:           ["Financial Engineering", "WorldQuant BRAIN", "Alpha Design & Backtesting"],
  },

  // --- Projects ------------------------------------------------------------
  // TODO: add a `link` to each project's GitHub repo when available.
  projects: [

        {
      name: "Network Security — Phishing Detection Pipeline",
      description: "Production-grade ML pipeline for phishing-URL detection with modular data ingestion, transformation, and training stages, deployed on AWS EC2.",
      tech: ["Python", "Scikit-learn", "AWS EC2", "MLOps"],
      link: "https://github.com/CyberGalazy/networksecurity",
    },
    {
      name: "Mini-LLM — Decoder-only Transformer (from scratch)",
      description: "A GPT-style decoder language model built from scratch following \"Attention Is All You Need\" — multi-head self-attention, positional encodings, and autoregressive text generation.",
      tech: ["Python", "Transformer architecture", "from scratch"],
      link: "https://github.com/CyberGalazy/LLM-OpenWebCorpus/blob/main/gpt_v2_openwebtext.ipynb",
    },
    {
      name: "Bigram Language Model (from scratch)",
      description: "A character-level bigram language model built as the stepping stone toward the Transformer — a hands-on intro to tokenization, embeddings, and autoregressive sampling.",
      tech: ["Python", "Language modeling", "from scratch"],
      link: "https://github.com/CyberGalazy/Bigram-Language-Model",
    },
    
    {
      name: "AttendQR — Smart Attendance System (Innovex 2026)",
      description: "Full-stack attendance dashboard with auto-rotating QR codes (7-sec refresh), GPS & IP tracking, and anomaly detection to block proxy attendance.",
      tech: ["Flask", "HTML/CSS", "Ngrok"],
      link: "https://github.com/CyberGalazy/QRAttend",
    },
    {
      name: "Stock-Price Predictor",
      description: "LSTM-based web app forecasting stock prices 1–30 days ahead, with interactive Plotly charts and accuracy metrics.",
      tech: ["Streamlit", "TensorFlow", "Yahoo Finance API", "Plotly"],
      link: "https://github.com/CyberGalazy/stockpredictor_one",
    },
    {
      name: "IPL Win Predictor",
      description: "ML app predicting IPL match outcomes using L1-regularized logistic regression with a live win-probability display.",
      tech: ["Python", "Streamlit", "Scikit-learn", "Pandas"],
      link: "https://github.com/CyberGalazy/IPLPredictor",
    },  
  ],

  // --- Experience ----------------------------------------------------------
  experience: [
    {
      role: "Technology Intern",
      company: "The Souled Store, Mumbai",
      period: "May 2026 — Present",
      highlights: [
        "As a Tech Intern at The Souled Store, I contribute to building internal automation solutions that improve operational efficiency across teams.",
        "My work involves developing Slack bots and full-stack dashboards to streamline Product Lifecycle Management (PLM) processes",
        "automate repetitive workflows , and provide better visibility into product -related data. Through handling large datasets, integrating systems",
        "and understanding cross-functional workflows , I help enable faster decision-making and more efficient collaboration between business and",
        "technology teams while gaining hands-on experience in software development, automation, and data-driven problem solving."
      ],
    },
      {
      role: "Data Science Intern",
      company: "Ardour Analytics, Mumbai",
      period: "May 2025 — July 2025",
      highlights: [
        "Built a Python bot automating medicine-name validation via fuzzy matching (SequenceMatcher), cutting manual effort by ~70%.",
        "Scraped 5,000+ salt compositions from 1mg & Google using Selenium & BeautifulSoup.",
        "Ran end-to-end EDA and data cleaning with Pandas, NumPy, and Matplotlib.",
        "Maintained reproducible workflows with Git and Jupyter Notebooks.",
      ],
    },
  ],

  // --- Education -----------------------------------------------------------
  education: [
    {
      degree: "B.Tech, Artificial Intelligence & Robotics (Quant Finance minor) — 8.26 CGPA",
      school: "COEP Technological University",
      period: "2023 — 2027",
    },
    {
      degree: "Class XII, CBSE (Science) — 95.2%",
      school: "The HDFC School, Pune",
      period: "2022 — 2023",
    },
    {
      degree: "Class X, CBSE — 92.2%",
      school: "The HDFC School, Pune",
      period: "2020 — 2021",
    },
  ],

  // --- Achievements --------------------------------------------------------
  achievements: [
    "Gold Level — WorldQuant BRAIN (Alpha Design & Backtesting)",
    "Rank 1 in Class XII (School Topper)",
    "97.767 %ile — JEE Mains  |  99.27 %ile — MHT-CET",
    "Academic Excellence Award — Class XI",
    "1st Place — College Basketball Gathering",
  ],

  // --- Certifications & courses -------------------------------------------
  certifications: [
    "Complete DS/ML/DL/NLP Bootcamp (100+ hrs)",
    "IBM Python for Data Science",
    "Machine Learning (Intermediate)",
    "ChatGPT & LangChain Masterclass",
    "Spring Boot 3 & Hibernate",
    "AI in Data Analysis",
    "Data Analysis with Python",
    "Ethical Hacking Bootcamp",
    "Java (Intermediate)",
    "15+ certifications total",
  ],

  // --- Social / contact links ---------------------------------------------
  // Set any you don't have to null and they'll be hidden.
  social: {
    GitHub:   "https://github.com/CyberGalazy",                                              // TODO: add GitHub profile URL
    LinkedIn: "https://www.linkedin.com/in/gauransh-kumar-507683142/"
  },
};
