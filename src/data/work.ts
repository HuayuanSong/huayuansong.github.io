export const github = "https://github.com/HuayuanSong";
export const linkedin = "https://www.linkedin.com/in/huayuansong/";
export const hf = "https://huggingface.co/huathedev";
const space = "https://huggingface.co/spaces/huathedev/";
const pages = "https://huayuansong.github.io/";

export const projects = [
  { title:"Open Current", id:"open-current", repo:"open-current", app:pages+"open-current/", area:"Forecasting", methods:["Time-series forecasting","Ensemble learning"], question:"Can I keep a two-day power forecast up to date on a CPU?", image:"wind.svg", duration:"0:36" },
  { title:"Denmark in Motion", id:"migration", repo:"denmark-in-motion", app:pages+"denmark-in-motion/", area:"Data visualization", methods:["Network science","Spatial analysis"], question:"Which towns do people move between?", image:"map.svg", duration:"0:40" },
  { title:"3D tooth segmentation", id:"teeth", repo:"TeethSegFront", app:space+"3D-Teeth-Scan-Semantic-Segmentation-with-MeshSegNet", area:"Computer vision", methods:["Geometric deep learning","Computer vision"], question:"Where does one tooth end and the next begin?", image:"teeth.jpg", duration:"" },
  { title:"Storybell", id:"storybell", repo:"storybell", app:space+"storybell", area:"Generative AI", methods:["Multimodal generation","Speech synthesis"], question:"How do I fit a writer, illustrator and narrator on a laptop?", image:"p1.webp", duration:"0:52" },
  { title:"Fjord Salmon Lab", id:"fjord", repo:"fjord-salmon-lab", app:pages+"fjord-salmon-lab/", area:"Simulation", methods:["Mathematical modeling","Simulation"], question:"Run the same season with warmer water.", image:"fjord.jpg", duration:"0:38" },
  { title:"Nærmad", id:"naermad", repo:"naermad", app:pages+"naermad/", area:"Generative AI", methods:["Language models","Structured generation"], question:"What will I pay for the discounted items in an AI recipe?", image:"bag.webp", duration:"0:35" },
  { title:"FindYourSong", id:"findsong", repo:"findsong", app:space+"spotify-song-recommender-working", area:"Recommenders", methods:["Recommender systems","Similarity search"], question:"Find a track with a similar sound.", image:"findsong.jpg", duration:"0:14" },
  { title:"StoryCut", id:"storycut", repo:"storycut", app:space+"storycut", area:"Generative AI", methods:["Multimodal generation","Video synthesis"], question:"Can I catch a timing problem before I spend GPU time on video?", image:"storycut.jpg", duration:"0:39" },
  { title:"HaiKool", id:"haikool", repo:"haikool", app:space+"haikool-haiku-poem-image-generator", area:"Generative AI", methods:["Language models","Constrained decoding"], question:"Can a language model count syllables?", image:"lake.webp", duration:"0:15" },
];

export const notes = [
  { slug:"would-you-ship-it", title:"Would you have shipped this model?", area:"Open Current", minutes:4, image:"picks.svg", project:"open-current", interactive:true,
    summary:"Pick a model using the errors and timings I had before the October test, or skip to what I chose and why." },
  { slug:"missing-tooth", title:"A missing tooth at 97.64% accuracy", area:"3D tooth segmentation", minutes:2, image:"teeth.jpg", project:"teeth", interactive:true,
    summary:"I deliberately mislabeled 3,879 vertices on a dental scan. Move the errors around the jaw and see what happens to one tooth." },
  { slug:"eight-extra-syllables", title:"Three lines, eight syllables too many", area:"HaiKool", minutes:3, image:"lighthouse.svg", project:"haikool", interactive:true,
    summary:"My first check counted lines. It missed eight extra syllables. I ran both versions of HaiKool on the same four scenes." },
  { slug:"one-weigh-in", title:"When would you weigh the fish?", area:"Fjord Salmon Lab", minutes:2, image:"fjord.jpg", project:"fjord", interactive:true,
    summary:"I fitted three growth curves to the same final weight. You get one more measurement to tell them apart." },
  { slug:"forecasting-on-a-cpu", title:"The 13-second baseline", area:"Open Current", minutes:2, image:"wind.svg", project:"open-current",
    summary:"How much did the new models improve my forecast? The answer changed when I refitted LightGBM with the original features." },
  { slug:"aarhus", title:"How did Aarhus gain 959 residents?", area:"Denmark in Motion", minutes:2, image:"map.svg", project:"migration",
    summary:"I subtracted departures from arrivals to measure growth. To see how closely Aarhus and Copenhagen are connected, I added them." },
  { slug:"the-red-jumper", title:"Keeping the fox in the same red jumper", area:"Storybell", minutes:2, image:"p1.webp", project:"storybell",
    summary:"I used the first illustration to keep Finn’s jumper consistent. By page three, he was repeating the pose, too." },
  { slug:"wind-forecast", title:"12,000 errors, 403 hours of weather", area:"Open Current", minutes:2, image:"ranges.svg", project:"open-current",
    summary:"The new wind forecast cut error by 10.6% in western Denmark. Was that enough to retire the old one? I counted how often I’d scored the same hour." }
];
export const jobs = [
  ["2026 – now", "Subsets", "Predicting and explaining subscriber retention."],
  ["2024 – 26", "3Shape Audio", "3D mesh processing for custom-fit hearing products."],
  ["2023 – 24", "GN Hearing", "Hearing aid manufacturing, the subject of my master’s thesis at DTU."],
  ["2021 – 23", "KMD", "Danish language models and invoice classification."],
  ["2020 – 21", "DMI", "Climate data visualization for Copernicus."],
];
