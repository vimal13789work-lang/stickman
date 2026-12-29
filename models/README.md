# models

`u2netp.onnx`: फ़ोटो का बैकग्राउंड हटाने वाला छोटा मॉडल (4.6 MB), U-2-Net से (https://github.com/xuebinqin/U-2-Net), लाइसेंस Apache 2.0। फ़ाइल rembg की रिलीज़ से ली गई है। फ़ोटो कहीं भेजी नहीं जाती, मॉडल ब्राउज़र में ही चलता है।

`pose-full.onnx`: फ़ोटो में कंधे, कोहनी, घुटने जैसे जोड़ पहचानने वाला मॉडल (6.4 MB), Google MediaPipe के Pose Landmark (full) से (https://github.com/google-ai-edge/mediapipe, npm `@mediapipe/pose` 0.5.1675469404), लाइसेंस Apache 2.0 (`pose.LICENSE.txt`)। tflite से tf2onnx से बदला, वज़न half precision में रखे। ये भी ब्राउज़र में ही चलता है।
