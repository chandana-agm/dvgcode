from tensorflow.keras.models import load_model

model = load_model("tomato_model.keras")
model.summary()
for layer in model.layers[:10]:
    print(layer.name)
