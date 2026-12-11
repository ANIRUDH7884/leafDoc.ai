import io
import json
import numpy as np
from PIL import Image
import tensorflow as tf
from fastapi import FastAPI, File, UploadFile

app = FastAPI()

# Load your Colab-trained CNN & class labels once at startup
model = tf.keras.models.load_model("leaf_cnn.keras")
with open("class_names.json", "r") as f:
    CLASS_NAMES = json.load(f)

@app.post("/predict")
async def predict_leaf(file: UploadFile = File(...)):
    image_bytes = await file.read()
    # Resize to (128, 128) to match your Colab model's Input(shape=(128, 128, 3))
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB").resize((128, 128))
    
    # Note: Rescaling(1./255) is already built inside leaf_cnn.keras
    img_array = np.expand_dims(np.array(img, dtype=np.float32), axis=0)
    
    predictions = model.predict(img_array)[0]
    top_idx = int(np.argmax(predictions))
    
    # Clean up label formatting (e.g., "Tomato___Early_blight" -> "Tomato - Early blight")
    clean_label = CLASS_NAMES[top_idx].replace("___", " - ").replace("_", " ")
    
    return {
        "disease": clean_label,
        "confidence": round(float(predictions[top_idx]) * 100, 1)
    }