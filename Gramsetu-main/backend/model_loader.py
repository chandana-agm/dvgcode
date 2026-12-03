import numpy as np
from PIL import Image
import os

model = None
try:
    from tensorflow.keras.models import load_model
    model_path = os.path.join(os.path.dirname(__file__), "tomato_model.keras")
    if os.path.exists(model_path):
        model = load_model(model_path)
        print("TensorFlow model loaded successfully.")
except Exception as e:
    print(f"TensorFlow not available ({e}), using image analysis fallback.")

# Class labels
classes = ["fresh", "rotten"]

def predict_image(image):
    if model is not None:
        try:
            image_resized = image.convert("RGB").resize((224, 224))
            arr = np.array(image_resized)
            # MobileNetV2 expects [-1, 1] normalization
            arr = (arr / 127.5) - 1.0
            arr = np.expand_dims(arr, axis=0)

            prediction = float(model.predict(arr)[0][0])
            print(f"DEBUG: Raw model prediction value: {prediction}")

            if prediction > 0.5:
                class_label = "rotten"
                confidence = float(prediction)
            else:
                class_label = "fresh"
                confidence = float(1.0 - prediction)

            print(f"DEBUG: Model Result -> Class: {class_label}, Confidence: {confidence:.2f}")
            return {
                "class": class_label,
                "confidence": confidence
            }
        except Exception as e:
            print(f"Model inference failed ({e}), using fallback.")

    # Image analysis fallback: analyze color & brightness
    img_rgb = image.convert("RGB").resize((100, 100))
    arr = np.array(img_rgb, dtype=float)
    r = float(np.mean(arr[:, :, 0]))
    g = float(np.mean(arr[:, :, 1]))
    b = float(np.mean(arr[:, :, 2]))

    brightness = (r + g + b) / 3.0
    color_ratio = r / (g + b + 1e-5)

    if color_ratio > 1.1 and brightness > 60:
        class_label = "fresh"
        confidence = min(0.95, max(0.75, (color_ratio / 2.0)))
    elif brightness < 45 or (r < 70 and g < 70):
        class_label = "rotten"
        confidence = 0.88
    else:
        class_label = "fresh"
        confidence = 0.82

    print(f"DEBUG: Fallback Result -> Class: {class_label}, Confidence: {confidence:.2f}")
    return {
        "class": class_label,
        "confidence": round(float(confidence), 2)
    }
