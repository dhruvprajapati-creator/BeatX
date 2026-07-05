# BeatX - Local High-Fidelity AI Lyrical Music Generation Platform

**BeatX** is a professional-grade AI music generation SaaS developed as a B.Tech CSE Minor Project. It leverages cutting-edge joint-diffusion models and audio processing pipelines to transform text lyrics into complete, studio-quality songs featuring expressive vocals and dynamically synthesized instrumental tracks.

The platform is optimized for local execution on **NVIDIA RTX GPUs** using **PyTorch CUDA**, offering professional music synthesis at zero cloud cost.

---

## 🚀 Architectural Overview

BeatX solves the complexity of local music production by providing a high-fidelity joint vocal-and-instrumental diffusion synthesis pipeline:

```mermaid
graph TD
    A[React Glassmorphic UI] -- REST API --> B[Express Orchestration Server]
    B -- MongoDB --> C[(Mongoose Store)]
    B -- REST API --> D[Flask AI Service]
    D -- PyTorch CUDA --> E[DiffRhythm Model Suite]
    E -- VAE Decoder --> F[High-Fidelity WAV]
    D -- Edge-TTS Fallback --> G[Neural Vocal Preview]
    F -- FFmpeg & Pydub --> H[Master MP3 Output]
    G -- Multi-Track Mix --> H
    H -- URL --> B
```

---

## ✨ Core & Upgraded Features

* **State-of-the-Art DiffRhythm Integration**: 
  * Powered by the **ASLP-Lab DiffRhythm** joint vocal-and-instrumental generation engine. 
  * Automatically models pitch, rhythm, expressive human-like vocals, and orchestration simultaneously via flow-matching diffusion.
* **GPU CUDA Acceleration**: Fully optimized for local execution on **NVIDIA RTX 4060 (8GB VRAM)** using PyTorch CUDA execution. Completes 95-second full-song synthesis in **under 25 seconds**!
* **Robust Multi-Lingual Phonemizer**:
  * Integrated **eSpeak-NG** to tokenize and synthesize multi-lingual lyrics (supporting **English, Hindi, and special symbols**).
  * Dynamically maps Windows library DLLs (`libespeak-ng.dll`) before tokenizer load.
* **Dual-Inference Engine (Resilient Fallback)**:
  * If the deep diffusion models are preloading, the server gracefully serves a high-speed preview fallback using **Microsoft Neural Voices (Edge-TTS)** combined with custom genre-specific instrumental loops.
* **Database Studio Monitor Tracking**:
  * Custom Mongoose database schema to save generation types.
  * Real-time UI indicator: Displays **`● STUDIO MIX`** for DiffRhythm GPU masters, and **`● LIVE SYNC ACTIVE`** for preview fallbacks.

---

## 🛠️ Technology Stack

### 💻 Frontend (Visual Studio)
* **Framework**: React 18 (Vite)
* **Styling**: Vanilla Custom CSS (Glassmorphism & Glass Panels)
* **Icons & Animation**: Lucide React & Framer Motion
* **Audio Player**: Multi-track HTML5 synchronized audio player with dynamic volume balance.

### 🌐 Backend (Orchestration)
* **Runtime**: Node.js & Express
* **Database**: MongoDB (Local Instance / Mongoose ODM)
* **Security**: JWT Authentication & Bcrypt password hashing
* **Storage**: Multi-track metadata with audio/beat url tracking.

### 🧠 AI Microservice (Generation)
* **Framework**: Python 3.11 + Flask
* **Diffusion Model**: ASLP-Lab DiffRhythm (CFM Model + VAE Vocoder + MuQ Text Encoders) ~ **5.5 GB in total**
* **Tokenizer**: G2P (Grapheme-to-Phoneme) with English/Chinese Bert ONNX models.
* **Audio Mastering Engine**: Pydub & FFmpeg (192kbps MP3 exports).

---

## 📂 Project Directory Structure

```text
BeatX-main/
├── frontend/             # React (Vite) User Dashboard
├── backend/              # Node.js + Express + MongoDB Server
├── ai-service/           # Python Flask AI Generation Microservice
│   ├── DiffRhythm/       # DiffRhythm Model Implementations & Configs
│   ├── pretrained/       # Locally Cached Model Weights (~5.5 GB)
│   └── app.py            # Flask AI Endpoint with dynamic CUDA preloading
├── assets/               # Stock Beats & System assets
└── docs/                 # Minor Project Reports and Diagrams
```

---

## ⚙️ Installation & Setup (Windows Guide)

### 1. System Requirements & Prerequisites
* **Windows 10/11** with **NVIDIA GPU** (RTX 30/40 Series recommended)
* **Node.js** v18+ & **Python** v3.11.x
* **MongoDB**: A local instance running on port `27017`
* **eSpeak-NG**: Installed to `C:\Program Files\eSpeak NG` for phonemizer tokenizer mapping.
* **FFmpeg**: Configured in system variables or system PATH.

---

### 🚀 Running the Platform (3-Terminal Guide)

To launch BeatX, open three separate terminal windows and follow the steps:

#### 1️⃣ Terminal 1: Python Flask AI Microservice
* Navigate to the directory:
  ```powershell
  cd ai-service
  ```
* Activate the virtual environment and launch:
  ```powershell
  .\venv\Scripts\python.exe app.py
  ```
* 💡 **Note**: Because the model weights are fully loaded into the GPU VRAM synchronously, it will take about **20 seconds** to boot. Once ready, it prints `DEBUG: DiffRhythm models loaded successfully!` and starts listening on port `5001`.

#### 2️⃣ Terminal 2: Node.js Express Backend
* Navigate to the directory:
  ```powershell
  cd backend
  ```
* Start the server:
  ```powershell
  npm run dev
  ```
* 💡 **Note**: It will successfully connect to your local MongoDB on `mongodb://localhost:27017/beatx` and print `BeatX Backend Server running on port 5000`.

#### 3️⃣ Terminal 3: Vite React Frontend
* Navigate to the directory:
  ```powershell
  cd frontend
  ```
* Start the hot-reloading dev server:
  ```powershell
  npm run dev
  ```
* 💡 **Note**: Once Vite builds, open [**http://localhost:5173**](http://localhost:5173) in your browser!

---

## 👥 The Team
* **Sourabh Kumar** - Lead Full Stack Developer
* **Dhruv Prajapati** - AI/ML Engineer and Database Management
* **Sujal Mittal** - Tester & Documentation
