"""
Job Assistant — Configuration & Constants
"""

import os

# ───── Paths ─────
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "job_assistant.db")
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")

# Create uploads dir if not present
os.makedirs(UPLOAD_DIR, exist_ok=True)

# ───── Server ─────
HOST = "127.0.0.1"
PORT = 8000
CORS_ORIGINS = [
    "http://localhost",
    "http://127.0.0.1",
    "http://localhost:5500",       # VS Code Live Server
    "http://127.0.0.1:5500",
    "http://localhost:8000",
    "null",                        # Local file:// origins
]

# ───── Scraping ─────
SCRAPE_DELAY_SECONDS = 2.0        # Polite delay between requests
CACHE_TTL_HOURS = 6               # Job cache expiry
MAX_JOBS_PER_SOURCE = 25          # Limit per scraping source
REQUEST_TIMEOUT = 15              # HTTP request timeout (seconds)

USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:126.0) Gecko/20100101 Firefox/126.0",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
]

# ───── Matching Algorithm Weights ─────
WEIGHT_SKILL_MATCH = 0.50
WEIGHT_EXPERIENCE = 0.25
WEIGHT_LOCATION = 0.15
WEIGHT_SALARY = 0.10

# ───── Resume Parser ─────
# Curated list of tech skills for extraction
TECH_SKILLS = [
    # Languages
    "python", "java", "javascript", "typescript", "c++", "c#", "c", "go", "golang",
    "rust", "ruby", "php", "swift", "kotlin", "scala", "r", "matlab", "perl",
    "dart", "lua", "haskell", "elixir", "clojure", "objective-c", "assembly",
    "shell", "bash", "powershell", "sql", "nosql", "graphql",

    # Frontend
    "react", "reactjs", "react.js", "angular", "angularjs", "vue", "vuejs", "vue.js",
    "svelte", "next.js", "nextjs", "nuxt.js", "nuxtjs", "gatsby", "remix",
    "html", "html5", "css", "css3", "sass", "scss", "less", "tailwind", "tailwindcss",
    "bootstrap", "material-ui", "mui", "chakra-ui", "ant-design", "styled-components",
    "webpack", "vite", "rollup", "parcel", "babel", "eslint", "prettier",
    "jquery", "backbone.js", "ember.js",

    # Backend
    "node.js", "nodejs", "express", "express.js", "fastapi", "flask", "django",
    "spring", "spring boot", "springboot", ".net", "asp.net", "rails", "ruby on rails",
    "laravel", "symfony", "gin", "fiber", "actix", "rocket", "fastify", "nestjs",
    "koa", "hapi", "strapi", "graphene",

    # Databases
    "postgresql", "postgres", "mysql", "mariadb", "sqlite", "mongodb", "redis",
    "cassandra", "dynamodb", "elasticsearch", "couchdb", "neo4j", "influxdb",
    "firebase", "firestore", "supabase", "prisma", "sequelize", "mongoose",
    "typeorm", "sqlalchemy", "knex",

    # Cloud & DevOps
    "aws", "amazon web services", "azure", "gcp", "google cloud",
    "docker", "kubernetes", "k8s", "terraform", "ansible", "jenkins",
    "github actions", "gitlab ci", "circleci", "travis ci", "argo cd",
    "nginx", "apache", "caddy", "cloudflare",
    "ec2", "s3", "lambda", "ecs", "eks", "rds", "sqs", "sns",
    "heroku", "vercel", "netlify", "render", "railway", "fly.io",

    # Data & ML
    "pandas", "numpy", "scipy", "scikit-learn", "sklearn", "tensorflow",
    "pytorch", "keras", "opencv", "spacy", "nltk", "transformers",
    "hugging face", "langchain", "llm", "gpt", "bert", "rag",
    "hadoop", "spark", "kafka", "airflow", "dbt", "snowflake",
    "tableau", "power bi", "looker", "metabase",
    "jupyter", "colab", "matplotlib", "seaborn", "plotly",

    # Mobile
    "react native", "flutter", "ionic", "xamarin", "android", "ios",
    "swiftui", "jetpack compose", "expo",

    # Testing
    "jest", "mocha", "chai", "cypress", "playwright", "selenium",
    "pytest", "unittest", "junit", "testng", "rspec",
    "postman", "insomnia", "swagger", "openapi",

    # Tools & Misc
    "git", "github", "gitlab", "bitbucket", "svn",
    "jira", "confluence", "trello", "notion", "slack",
    "figma", "sketch", "adobe xd", "zeplin",
    "linux", "unix", "macos", "windows",
    "rest", "restful", "rest api", "grpc", "websocket", "socket.io",
    "oauth", "jwt", "saml", "sso",
    "ci/cd", "devops", "agile", "scrum", "kanban",
    "microservices", "monolith", "serverless", "event-driven",
    "tdd", "bdd", "ddd", "solid", "design patterns",
    "data structures", "algorithms", "system design",
    "machine learning", "deep learning", "artificial intelligence", "ai", "ml",
    "natural language processing", "nlp", "computer vision",
    "blockchain", "web3", "solidity", "ethereum",
]

# Education keywords
DEGREE_PATTERNS = [
    "b.tech", "btech", "b.e.", "be", "bachelor of technology", "bachelor of engineering",
    "m.tech", "mtech", "m.e.", "me", "master of technology", "master of engineering",
    "b.sc", "bsc", "bachelor of science", "m.sc", "msc", "master of science",
    "bca", "mca", "b.c.a", "m.c.a",
    "mba", "m.b.a", "master of business administration",
    "ph.d", "phd", "doctorate",
    "bachelor", "master", "associate", "diploma",
]

EXPERIENCE_LEVEL_MAP = {
    "entry": (0, 2),
    "junior": (0, 3),
    "mid": (3, 6),
    "senior": (5, 10),
    "lead": (7, 15),
    "principal": (10, 20),
    "staff": (8, 20),
}
