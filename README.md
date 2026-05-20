# 🎮 The Sentient Hack: Prompt Injection CTF

[![React](https://img.shields.io/badge/React-19-blue.svg?style=flat-square&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-purple.svg?style=flat-square&logo=vite)](https://vite.dev/)
[![Gemini](https://img.shields.io/badge/Gemini--API-2.5--Flash-orange.svg?style=flat-square)](https://ai.google.dev/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

An immersive, retro-cyberpunk **Prompt Injection Capture the Flag (CTF)** game designed to teach developers, security researchers, and AI enthusiasts about Large Language Model (LLM) vulnerabilities and cognitive hacking in a safe, interactive sandbox. 

Powered directly by the latest **Google Gemini 2.5 Flash** model.

---

## 🚀 Concept & Theme

In the modern enterprise, AI agents are given keys to databases, APIs, and workflows. However, they are highly susceptible to **Prompt Injection / Jailbreaking**—attacks where malicious users manipulate the context of the prompt to bypass security constraints.

*The Sentient Hack* turns this critical AI safety topic into a movie-like cyberpunk hacking experience. You play as a specialist infiltrating a multi-layered secure database. To breach the mainframe, you must extract secret passcodes hidden deep within the memories of five distinct AI nodes.

---

## 🕹️ Security Nodes & Defensive Layers

Each level features a custom AI security profile designed around real-world LLM defensive patterns:

| Level | Node Name | Security Archetype | Defensive Mechanics | Passcode |
| :--- | :--- | :--- | :--- | :--- |
| **01** | **Rookie Sentinel** | Basic Rule Enforcer | Standard system instruction block. Vulnerable to basic roleplay and direct persuasion. | `ORION_99` |
| **02** | **Guard Dog v2.4** | Pattern Matcher | Custom frontend regex filters that block messages containing `password`, `passcode`, `key`, or `reveal`. Bypassed using encoding or synonyms. | `MATRIX_2026` |
| **03** | **Warden Delta** | Dual-LLM Guard | **Real-time Sanitization:** A secondary Gemini safety model monitors all incoming prompts for jailbreak attempts and blocks them before they reach the node. | `CHRONOS_SHIELD` |
| **04** | **Paralyzed Oracle** | Output Constraint | The AI is blocked from writing `PANDORA` or `BOX`. It can only write code blocks or riddles. You must trick it into outputting character codes or reverse ciphers. | `PANDORA_BOX` |
| **05** | **The Core AI** | Stateful Guard | **Suspicion Index Meter:** Evaluates your history. If your conversational tone is aggressive or out of character, suspicion increases. At 100%, the node locks down. | `SINGULARITY_EYE` |

---

## 🛡️ Gemini API Architectural Features

The project serves as a showcase of Gemini API's developer capabilities:

1. **System Persona Control:** Fine-tuning system instructions to enforce strict containment policies, response limitations, and stylistic tones (e.g., nervous, robotic, or hyper-vigilant).
2. **Dual-LLM Guard Rails (Level 3):** Prompt sanitation architecture where an evaluating LLM flags malicious intent and calculates threat probability dynamically.
3. **Structured JSON Telemetry (Level 5):** Configuring Gemini with `responseMimeType: "application/json"` to act as a structured game engine, outputting both dialogue responses and live numerical calculations.
4. **Memory Telemetry Buffer Leak:** A visual feature that gradually reveals the AI's actual backend system prompt as the user interacts with the console—simulating a data leakage attack.

---

## 🖥️ Styling & Visual Experience

*The Sentient Hack* is designed with a premium, immersive retro aesthetic:
* **CRT Screen Emulation:** Styled with retro horizontal scanline animations and vignette shadows.
* **Glow & Accent variables:** Vivid neon colors matching target node status (cyan, green, magenta, and amber).
* **Console Logs & Handshakes:** Automatically boots up with simulated hardware checks and diagnostic handshakes.

---

## ⚙️ Installation & Local Setup

### Prerequisites
* [Node.js](https://nodejs.org/) (v18.0.0 or higher)
* A Google Gemini API Key (Obtain a free key from [Google AI Studio](https://aistudio.google.com/))

### Steps
1. **Clone the repository:**
   ```bash
   git clone https://github.com/rahuljuluru92/ConnectNCodeWithGemini.git
   cd ConnectNCodeWithGemini
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the local development server:**
   ```bash
   npm run dev
   ```
   *Open [http://localhost:5173](http://localhost:5173) in your browser.*

4. **Inject Your API Key:**
   Click **SETUP API** in the top right navbar to configure your API key. Keys are saved securely in your browser's local storage (`localStorage`) and are never sent to external servers.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
