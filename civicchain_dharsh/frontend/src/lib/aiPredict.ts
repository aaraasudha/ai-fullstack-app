import * as tmImage from "@teachablemachine/image";

let model: any;
let maxPredictions: number;

export const loadModel = async () => {
  const modelURL = "/ai-model/model.json";
  const metadataURL = "/ai-model/metadata.json";

  model = await tmImage.load(modelURL, metadataURL);
  maxPredictions = model.getTotalClasses();
};

export const predictImage = async (image: HTMLImageElement) => {
  if (!model) {
    await loadModel();
  }

  const prediction = await model.predict(image);

  console.log("AI Prediction:", prediction);

  return prediction;
};