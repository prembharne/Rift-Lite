# PROJECT TECHNICAL REPORT: RIFT LITE
## Intelligent AI Architecture Spec Planner & Interactive Flow Mapper

---

### **1. Executive Summary**
**Rift Lite** is a professional-grade technical orchestration suite designed to act as an automated "AI CTO" and "Senior Systems Architect" for developers. The platform bridges the gap between conceptual software ideas and production-ready system blueprints. By combining high-reasoning LLMs (such as Trinity Large Thinking and Moonshot Kimi-k2.5) with interactive network rendering engines, Rift Lite generates structured system specifications, detailed folder trees, scaling plans, and real-time interactive data flow maps.

---

### **2. System Architecture & Features**

#### **2.1. Feature 1: Spec Planner (CTO Architecture Engine)**
The Spec Planner takes simple natural language prompts (e.g., *"Build an AI-powered fitness app"*) and structures them into detailed system blueprints. 
*   **Role/Persona:** Acts as a Senior Level Architecture System Designer.
*   **Response Engineering:** Utilizes a strict JSON schema parsing pipeline featuring `JSON5` integration. This provides high resilience against common LLM formatting issues (such as trailing commas, unquoted keys, or markdown wrappers).
*   **Interactive Outputs:**
    *   **App Overview:** Comprehensive analysis of core mechanisms.
    *   **Tech Stack:** Bulleted list of tools (frontend, backend, database, caching, and DevOps) with structural rationale.
    *   **Architecture & Design:** Detailed explanations of system data flows and microservice boundaries.
    *   **Mac-Style Folder Structure:** A monospace-rendered filesystem directory tree framed inside a simulated macOS terminal window.
    *   **Roadmap:** Phased timeline of features (Week-by-Week implementation plans).
    *   **Deployment & Scaling:** Comprehensive strategies detailing containerization, load balancing, multi-region replication, and caching.

#### **2.2. Feature 2: Interactive Flow Map (The Visual Canvas)**
The Flow Map provides an interactive graphical interface representing system components and their relationships.
*   **React Flow Integration:** Renders components on a dynamic canvas supporting zooming, panning, and node dragging.
*   **Custom Handles & Edges:** Standardized with custom-built `neonNode` modules featuring left-to-right (`target` to `source`) handles. Edges are rendered as animated neon lines with closed directional arrowheads.
*   **Dynamic Tooltips:** Hovering over a component reveals a detailed overlay card showing:
    1.  **Role & Purpose:** A specific description of what the service does.
    2.  **Incoming From:** Dynamic inputs entering the node.
    3.  **Outgoing To:** Target destinations/actions exiting the node.

---

### **3. Technical Stack**

The frontend is built as a single-page React application optimized for rapid development and high rendering performance:

| Layer | Technology | Purpose |
|---|---|---|
| **Core Framework** | React 18.3.1 (with Vite 6.0) | High-speed hot module replacement (HMR) and layout rendering. |
| **Styling Engine** | Tailwind CSS 3.4 & PostCSS | Cyber/neon glassmorphic styling, animations, and custom borders. |
| **Interactive Canvas** | @xyflow/react (React Flow) | Node graph rendering, zoom/drag interactions, and custom handles. |
| **API Client Pipeline** | Fetch API + JSON5 | Resilient extraction and formatting of high-reasoning AI outputs. |
| **AI Reasoning Models** | `trinity-large-thinking:free` (OpenRouter)<br>`kimi-k2.5` (OpenCode Go) | Deep architectural sequence planning and graph node schema layout. |

---

### **4. Advanced Developer Fixes & Optimizations**

#### **4.1. Vite CORS Proxy Configuration**
Direct frontend calls to third-party endpoints (such as OpenCode's Go subscription API) often fail due to strict Browser CORS (Cross-Origin Resource Sharing) policies. To solve this, a reverse proxy was integrated into `vite.config.js`:
```javascript
server: {
  port: 5173,
  open: true,
  proxy: {
    "/api/opencode": {
      target: "https://opencode.ai",
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api\/opencode/, ""),
    },
  },
}
```
This forces all local client requests targeting `/api/opencode/...` to route through Vite's Node.js proxy backend, appending the correct headers to safely bypass CORS constraints.

#### **4.2. Custom Node Handle Fix**
To allow React Flow to connect edges (arrows) between custom nodes, source and target connection handles were integrated into the custom `<NeonNode />` module:
```javascript
<Handle type="target" position={Position.Left} className="!bg-cyan-500 !w-2 !h-2 !border-0" />
{/* Node Content */}
<Handle type="source" position={Position.Right} className="!bg-cyan-500 !w-2 !h-2 !border-0" />
```

---

### **5. Installation & Local Development**

1.  **Install dependencies:**
    ```bash
    npm install
    ```
2.  **Configure Environment Variables (`.env`):**
    ```env
    VITE_OPENROUTER_KEY=your_openrouter_key
    VITE_OPENCODE_KEY=your_opencode_go_key
    ```
3.  **Start the Development Server:**
    ```bash
    npm run dev
    ```
    Access the interface at **`http://localhost:5173/`**.

---
*Report compiled on May 20, 2026.*
