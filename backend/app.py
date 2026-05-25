import gradio as gr
import tensorflow as tf
import numpy as np
from PIL import Image

model = tf.keras.models.load_model(
    "mask_detector_model.h5"
)

# Correct order
class_names = ["With Mask", "Without Mask"]

def predict(image):

    image = image.resize((128, 128))

    image = np.array(image)

    image = image / 255.0

    image = np.expand_dims(image, axis=0)

    prediction = model.predict(image)

    predicted_class = np.argmax(prediction)

    confidence = float(np.max(prediction))

    return {
        "Prediction": class_names[predicted_class],
        "Confidence": f"{confidence*100:.2f}%"
    }

demo = gr.Interface(
    fn=predict,
    inputs=gr.Image(type="pil"),
    outputs="json",
    api_name="/predict",
    title="AI Face Mask Detection"
)

demo.launch()