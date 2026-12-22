import numpy as np, soundfile as sf, sherpa_onnx as so, librosa
W='/home/claude/voice/m/sherpa-onnx-whisper-base.en/base.en-'; rec=so.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',num_threads=2)
def hear(y,sr):
    y=y.mean(1) if y.ndim>1 else y; q=rec.create_stream(); q.accept_waveform(16000,np.concatenate([np.zeros(4000),librosa.resample(y.astype(np.float64),orig_sr=sr,target_sr=16000),np.zeros(6000)]).astype(np.float32)); rec.decode_stream(q); return q.result.text.strip()
