import io
import json
import numpy as np
from PIL import Image
from fastapi import FastAPI, File, UploadFile

try:
    from ai_edge_litert.interpreter import Interpreter
except ImportError:
    import tensorflow as tf
    Interpreter = tf.lite.Interpreter

app = FastAPI()

interpreter = Interpreter(model_path="leaf_cnn.tflite")
interpreter.allocate_tensors()
input_details = interpreter.get_input_details()
output_details = interpreter.get_output_details()

with open("class_names.json", "r") as f:
    CLASS_NAMES = json.load(f)

@app.get("/")
def health_check():
    return {"status": "LeafDoc ML-Service (TFLite) is running", "classes": len(CLASS_NAMES)}

@app.post("/predict")
async def predict_leaf(file: UploadFile = File(...)):
    image_bytes = await file.read()
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB").resize((128, 128))
    img_array = np.expand_dims(np.array(img, dtype=np.float32), axis=0)

    interpreter.set_tensor(input_details[0]["index"], img_array)
    interpreter.invoke()
    predictions = interpreter.get_tensor(output_details[0]["index"])[0]

    top_idx = int(np.argmax(predictions))
    clean_label = CLASS_NAMES[top_idx].replace("___", " - ").replace("__", " ").replace("_", " ")

    return {
        "disease": clean_label,
        "confidence": round(float(predictions[top_idx]) * 100, 1)
    }