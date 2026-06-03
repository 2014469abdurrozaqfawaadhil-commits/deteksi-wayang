from flask import (
    Flask,
    request,
    jsonify,
    render_template
)
from flask_cors import CORS

import tensorflow as tf
import numpy as np

from PIL import Image

app = Flask(__name__)
CORS(app)

@app.route("/")
def home():

    return render_template(
        "index.html"
    )

# Load model sekali saat server start
model = tf.keras.models.load_model("wayang_model.h5")

class_names = [
    'abimanyu',
    'anoman',
    'arjuna',
    'bagong',
    'baladewa',
    'bima',
    'buta',
    'cakil',
    'durna',
    'dursasana',
    'duryudana',
    'gareng',
    'gatotkaca',
    'karna',
    'kresna',
    'nakula_sadewa',
    'patih_sabrang',
    'petruk',
    'puntadewa',
    'semar',
    'sengkuni',
    'togog'
]

wayang_descriptions = {

    "abimanyu":
    "Abimanyu adalah putra Arjuna yang terkenal berani dan gugur sebagai ksatria muda dalam perang Bharatayudha.",

    "anoman":
    "Anoman adalah tokoh kera putih dalam kisah Ramayana yang terkenal karena keberanian, kesetiaan, dan kecerdasannya.",

    "arjuna":
    "Arjuna merupakan salah satu Pandawa yang dikenal sebagai pemanah terbaik dan memiliki sifat bijaksana.",

    "bagong":
    "Bagong adalah tokoh punakawan yang lucu, polos, dan sering menyampaikan kritik sosial dengan cara jenaka.",

    "baladewa":
    "Baladewa adalah kakak Kresna yang dikenal tegas, kuat, dan memiliki kesaktian luar biasa.",

    "bima":
    "Bima adalah Pandawa kedua yang memiliki tubuh besar, kekuatan luar biasa, dan sifat jujur.",

    "buta":
    "Buta merupakan tokoh raksasa dalam pewayangan yang biasanya melambangkan kekuatan dan sifat kasar.",

    "cakil":
    "Cakil adalah tokoh antagonis yang terkenal melalui adegan perang Cakil melawan ksatria.",

    "durna":
    "Durna adalah guru para Pandawa dan Kurawa yang memiliki pengetahuan tinggi namun sering berada dalam dilema moral.",

    "dursasana":
    "Dursasana adalah adik Duryudana yang dikenal keras dan menjadi salah satu tokoh Kurawa utama.",

    "duryudana":
    "Duryudana adalah pemimpin Kurawa yang ambisius dan menjadi lawan utama Pandawa.",

    "gareng":
    "Gareng adalah salah satu punakawan yang bijaksana dan sering memberi nasihat kepada para ksatria.",

    "gatotkaca":
    "Gatotkaca adalah putra Bima yang terkenal mampu terbang dan memiliki kekuatan luar biasa.",

    "karna":
    "Karna adalah ksatria sakti yang terkenal dermawan dan menjadi sahabat setia Duryudana.",

    "kresna":
    "Kresna adalah raja Dwaraka yang bijaksana dan menjadi penasihat utama Pandawa.",

    "nakula_sadewa":
    "Nakula dan Sadewa adalah saudara kembar Pandawa yang dikenal cerdas, setia, dan berpenampilan tampan.",

    "patih_sabrang":
    "Patih Sabrang merupakan tokoh prajurit atau patih dari kerajaan seberang yang sering muncul dalam lakon perang.",

    "petruk":
    "Petruk adalah punakawan dengan ciri hidung panjang yang terkenal humoris dan cerdas.",

    "puntadewa":
    "Puntadewa atau Yudhistira adalah pemimpin Pandawa yang terkenal adil dan jujur.",

    "semar":
    "Semar adalah tokoh punakawan yang dianggap bijaksana dan menjadi pengasuh para ksatria.",

    "sengkuni":
    "Sengkuni adalah tokoh licik yang sering menggunakan tipu daya dalam kisah Mahabharata.",

    "togog":
    "Togog adalah tokoh punakawan dari pihak seberang yang dikenal sebagai penasihat yang setia."

}

@app.route("/predict", methods=["POST"])
def predict():

    if "image" not in request.files:
        return jsonify({
            "error": "Tidak ada gambar"
        })

    file = request.files["image"]

    image = Image.open(file).convert("RGB")

    image = image.resize((224, 224))

    image = np.array(image)

    image = image / 255.0

    image = np.expand_dims(image, axis=0)

    prediction = model.predict(image)

    prediction = prediction[0]

    class_index = np.argmax(prediction)

    confidence = float(
    prediction[class_index]
    )

    top_indices = np.argsort(
    prediction
    )[::-1][:5]

    top_predictions = []

    for idx in top_indices:

        top_predictions.append({

            "name":
            class_names[idx],

            "confidence":
            round(
                float(
                    prediction[idx]
                ) * 100,
                2
            )

        })

    # keluar dari loop dulu

    print("===== HASIL AI =====")
    print("Prediksi utama:",
        class_names[class_index])

    print("Top Prediction:")

    for item in top_predictions:
        print(item)

    print("====================")

    return jsonify({

        "class":
        class_names[class_index],

        "confidence":
        round(
            confidence * 100,
            2
        ),

        "description":
        wayang_descriptions[
            class_names[class_index]
        ],

        "top_predictions":
        top_predictions

    })

import os

if __name__ == "__main__":

    app.run(
        host="0.0.0.0",
        port=int(
            os.environ.get(
                "PORT",
                5000
            )
        )
    )