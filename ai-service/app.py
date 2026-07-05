from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
import time
import sys
import socket

# Force Python to use IPv4 to bypass broken IPv6 configurations (SynSent hangs)
orig_getaddrinfo = socket.getaddrinfo
def patched_getaddrinfo(*args, **kwargs):
    responses = orig_getaddrinfo(*args, **kwargs)
    return [r for r in responses if r[0] == socket.AF_INET]
socket.getaddrinfo = patched_getaddrinfo

# Use the official high-speed Hugging Face mirror to bypass ISP-level blocking
# os.environ["HF_ENDPOINT"] = "https://hf-mirror.com"

# Increase Hugging Face download timeout to 10 minutes (600s) to prevent ReadTimeoutError
os.environ["HF_HUB_DOWNLOAD_TIMEOUT"] = "600"

# Configure phonemizer to use the installed eSpeak NG library on Windows
try:
    from phonemizer.backend.espeak.wrapper import EspeakWrapper
    for p in [
        r'C:\Program Files\eSpeak NG\libespeak-ng.dll',
        r'C:\Program Files (x86)\eSpeak NG\libespeak-ng.dll'
    ]:
        if os.path.exists(p):
            EspeakWrapper.set_library(p)
            print(f"DEBUG: Espeak library successfully configured at: {p}")
            break
except Exception as e:
    print(f"WARNING: Could not configure espeak-ng path: {e}")

import numpy as np
import scipy.io.wavfile
from pydub import AudioSegment
import torch
import asyncio
import edge_tts
import threading

# ---------------------------------------------------------------------------
# Setup Paths for DiffRhythm
# ---------------------------------------------------------------------------
DIFFRHYTHM_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), 'DiffRhythm'))
sys.path.append(DIFFRHYTHM_DIR)
sys.path.append(os.path.join(DIFFRHYTHM_DIR, 'infer'))

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

# Device Setup
device = "cuda" if torch.cuda.is_available() else "cpu"
print(f"DEBUG: Using device: {device}")

# Globals for DiffRhythm
DIFFRHYTHM_LOADED = False
cfm_model = None
tokenizer = None
muq_model = None
vae_model = None

def load_diffrhythm_background():
    global DIFFRHYTHM_LOADED, cfm_model, tokenizer, muq_model, vae_model
    try:
        print("DEBUG: Pre-loading DiffRhythm models in a background thread... (downloads ~3.5 GB if first time)")
        
        # Temporarily change working directory to DiffRhythm so relative paths work in prepare_model
        original_cwd = os.getcwd()
        os.chdir(DIFFRHYTHM_DIR)
        
        try:
            from infer_utils import prepare_model
            # max_frames = 2048 corresponds to 95 seconds song
            cfm, tok, muq, vae = prepare_model(2048, device)
            
            cfm_model = cfm
            tokenizer = tok
            muq_model = muq
            vae_model = vae
            
            print("DEBUG: DiffRhythm models loaded successfully!")
            DIFFRHYTHM_LOADED = True
        finally:
            os.chdir(original_cwd)
            
    except Exception as e:
        print(f"WARNING: DiffRhythm background loading failed: {e}")
        DIFFRHYTHM_LOADED = False

# Start loading synchronously to guarantee thread-safety with PyTorch CUDA on Windows
load_diffrhythm_background()

# ---------------------------------------------------------------------------
# FFmpeg Configuration
# ---------------------------------------------------------------------------
import shutil
system_ffmpeg = shutil.which("ffmpeg")
system_ffprobe = shutil.which("ffprobe")

if system_ffmpeg and system_ffprobe:
    print(f"DEBUG: FFmpeg detected in system PATH: {system_ffmpeg}")
else:
    # Try to search dynamic winget installation path for the current user
    user_home = os.path.expanduser("~")
    winget_ffmpeg_dir = os.path.join(user_home, "AppData", "Local", "Microsoft", "WinGet", "Packages")
    found = False
    if os.path.exists(winget_ffmpeg_dir):
        for root, dirs, files in os.walk(winget_ffmpeg_dir):
            if "ffmpeg.exe" in files and "ffprobe.exe" in files:
                FFMPEG_DIR = root
                AudioSegment.converter = os.path.join(FFMPEG_DIR, "ffmpeg.exe")
                AudioSegment.ffprobe = os.path.join(FFMPEG_DIR, "ffprobe.exe")
                os.environ["PATH"] += os.pathsep + FFMPEG_DIR
                print(f"DEBUG: FFmpeg dynamically found via WinGet at: {FFMPEG_DIR}")
                found = True
                break
    if not found:
        fallback_dir = os.path.join(user_home, "AppData", "Local", "Microsoft", "WinGet", "Packages", "Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe", "ffmpeg-8.1.1-full_build", "bin")
        if os.path.exists(fallback_dir):
            AudioSegment.converter = os.path.join(fallback_dir, "ffmpeg.exe")
            AudioSegment.ffprobe = os.path.join(fallback_dir, "ffprobe.exe")
            os.environ["PATH"] += os.pathsep + fallback_dir
            print(f"DEBUG: FFmpeg fallback configured at {fallback_dir}")
        else:
            print("WARNING: FFmpeg was not found in PATH or WinGet packages! Audio mixing might fail. Please install FFmpeg.")

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUTPUT_DIR = os.path.join(os.getcwd(), 'generated_songs')
BEATS_DIR = os.path.join(BASE_DIR, 'assets', 'beats')

print(f"DEBUG: Beats directory: {BEATS_DIR}")
print(f"DEBUG: Beats found: {os.listdir(BEATS_DIR) if os.path.exists(BEATS_DIR) else 'NOT FOUND'}")

if not os.path.exists(OUTPUT_DIR):
    os.makedirs(OUTPUT_DIR)


# ---------------------------------------------------------------------------
# Route: Serve generated audio files
# ---------------------------------------------------------------------------
@app.route('/generated_songs/<path:filename>')
def serve_song(filename):
    return send_from_directory(OUTPUT_DIR, filename)

@app.route('/assets/beats/<path:filename>')
def serve_beat(filename):
    return send_from_directory(BEATS_DIR, filename)


# ---------------------------------------------------------------------------
# Helper: Convert lyrics to LRC format
# ---------------------------------------------------------------------------
def convert_to_lrc(plain_lyrics: str, interval_sec: float = 8.0) -> str:
    lines = [line.strip() for line in plain_lyrics.split('\n') if line.strip()]
    lrc_lines = []
    current_time = 2.0  # Start singing at 2.0 seconds
    for line in lines:
        minutes = int(current_time // 60)
        seconds = current_time % 60
        time_str = f"[{minutes:02d}:{seconds:05.2f}]"
        lrc_lines.append(f"{time_str} {line}")
        current_time += interval_sec
    return '\n'.join(lrc_lines)


# ---------------------------------------------------------------------------
# API Endpoint: /generate
# ---------------------------------------------------------------------------
@app.route('/generate', methods=['POST'])
def generate():
    try:
        data = request.json
        lyrics     = data.get('lyrics', '')
        genre      = data.get('genre', 'pop')
        vocal_style = data.get('vocal_style', 'female')
        language   = data.get('language', 'english')

        if not lyrics:
            return jsonify({"status": "error", "message": "No lyrics provided"}), 400

        print(f"\n{'='*60}")
        print(f"BeatX DiffRhythm Generation | genre={genre} | style={vocal_style}")
        print(f"{'='*60}")

        # 1. Fallback to high-speed Edge-TTS preview if model isn't loaded yet
        if not DIFFRHYTHM_LOADED:
            print("DEBUG: DiffRhythm is not loaded yet in background. Falling back to high-speed Edge-TTS!")
            fallback_filename = f"fallback_{int(time.time())}.mp3"
            fallback_path = os.path.join(OUTPUT_DIR, fallback_filename)
            
            async def speak():
                # Select standard voices
                if language == "hindi":
                    voice = "hi-IN-SwaraNeural" if vocal_style == "female" else "hi-IN-MadhurNeural"
                else:
                    voice = "en-US-AriaNeural" if vocal_style == "female" else "en-US-GuyNeural"
                
                clean_lyrics = lyrics.replace("♪", "").strip()
                communicate = edge_tts.Communicate(clean_lyrics, voice)
                await communicate.save(fallback_path)

            asyncio.run(speak())
            
            base_url = request.host_url.rstrip('/')
            audio_url = f"{base_url}/generated_songs/{fallback_filename}"
            fallback_beat_filename = f"{genre.lower()}.mp3"
            beat_url = f"{base_url}/assets/beats/{fallback_beat_filename}"
            
            return jsonify({
                "status": "success",
                "audioUrl": audio_url,
                "beatUrl": beat_url,
                "mixingSuccess": False,
                "duration": 60,
                "message": "AI Models are downloading/loading. Enjoying a high-speed preview fallback."
            })

        # 2. Convert plain lyrics to LRC
        lrc_content = convert_to_lrc(lyrics)
        print("DEBUG: Converted Lyrics to LRC:")
        try:
            print(lrc_content.encode('utf-8', errors='replace').decode(sys.stdout.encoding or 'utf-8', errors='replace'))
        except Exception:
            print("[LRC content contains unprintable characters]")

        # 3. Perform DiffRhythm Generation
        original_cwd = os.getcwd()
        os.chdir(DIFFRHYTHM_DIR)
        
        try:
            from infer_utils import get_lrc_token, get_style_prompt, get_negative_style_prompt, get_reference_latent
            from infer import inference
            import torchaudio
            
            max_frames = 2048
            audio_length = 95
            
            # Tokenize LRC
            lrc_prompt, start_time, end_frame, song_duration = get_lrc_token(
                max_frames, lrc_content, tokenizer, audio_length, device
            )
            
            # Style Prompt
            style_text = f"A high-quality {genre} song with {vocal_style} vocals, clear studio mix, 44100Hz"
            style_prompt = get_style_prompt(muq_model, prompt=style_text)
            
            # Negative Style Prompt
            negative_style_prompt = get_negative_style_prompt(device)
            
            # Latent Prompt
            latent_prompt, pred_frames = get_reference_latent(
                device, max_frames, False, None, None, vae_model
            )
            
            # Inference
            print("DEBUG: Starting DiffRhythm inference on GPU...")
            s_t = time.time()
            generated_songs = inference(
                cfm_model=cfm_model,
                vae_model=vae_model,
                cond=latent_prompt,
                text=lrc_prompt,
                duration=end_frame,
                style_prompt=style_prompt,
                negative_style_prompt=negative_style_prompt,
                start_time=start_time,
                pred_frames=pred_frames,
                chunked=True,  # Chunked decoding is safe and optimized for 8GB VRAM cards
                batch_infer_num=1,
                song_duration=song_duration
            )
            print(f"DEBUG: Inference complete in {time.time() - s_t:.2f} seconds")
            
            generated_song = generated_songs[0]
            
            # Save as temporary WAV
            temp_wav_filename = f"temp_{int(time.time())}.wav"
            temp_wav_path = os.path.join(OUTPUT_DIR, temp_wav_filename)
            torchaudio.save(temp_wav_path, generated_song, sample_rate=44100)
            
            # Convert WAV to high-quality MP3 using Pydub
            final_filename = f"song_{int(time.time())}.mp3"
            final_path = os.path.join(OUTPUT_DIR, final_filename)
            
            wav_segment = AudioSegment.from_wav(temp_wav_path)
            wav_segment.export(final_path, format="mp3", bitrate="192k")
            
            # Cleanup temp WAV
            if os.path.exists(temp_wav_path):
                os.remove(temp_wav_path)
                
            base_url = request.host_url.rstrip('/')
            audio_url = f"{base_url}/generated_songs/{final_filename}"
            
            return jsonify({
                "status": "success",
                "audioUrl": audio_url,
                "beatUrl": "",
                "mixingSuccess": True,
                "duration": 95,
                "message": "DiffRhythm full-song generation complete!"
            })
            
        finally:
            os.chdir(original_cwd)

    except Exception as e:
        print(f"ERROR in /generate: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({"status": "error", "message": str(e)}), 500


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=False)
