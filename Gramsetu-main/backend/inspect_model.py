from tensorflow.keras.models import load_model
import numpy as np

try:
    model = load_model("tomato_model.keras")
    print(f"Model loaded successfully.")
    print(f"Input shape: {model.input_shape}")
    print(f"Output shape: {model.output_shape}")
    
    # Test with dummy input
    dummy_input = np.random.rand(1, 224, 224, 3)
    pred = model.predict(dummy_input)
    print(f"Prediction for dummy input: {pred}")
    print(f"Prediction shape: {pred.shape}")

except Exception as e:
    print(f"Error: {e}")
