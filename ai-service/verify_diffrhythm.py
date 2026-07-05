import os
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

# Setup paths
diff_rhythm_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), 'DiffRhythm'))
sys.path.append(diff_rhythm_dir)
sys.path.append(os.path.join(diff_rhythm_dir, 'infer'))

print("Current CWD:", os.getcwd())
print("Changing CWD to:", diff_rhythm_dir)

original_cwd = os.getcwd()
os.chdir(diff_rhythm_dir)

try:
    import torch
    print("CUDA Available:", torch.cuda.is_available())
    
    from infer_utils import prepare_model
    print("Loading models (Downloads ~3.5 GB if first time)...")
    
    device = "cuda" if torch.cuda.is_available() else "cpu"
    
    # 2048 max_frames corresponds to 95 seconds song
    cfm, tokenizer, muq, vae = prepare_model(2048, device)
    print("SUCCESS: DiffRhythm models loaded successfully on", device)
    
finally:
    os.chdir(original_cwd)
