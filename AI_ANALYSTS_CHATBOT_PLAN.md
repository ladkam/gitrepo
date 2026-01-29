# AI Analysts Chatbot - Implementation Plan

## Executive Summary

This plan outlines the architecture and implementation strategy for an AI Analysts Chatbot that integrates with dbt's MetricFlow Semantic Layer, provides dynamic visualizations, executes Python calculations safely, learns from validated responses, and delivers a ChatGPT-like user experience.

---

## 1. Technology Stack Recommendations

### Frontend
| Component | Technology | Rationale |
|-----------|------------|-----------|
| **Framework** | Next.js 14+ (App Router) | RSC support, streaming, Vercel deployment |
| **UI Components** | shadcn/ui + Radix UI | Accessible, customizable ChatGPT-style components |
| **Styling** | Tailwind CSS | Rapid styling, design system consistency |
| **State Management** | Zustand | Lightweight, TypeScript-friendly |
| **AI Integration** | Vercel AI SDK v6+ | Unified LLM API, streaming, tool calling |
| **Visualization** | Recharts + Plotly.js | Recharts for simple charts, Plotly for complex interactive ones |
| **Markdown** | react-markdown + rehype | Code syntax highlighting, math rendering |

### Backend
| Component | Technology | Rationale |
|-----------|------------|-----------|
| **API Framework** | FastAPI (Python) | Async support, SSE streaming, Python ecosystem |
| **ORM** | SQLAlchemy 2.0 + Alembic | Async support, migrations |
| **Task Queue** | Celery + Redis | Async code execution, long-running jobs |
| **Code Sandbox** | Docker + gVisor | Secure Python code execution isolation |
| **MetricFlow** | dbt-sl-sdk | Official dbt Semantic Layer Python SDK |

### AI/LLM Layer
| Component | Technology | Rationale |
|-----------|------------|-----------|
| **Primary LLM** | Claude 3.5 Sonnet / GPT-4o | Tool calling, code generation, reasoning |
| **Embeddings** | text-embedding-3-large | High-quality semantic search |
| **Vector Store** | Pinecone or pgvector | Validated Q&A retrieval |
| **Orchestration** | LangChain / Custom Agents | Multi-step reasoning, tool orchestration |

### Database & Storage
| Component | Technology | Rationale |
|-----------|------------|-----------|
| **Primary DB** | PostgreSQL 16+ | JSON support, pgvector extension |
| **Vector Extension** | pgvector | Embedded vector search |
| **Cache** | Redis | Session cache, rate limiting |
| **File Storage** | S3 / Vercel Blob | Chart images, exported data |

---

## 2. Architecture Design

### High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              FRONTEND (Next.js)                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   Chat UI    │  │ Visualization│  │  Code View   │  │  History     │    │
│  │  (Streaming) │  │   Renderer   │  │   Panel      │  │   Sidebar    │    │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘    │
│         │                 │                 │                  │            │
│         └─────────────────┴─────────────────┴──────────────────┘            │
│                                    │                                         │
│                           Vercel AI SDK                                      │
└────────────────────────────────────┼────────────────────────────────────────┘
                                     │ SSE/HTTP
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           API GATEWAY (FastAPI)                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   /chat      │  │  /metrics    │  │  /execute    │  │  /feedback   │    │
│  │  (Streaming) │  │   (Query)    │  │   (Code)     │  │  (Learning)  │    │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘    │
└─────────┼──────────────────┼─────────────────┼──────────────────┼───────────┘
          │                  │                 │                  │
          ▼                  ▼                 ▼                  ▼
┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐ ┌───────────────┐
│   LLM Agent      │ │  MetricFlow      │ │  Code Sandbox    │ │  Learning     │
│   Orchestrator   │ │  Service         │ │  Service         │ │  Service      │
│                  │ │                  │ │                  │ │               │
│ - Tool Selection │ │ - dbt-sl-sdk    │ │ - Docker + gVisor│ │ - Vector DB   │
│ - Context Mgmt   │ │ - Query Builder │ │ - Resource Limits│ │ - Embeddings  │
│ - Response Gen   │ │ - Result Cache  │ │ - Timeout Mgmt   │ │ - Validation  │
└────────┬─────────┘ └────────┬────────┘ └────────┬─────────┘ └───────┬───────┘
         │                    │                   │                   │
         ▼                    ▼                   ▼                   ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           DATA LAYER                                         │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │                     PostgreSQL + pgvector                             │   │
│  │   ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐       │   │
│  │   │   Users    │ │Conversations│ │  Messages  │ │ Validated  │       │   │
│  │   │            │ │            │ │            │ │    Q&A     │       │   │
│  │   └────────────┘ └────────────┘ └────────────┘ └────────────┘       │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  ┌────────────────────┐  ┌────────────────────┐  ┌────────────────────┐    │
│  │       Redis        │  │   dbt Semantic     │  │    S3/Blob         │    │
│  │  (Cache/Sessions)  │  │      Layer         │  │  (File Storage)    │    │
│  └────────────────────┘  └────────────────────┘  └────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
```

### LLM Agent Tool Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      LLM Agent (Claude/GPT-4)                    │
│                                                                  │
│   User Query: "Show me monthly revenue by region for 2024"      │
│                                                                  │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │                   Available Tools                         │   │
│   ├─────────────────────────────────────────────────────────┤   │
│   │                                                           │   │
│   │  1. query_metrics(metrics, dimensions, filters, limit)   │   │
│   │     → Queries dbt Semantic Layer via MetricFlow          │   │
│   │                                                           │   │
│   │  2. list_available_metrics()                             │   │
│   │     → Returns all metrics with descriptions               │   │
│   │                                                           │   │
│   │  3. get_metric_dimensions(metric_name)                   │   │
│   │     → Returns valid dimensions for a metric               │   │
│   │                                                           │   │
│   │  4. execute_python(code, dependencies)                   │   │
│   │     → Runs Python code in sandbox, returns result        │   │
│   │                                                           │   │
│   │  5. create_visualization(data, chart_type, config)       │   │
│   │     → Generates chart specification for frontend          │   │
│   │                                                           │   │
│   │  6. search_validated_qa(query)                           │   │
│   │     → Searches similar validated questions                │   │
│   │                                                           │   │
│   └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. Directory/File Structure

```
ai-analysts-chatbot/
├── frontend/                          # Next.js Application
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   └── register/
│   │   │       └── page.tsx
│   │   ├── (chat)/
│   │   │   ├── layout.tsx             # Chat layout with sidebar
│   │   │   ├── page.tsx               # Main chat interface
│   │   │   └── [conversationId]/
│   │   │       └── page.tsx           # Specific conversation
│   │   ├── api/
│   │   │   ├── chat/
│   │   │   │   └── route.ts           # Vercel AI SDK streaming endpoint
│   │   │   └── auth/
│   │   │       └── [...nextauth]/
│   │   │           └── route.ts
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   └── providers.tsx
│   ├── components/
│   │   ├── chat/
│   │   │   ├── ChatContainer.tsx      # Main chat wrapper
│   │   │   ├── ChatInput.tsx          # Message input with send button
│   │   │   ├── ChatMessage.tsx        # Message bubble component
│   │   │   ├── StreamingMessage.tsx   # Animated streaming text
│   │   │   ├── MessageActions.tsx     # Copy, feedback, regenerate
│   │   │   └── TypingIndicator.tsx
│   │   ├── visualization/
│   │   │   ├── ChartRenderer.tsx      # Dynamic chart rendering
│   │   │   ├── RechartsWrapper.tsx    # Recharts components
│   │   │   ├── PlotlyWrapper.tsx      # Plotly.js components
│   │   │   ├── DataTable.tsx          # Tabular data display
│   │   │   └── ChartExport.tsx        # Export to PNG/SVG
│   │   ├── code/
│   │   │   ├── CodeBlock.tsx          # Syntax highlighted code
│   │   │   ├── CodeExecutionPanel.tsx # Show execution results
│   │   │   └── PythonOutput.tsx       # Formatted Python output
│   │   ├── sidebar/
│   │   │   ├── ConversationList.tsx   # Chat history list
│   │   │   ├── ConversationItem.tsx   # Individual conversation
│   │   │   └── NewChatButton.tsx
│   │   ├── feedback/
│   │   │   ├── FeedbackModal.tsx      # Thumbs up/down feedback
│   │   │   └── ValidationForm.tsx     # Mark answer as validated
│   │   └── ui/                        # shadcn/ui components
│   │       ├── button.tsx
│   │       ├── dialog.tsx
│   │       ├── input.tsx
│   │       ├── scroll-area.tsx
│   │       └── ...
│   ├── hooks/
│   │   ├── useChat.ts                 # Chat state management
│   │   ├── useConversations.ts        # Conversation CRUD
│   │   ├── useVisualization.ts        # Chart rendering logic
│   │   └── useCodeExecution.ts        # Code execution state
│   ├── lib/
│   │   ├── api.ts                     # API client utilities
│   │   ├── auth.ts                    # Auth configuration
│   │   ├── utils.ts                   # Helper functions
│   │   └── chart-utils.ts             # Chart configuration helpers
│   ├── stores/
│   │   ├── chatStore.ts               # Zustand chat store
│   │   └── uiStore.ts                 # UI state store
│   ├── types/
│   │   ├── chat.ts                    # Chat type definitions
│   │   ├── metrics.ts                 # Metric/dimension types
│   │   └── visualization.ts           # Chart config types
│   ├── package.json
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   └── next.config.js
│
├── backend/                           # FastAPI Application
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                    # FastAPI app entry point
│   │   ├── config.py                  # Configuration management
│   │   ├── dependencies.py            # Dependency injection
│   │   │
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── v1/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── router.py          # API router aggregation
│   │   │   │   ├── chat.py            # /chat endpoints (SSE streaming)
│   │   │   │   ├── metrics.py         # /metrics endpoints
│   │   │   │   ├── execute.py         # /execute endpoints
│   │   │   │   ├── conversations.py   # /conversations CRUD
│   │   │   │   ├── feedback.py        # /feedback endpoints
│   │   │   │   └── auth.py            # /auth endpoints
│   │   │   └── deps.py                # API dependencies
│   │   │
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   ├── security.py            # JWT, password hashing
│   │   │   ├── exceptions.py          # Custom exceptions
│   │   │   └── middleware.py          # CORS, logging, rate limiting
│   │   │
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── llm/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── agent.py           # LLM Agent orchestrator
│   │   │   │   ├── tools.py           # Tool definitions
│   │   │   │   ├── prompts.py         # System prompts
│   │   │   │   └── streaming.py       # SSE streaming utilities
│   │   │   ├── metricflow/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── client.py          # dbt-sl-sdk wrapper
│   │   │   │   ├── query_builder.py   # Dynamic query construction
│   │   │   │   └── schema_cache.py    # Metrics/dimensions cache
│   │   │   ├── sandbox/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── executor.py        # Code execution orchestrator
│   │   │   │   ├── docker_runner.py   # Docker container management
│   │   │   │   └── validators.py      # Code safety validation
│   │   │   ├── learning/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── embeddings.py      # Embedding generation
│   │   │   │   ├── retrieval.py       # Similar Q&A retrieval
│   │   │   │   └── validator.py       # Answer validation logic
│   │   │   └── visualization/
│   │   │       ├── __init__.py
│   │   │       └── chart_generator.py # Chart spec generation
│   │   │
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── user.py                # User SQLAlchemy model
│   │   │   ├── conversation.py        # Conversation model
│   │   │   ├── message.py             # Message model
│   │   │   └── validated_qa.py        # Validated Q&A model
│   │   │
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   ├── chat.py                # Chat Pydantic schemas
│   │   │   ├── metrics.py             # Metric query schemas
│   │   │   ├── execution.py           # Code execution schemas
│   │   │   └── feedback.py            # Feedback schemas
│   │   │
│   │   └── db/
│   │       ├── __init__.py
│   │       ├── session.py             # Async SQLAlchemy session
│   │       └── migrations/            # Alembic migrations
│   │           ├── versions/
│   │           └── env.py
│   │
│   ├── sandbox/                       # Docker sandbox configuration
│   │   ├── Dockerfile                 # Python execution environment
│   │   ├── requirements.txt           # Sandbox dependencies
│   │   └── entrypoint.py              # Sandbox entry script
│   │
│   ├── tests/
│   │   ├── __init__.py
│   │   ├── conftest.py
│   │   ├── test_chat.py
│   │   ├── test_metrics.py
│   │   └── test_sandbox.py
│   │
│   ├── alembic.ini
│   ├── pyproject.toml
│   ├── requirements.txt
│   └── Dockerfile
│
├── docker/
│   ├── docker-compose.yml             # Full stack development
│   ├── docker-compose.prod.yml        # Production configuration
│   └── nginx/
│       └── nginx.conf                 # Reverse proxy config
│
├── docs/
│   ├── api.md                         # API documentation
│   ├── architecture.md                # Architecture decisions
│   └── deployment.md                  # Deployment guide
│
├── scripts/
│   ├── setup.sh                       # Development setup
│   ├── seed_metrics.py                # Seed test metrics
│   └── migrate.sh                     # Database migrations
│
├── .env.example
├── .gitignore
├── README.md
└── Makefile                           # Common commands
```

---

## 4. Implementation Phases

### Phase 1: Foundation (Weeks 1-2)

**Goal**: Basic chat interface with LLM integration (no tools)

**Tasks**:

1. **Frontend Setup**
   - Initialize Next.js 14 with App Router
   - Configure Tailwind CSS and shadcn/ui
   - Build basic chat UI components (ChatContainer, ChatInput, ChatMessage)
   - Implement streaming message display
   - Add conversation sidebar

2. **Backend Setup**
   - Initialize FastAPI project structure
   - Configure PostgreSQL with SQLAlchemy async
   - Set up Alembic migrations
   - Create User, Conversation, Message models
   - Implement JWT authentication

3. **Basic LLM Integration**
   - Set up Claude/OpenAI API connection
   - Implement SSE streaming endpoint `/api/v1/chat/stream`
   - Create basic system prompt for analytics assistant
   - Wire frontend to backend streaming

**Deliverables**:
- Working chat interface with streaming responses
- User authentication flow
- Conversation persistence

---

### Phase 2: MetricFlow Integration (Weeks 3-4)

**Goal**: Query dbt Semantic Layer metrics through natural language

**Tasks**:

1. **MetricFlow Client Service**
   ```python
   # backend/app/services/metricflow/client.py
   from dbtsl import AsyncSemanticLayerClient

   class MetricFlowService:
       def __init__(self, environment_id: int, auth_token: str, host: str):
           self.client = AsyncSemanticLayerClient(
               environment_id=environment_id,
               auth_token=auth_token,
               host=host,
               lazy=True  # Performance optimization
           )

       async def get_metrics(self) -> list[Metric]:
           async with self.client.session():
               return await self.client.metrics()

       async def query_metrics(
           self,
           metrics: list[str],
           group_by: list[str] = None,
           where: str = None,
           limit: int = None
       ) -> pd.DataFrame:
           async with self.client.session():
               result = await self.client.query(
                   metrics=metrics,
                   group_by=group_by or [],
                   where=where,
                   limit=limit
               )
               return result.to_pandas()
   ```

2. **LLM Tool Definition**
   ```python
   # backend/app/services/llm/tools.py
   METRIC_QUERY_TOOL = {
       "name": "query_metrics",
       "description": "Query metrics from the dbt Semantic Layer. Use this to retrieve business metrics like revenue, orders, users, etc.",
       "parameters": {
           "type": "object",
           "properties": {
               "metrics": {
                   "type": "array",
                   "items": {"type": "string"},
                   "description": "List of metric names to query"
               },
               "group_by": {
                   "type": "array",
                   "items": {"type": "string"},
                   "description": "Dimensions to group by (e.g., 'metric_time', 'region')"
               },
               "filters": {
                   "type": "string",
                   "description": "SQL-like filter expression"
               },
               "limit": {
                   "type": "integer",
                   "description": "Maximum rows to return"
               }
           },
           "required": ["metrics"]
       }
   }
   ```

3. **Schema Discovery & Caching**
   - Cache available metrics and dimensions on startup
   - Provide `list_metrics` and `get_dimensions` tools
   - Include metric descriptions in system prompt

4. **Natural Language to Query Translation**
   - Create prompt engineering for metric queries
   - Handle ambiguous metric names
   - Validate dimension compatibility

**Deliverables**:
- Natural language metric queries
- Tabular data display in chat
- Metric exploration commands

---

### Phase 3: Visualization Engine (Weeks 5-6)

**Goal**: Auto-generate beautiful charts from query results

**Tasks**:

1. **Chart Type Detection**
   ```python
   # backend/app/services/visualization/chart_generator.py
   def detect_chart_type(df: pd.DataFrame, query_context: dict) -> str:
       """Intelligently select chart type based on data characteristics"""
       has_time = any(col for col in df.columns if 'time' in col.lower() or 'date' in col.lower())
       numeric_cols = df.select_dtypes(include=['number']).columns
       categorical_cols = df.select_dtypes(include=['object', 'category']).columns

       if has_time and len(numeric_cols) >= 1:
           return "line"  # Time series
       elif len(categorical_cols) == 1 and len(numeric_cols) == 1:
           if df[categorical_cols[0]].nunique() <= 10:
               return "bar"
           return "horizontal_bar"
       elif len(numeric_cols) == 2:
           return "scatter"
       elif len(categorical_cols) == 1 and len(numeric_cols) == 1:
           if df[categorical_cols[0]].nunique() <= 6:
               return "pie"
       return "table"
   ```

2. **Chart Specification Generator**
   ```python
   def generate_chart_spec(df: pd.DataFrame, chart_type: str, title: str) -> dict:
       """Generate Recharts/Plotly compatible specification"""
       return {
           "type": chart_type,
           "data": df.to_dict(orient="records"),
           "config": {
               "title": title,
               "xAxis": detect_x_axis(df),
               "yAxis": detect_y_axis(df),
               "colors": ["#8884d8", "#82ca9d", "#ffc658"],
               "responsive": True
           }
       }
   ```

3. **Frontend Chart Renderer**
   ```tsx
   // frontend/components/visualization/ChartRenderer.tsx
   export function ChartRenderer({ spec }: { spec: ChartSpec }) {
     switch (spec.type) {
       case 'line':
         return <LineChartWrapper data={spec.data} config={spec.config} />;
       case 'bar':
         return <BarChartWrapper data={spec.data} config={spec.config} />;
       case 'scatter':
         return <PlotlyScatter data={spec.data} config={spec.config} />;
       // ... more chart types
     }
   }
   ```

4. **Chart Customization Tool**
   - Allow LLM to modify chart parameters
   - Support user requests like "make it a bar chart" or "change colors"

**Deliverables**:
- Auto-generated visualizations
- Multiple chart type support
- Export functionality (PNG, SVG, CSV)

---

### Phase 4: Python Code Execution (Weeks 7-8)

**Goal**: Secure sandbox for custom Python calculations

**Tasks**:

1. **Docker Sandbox Setup**
   ```dockerfile
   # backend/sandbox/Dockerfile
   FROM python:3.11-slim

   # Install common data science libraries
   RUN pip install pandas numpy scipy scikit-learn statsmodels

   # Security: Run as non-root user
   RUN useradd -m -s /bin/bash sandbox
   USER sandbox
   WORKDIR /home/sandbox

   # Resource limits enforced at runtime
   COPY entrypoint.py .
   ENTRYPOINT ["python", "entrypoint.py"]
   ```

2. **Execution Service**
   ```python
   # backend/app/services/sandbox/executor.py
   class CodeExecutor:
       async def execute(self, code: str, timeout: int = 30) -> ExecutionResult:
           # Validate code for dangerous operations
           self._validate_code(code)

           # Create isolated container
           container = await self._create_container()

           try:
               # Execute with timeout and resource limits
               result = await asyncio.wait_for(
                   self._run_in_container(container, code),
                   timeout=timeout
               )
               return ExecutionResult(
                   success=True,
                   output=result.stdout,
                   error=result.stderr,
                   execution_time=result.duration
               )
           finally:
               await container.remove(force=True)

       def _validate_code(self, code: str):
           """Block dangerous operations"""
           forbidden = ['os.system', 'subprocess', 'eval(', 'exec(',
                        '__import__', 'open(', 'requests.']
           for pattern in forbidden:
               if pattern in code:
                   raise SecurityError(f"Forbidden operation: {pattern}")
   ```

3. **LLM Code Generation Tool**
   ```python
   EXECUTE_PYTHON_TOOL = {
       "name": "execute_python",
       "description": "Execute Python code for data analysis. Has access to pandas, numpy, scipy, sklearn. Can process data from previous metric queries.",
       "parameters": {
           "type": "object",
           "properties": {
               "code": {
                   "type": "string",
                   "description": "Python code to execute"
               },
               "input_data": {
                   "type": "string",
                   "description": "Variable name containing data from previous query"
               }
           },
           "required": ["code"]
       }
   }
   ```

4. **Output Handling**
   - Capture stdout, stderr, return values
   - Support matplotlib/seaborn figure output
   - Display dataframes as tables

**Deliverables**:
- Secure Python code execution
- Integration with metric query results
- Rich output rendering (text, tables, figures)

---

### Phase 5: Learning System (Weeks 9-10)

**Goal**: Learn from validated Q&A to improve future responses

**Tasks**:

1. **Database Schema for Validated Q&A**
   ```python
   # backend/app/models/validated_qa.py
   class ValidatedQA(Base):
       __tablename__ = "validated_qa"

       id = Column(UUID, primary_key=True, default=uuid4)
       question = Column(Text, nullable=False)
       question_embedding = Column(Vector(1536))  # pgvector
       answer = Column(Text, nullable=False)
       sql_query = Column(Text)  # If metric query was used
       python_code = Column(Text)  # If code was executed
       chart_spec = Column(JSONB)  # Visualization config

       # Metadata
       validated_by = Column(UUID, ForeignKey("users.id"))
       validated_at = Column(DateTime, default=func.now())
       confidence_score = Column(Float, default=1.0)
       usage_count = Column(Integer, default=0)

       # Categorization
       category = Column(String(100))
       tags = Column(ARRAY(String))
   ```

2. **Embedding Service**
   ```python
   # backend/app/services/learning/embeddings.py
   class EmbeddingService:
       def __init__(self, openai_client):
           self.client = openai_client

       async def embed(self, text: str) -> list[float]:
           response = await self.client.embeddings.create(
               model="text-embedding-3-large",
               input=text
           )
           return response.data[0].embedding
   ```

3. **Retrieval Service**
   ```python
   # backend/app/services/learning/retrieval.py
   class QARetrievalService:
       async def find_similar(
           self,
           question: str,
           limit: int = 5,
           threshold: float = 0.8
       ) -> list[ValidatedQA]:
           embedding = await self.embedding_service.embed(question)

           # pgvector similarity search
           results = await self.db.execute(
               select(ValidatedQA)
               .where(ValidatedQA.question_embedding.cosine_distance(embedding) < (1 - threshold))
               .order_by(ValidatedQA.question_embedding.cosine_distance(embedding))
               .limit(limit)
           )
           return results.scalars().all()
   ```

4. **Feedback API**
   ```python
   # backend/app/api/v1/feedback.py
   @router.post("/validate")
   async def validate_answer(
       message_id: UUID,
       validation: ValidationRequest,
       current_user: User = Depends(get_current_user)
   ):
       """Mark an answer as validated and add to learning database"""
       message = await get_message(message_id)

       # Generate embedding for the question
       embedding = await embedding_service.embed(message.conversation.last_user_message)

       # Store validated Q&A
       validated_qa = ValidatedQA(
           question=message.conversation.last_user_message,
           question_embedding=embedding,
           answer=message.content,
           sql_query=message.metadata.get("sql_query"),
           python_code=message.metadata.get("python_code"),
           chart_spec=message.metadata.get("chart_spec"),
           validated_by=current_user.id,
           category=validation.category,
           tags=validation.tags
       )
       await db.add(validated_qa)
       return {"status": "validated"}
   ```

5. **RAG Integration in Agent**
   ```python
   # backend/app/services/llm/agent.py
   class AnalyticsAgent:
       async def process_message(self, message: str, context: ChatContext):
           # Step 1: Search for similar validated Q&A
           similar_qa = await self.retrieval_service.find_similar(message)

           # Step 2: Build enhanced prompt with examples
           system_prompt = self._build_prompt(similar_qa)

           # Step 3: Process with LLM
           response = await self.llm.chat(
               messages=[
                   {"role": "system", "content": system_prompt},
                   *context.messages,
                   {"role": "user", "content": message}
               ],
               tools=self.tools
           )
           return response
   ```

**Deliverables**:
- Feedback UI (thumbs up/down, validate)
- Vector similarity search
- RAG-enhanced responses
- Admin panel for Q&A management

---

### Phase 6: Polish & Production (Weeks 11-12)

**Goal**: Production-ready deployment with monitoring

**Tasks**:

1. **UI Polish**
   - Loading states and skeletons
   - Error handling and retry logic
   - Keyboard shortcuts
   - Mobile responsiveness
   - Dark/light theme

2. **Performance Optimization**
   - Redis caching for metric schemas
   - Connection pooling
   - Response streaming optimization
   - Frontend code splitting

3. **Security Hardening**
   - Rate limiting
   - Input sanitization
   - SQL injection prevention
   - CORS configuration
   - API key rotation

4. **Monitoring & Logging**
   - Structured logging (JSON)
   - Prometheus metrics
   - Error tracking (Sentry)
   - Usage analytics

5. **Deployment**
   - Docker Compose for development
   - Kubernetes manifests for production
   - CI/CD pipeline (GitHub Actions)
   - Environment configuration

**Deliverables**:
- Production deployment
- Monitoring dashboard
- Documentation

---

## 5. Database Schema

```sql
-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    is_admin BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Conversations table
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    is_archived BOOLEAN DEFAULT false,
    metadata JSONB DEFAULT '{}'
);

-- Messages table
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,

    -- Tool execution metadata
    tool_calls JSONB DEFAULT '[]',
    tool_results JSONB DEFAULT '[]',

    -- Visualization data
    chart_spec JSONB,

    -- Execution metadata
    execution_result JSONB,

    -- Feedback
    feedback VARCHAR(20) CHECK (feedback IN ('positive', 'negative')),
    is_validated BOOLEAN DEFAULT false,

    created_at TIMESTAMP DEFAULT NOW(),
    tokens_used INTEGER
);

-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Validated Q&A for learning system
CREATE TABLE validated_qa (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Question and embedding
    question TEXT NOT NULL,
    question_embedding vector(1536),

    -- Answer components
    answer TEXT NOT NULL,
    sql_query TEXT,
    python_code TEXT,
    chart_spec JSONB,

    -- Validation metadata
    validated_by UUID REFERENCES users(id),
    validated_at TIMESTAMP DEFAULT NOW(),
    confidence_score FLOAT DEFAULT 1.0,
    usage_count INTEGER DEFAULT 0,

    -- Categorization
    category VARCHAR(100),
    tags TEXT[],

    -- Source tracking
    source_message_id UUID REFERENCES messages(id),

    created_at TIMESTAMP DEFAULT NOW()
);

-- Index for vector similarity search
CREATE INDEX ON validated_qa
USING ivfflat (question_embedding vector_cosine_ops)
WITH (lists = 100);

-- Index for category/tag filtering
CREATE INDEX idx_validated_qa_category ON validated_qa(category);
CREATE INDEX idx_validated_qa_tags ON validated_qa USING gin(tags);

-- Metric cache table (optional, for caching dbt metadata)
CREATE TABLE metric_cache (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    metric_name VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    dimensions JSONB,
    data_type VARCHAR(50),
    cached_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP
);

-- Execution logs for auditing
CREATE TABLE execution_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    message_id UUID REFERENCES messages(id),
    execution_type VARCHAR(50) NOT NULL, -- 'metric_query', 'python_code'
    input_data JSONB,
    output_data JSONB,
    duration_ms INTEGER,
    success BOOLEAN,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 6. Integration Points

### MetricFlow <-> LLM Integration

```python
# System prompt includes available metrics
SYSTEM_PROMPT = """
You are an AI analytics assistant with access to the following business metrics:

{metrics_documentation}

When users ask about data, use the query_metrics tool to retrieve information.
Always explain what metrics and dimensions you're using.
"""

# Tool execution flow
async def handle_metric_query(tool_call: ToolCall) -> str:
    try:
        df = await metricflow_service.query_metrics(
            metrics=tool_call.args["metrics"],
            group_by=tool_call.args.get("group_by"),
            where=tool_call.args.get("filters")
        )

        # Generate visualization if appropriate
        chart_spec = chart_generator.generate(df, tool_call.context)

        return {
            "data": df.to_dict(orient="records"),
            "chart": chart_spec,
            "summary": f"Retrieved {len(df)} rows"
        }
    except MetricFlowError as e:
        return {"error": str(e)}
```

### Visualization <-> Frontend Integration

```typescript
// frontend/components/chat/ChatMessage.tsx
function ChatMessage({ message }: { message: Message }) {
  return (
    <div className="message">
      <Markdown>{message.content}</Markdown>

      {/* Render chart if present */}
      {message.chartSpec && (
        <ChartRenderer spec={message.chartSpec} />
      )}

      {/* Render code execution result */}
      {message.executionResult && (
        <CodeExecutionPanel result={message.executionResult} />
      )}

      {/* Render data table */}
      {message.data && (
        <DataTable data={message.data} />
      )}
    </div>
  );
}
```

### Learning System <-> Agent Integration

```python
# RAG-enhanced agent flow
class AnalyticsAgent:
    async def generate_response(self, user_message: str, conversation: Conversation):
        # 1. Retrieve similar validated Q&A pairs
        similar_qa = await self.qa_retrieval.find_similar(
            question=user_message,
            limit=3,
            threshold=0.75
        )

        # 2. Build context with examples
        examples = self._format_examples(similar_qa)

        # 3. Enhance system prompt
        enhanced_prompt = f"""
        {self.base_system_prompt}

        Here are some similar questions that have been validated:
        {examples}

        Use these as reference for your response format and approach.
        """

        # 4. Generate response with tools
        response = await self.llm.generate(
            system=enhanced_prompt,
            messages=conversation.messages,
            tools=self.tools
        )

        # 5. Update usage counts for retrieved Q&A
        for qa in similar_qa:
            await self.qa_retrieval.increment_usage(qa.id)

        return response
```

---

## 7. Security Considerations

### Code Execution Security

| Threat | Mitigation |
|--------|------------|
| **Arbitrary file access** | No filesystem access in container, read-only root |
| **Network access** | Container network isolated, no outbound connections |
| **Resource exhaustion** | CPU/memory limits, execution timeout (30s default) |
| **Malicious code patterns** | AST analysis to block dangerous imports/operations |
| **Container escape** | gVisor runtime for kernel-level isolation |
| **Data exfiltration** | No secrets mounted, limited environment variables |

```python
# Code validation before execution
BLOCKED_PATTERNS = [
    r'import\s+os',
    r'import\s+subprocess',
    r'import\s+socket',
    r'__import__',
    r'eval\s*\(',
    r'exec\s*\(',
    r'open\s*\(',
    r'compile\s*\(',
]

def validate_code(code: str) -> bool:
    for pattern in BLOCKED_PATTERNS:
        if re.search(pattern, code):
            raise SecurityError(f"Blocked pattern detected: {pattern}")
    return True
```

### API Security

- **Authentication**: JWT tokens with short expiry (15min access, 7d refresh)
- **Rate Limiting**: 100 requests/min for chat, 20/min for code execution
- **Input Validation**: Pydantic schemas for all API inputs
- **SQL Injection**: Parameterized queries only (handled by dbt-sl-sdk)
- **XSS Prevention**: Content Security Policy headers, sanitized markdown

### Data Security

- **Encryption at Rest**: PostgreSQL with TDE
- **Encryption in Transit**: TLS 1.3 for all connections
- **API Keys**: Stored in environment variables, rotated quarterly
- **PII Handling**: No PII logged, conversation data encrypted

---

## 8. Key API Endpoints

```python
# Chat streaming endpoint
POST /api/v1/chat/stream
Content-Type: application/json
Authorization: Bearer <token>

Request:
{
  "conversation_id": "uuid",
  "message": "Show me monthly revenue for Q4 2024"
}

Response: text/event-stream
data: {"type": "text", "content": "I'll query the revenue metrics..."}
data: {"type": "tool_call", "name": "query_metrics", "args": {...}}
data: {"type": "tool_result", "data": [...], "chart": {...}}
data: {"type": "text", "content": "Here's the monthly revenue breakdown..."}
data: {"type": "done"}

# Metric query endpoint (direct)
POST /api/v1/metrics/query
{
  "metrics": ["revenue", "order_count"],
  "group_by": ["metric_time__month", "region"],
  "filters": "metric_time >= '2024-01-01'",
  "limit": 1000
}

# Code execution endpoint
POST /api/v1/execute/python
{
  "code": "import pandas as pd\ndf = pd.DataFrame(data)\ndf.describe()",
  "context": {"data": [...]}
}

# Feedback endpoint
POST /api/v1/feedback/validate
{
  "message_id": "uuid",
  "category": "revenue_analysis",
  "tags": ["revenue", "quarterly"]
}
```

---

## 9. Critical Files Summary

| File | Purpose |
|------|---------|
| `/backend/app/services/metricflow/client.py` | Core dbt Semantic Layer integration using `dbt-sl-sdk` |
| `/backend/app/services/llm/agent.py` | LLM orchestrator with tool calling and RAG retrieval |
| `/backend/app/services/sandbox/executor.py` | Secure Python code execution with Docker isolation |
| `/frontend/components/chat/ChatContainer.tsx` | Main chat UI with streaming and visualization rendering |
| `/backend/app/models/validated_qa.py` | Database model for learning system with pgvector |

---

## 10. Timeline Summary

| Phase | Duration | Key Deliverables |
|-------|----------|------------------|
| **Phase 1: Foundation** | Weeks 1-2 | Chat UI, Auth, LLM streaming |
| **Phase 2: MetricFlow** | Weeks 3-4 | Natural language metric queries |
| **Phase 3: Visualization** | Weeks 5-6 | Auto-generated charts |
| **Phase 4: Python Execution** | Weeks 7-8 | Secure code sandbox |
| **Phase 5: Learning System** | Weeks 9-10 | RAG with validated Q&A |
| **Phase 6: Production** | Weeks 11-12 | Polish, monitoring, deployment |

**Total: 12 weeks**
