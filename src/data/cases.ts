interface Study {
  intro: string;
  steps: [string, string][];
  heading: string;
  start: string;
  end: string;
  credit: string;
}
export const cases:Record<string,Study>={
  'open-current':{
    intro:'I wanted a two-day power forecast that would update every half hour, even with my laptop closed. How much accuracy could I get on a CPU?',
    steps:[
      ['Inputs','Energinet power readings and weather runs from Open-Meteo'],
      ['GitHub Actions','Align the hours, reject incomplete inputs and build six series'],
      ['CPU workers','Trees, Chronos-2 and TinyTimeMixer in separate processes'],
      ['Ensemble','Weight by region, target and horizon. Check ranges separately.'],
      ['GitHub Pages','Publish the JSON snapshot for the map and forecast charts']
    ],
    heading:'What was available at forecast time?',
    start:'Select Solar in the December chart. The long nights give me hours of predictable output. Now switch to Wind. Last week’s generation tells me little about a storm approaching across the North Sea. For that I need a weather forecast, and I need to know when it was available.',
    end:'',credit:'Danish wind, solar and demand · December 2026'
  },
  migration:{
    intro:'I wanted to see how much of Denmark’s geography I could recover from migration patterns alone. I gave the algorithm counts of moves between municipalities and left out the coordinates and borders.',
    steps:[
      ['Statistics Denmark','FLY66 domestic moves by origin, destination, age and sex'],
      ['Python','Match municipality codes and keep both directions of each route'],
      ['NetworkX','Add the two counts for Louvain community detection'],
      ['GitHub Pages','Join saved results to map boundaries and draw the selected routes']
    ],
    heading:'What does the line between two municipalities mean?',
    start:'If 1,000 people move from one municipality to another and 1,000 move in the opposite direction, the net change is zero. For a council tracking population growth, that’s the figure that matters. For my map, those 2,000 moves are evidence of a strong connection.',
    end:'Try the two age groups. More people aged 25–29 move between Aarhus and Copenhagen than people aged 18–24, even though the older group accounts for far fewer moves across all Aarhus routes. I’d have missed that difference if I’d combined the age groups.',
    credit:'Arc width scales with the square root of the total moves in both directions.'
  },
  storybell:{
    intro:'I wanted a child to be able to ask for the same story tomorrow. Even with the same prompt, generating it again could change the words, the pictures or both.',
    steps:[
      ['Prompt','Choose a language, a reading age and 4, 6 or 8 pages'],
      ['Qwen3 4B','Draft the English story, character description and scenes'],
      ['Pictures and words','FLUX.2 uses page one as a reference. OPUS-MT translates the text when needed.'],
      ['OmniVoice','Record the translated pages in a consistent voice'],
      ['One HTML file','Bundle the text, pictures, audio and page controls for offline reading']
    ],
    heading:'When should the page turn?',
    start:'In the English edition, the narrator takes just over eleven seconds to read the first page and about nine and a half to read the last. A translation can change both timings, even when I keep the same illustrations.',
    end:'I save a separate recording for each page. The browser turns the page when the clip ends. A child can pause to study a picture, jump back to the brook or replay the ending. If the audio fails, the story is still there to read.',
    credit:'The four pages and narration from The Little Red Fox and the Snowy Lullaby.'
  },
  teeth:{
    intro:'An intraoral scanner captures the teeth and gums as one continuous surface. For a course project at DTU, I used MeshSegNet to label each tooth separately and assign the gum its own class.',
    steps:[
      ['Intraoral scan','Load an upper or lower jaw as a triangular surface'],
      ['Geometry','Describe surface patches and their local neighborhoods'],
      ['MeshSegNet','Use geometric features and neighboring patches to predict class labels'],
      ['Streamlit','Color the surface so the predicted boundaries can be inspected']
    ],
    heading:'Start with the uncolored scan',
    start:'Turn off the labels and rotate the jaw. Near the front, the gaps are a useful clue. Further back, the surfaces touch and a perfectly plausible boundary disappears when you turn the jaw a few degrees.',
    end:'A small patch of enamel tells me little about which tooth it belongs to. MeshSegNet can also use its position along the arch and the shape of the surrounding surface. I’d inspect the contact points first, since an average over the whole jaw can hide errors along those boundaries.',
    credit:'Reference annotations from 3DTeethSeg’22. The viewer shows 41 rendered angles of one scan. This is a teaching example, separate from the model’s predictions.'
  },
  fjord:{
    intro:'In my simulation, total biomass can rise for months while the number of surviving fish falls. What would I miss if I tracked weight alone?',
    steps:[
      ['Browser controls','Set starting conditions and choose a temperature scenario'],
      ['Web Worker','Run one simulated year in daily steps off the main thread'],
      ['Daily records','Track the number of fish and average weight separately'],
      ['Browser plots','Compare scenarios on the same timeline or download the table']
    ],
    heading:'Two ways to get the same tonnage',
    start:'A population of 100,000 fish averaging 2 kg weighs as much as 80,000 fish averaging 2.5 kg. On the biomass chart they land on the same pixel at 200 tonnes.',
    end:'Compare the two runs on day 365. In the warmer scenario, the higher average weight more than offsets the smaller surviving population. The result depends on the assumptions I made about growth and mortality. I used illustrative coefficients, so I wouldn’t use either run to forecast production on a farm.',
    credit:'A deterministic teaching model. Both runs use the same defaults apart from the temperature offset.'
  },
  naermad:{
    intro:'The supermarket has discounted pizza dough, cheese and beef. If I make the suggested pizza, how much will I pay for those items at the checkout?',
    steps:[
      ['Nearby stores','Photon finds a place. Salling supplies the stores, products and prices.'],
      ['Browser','Choose discounted items or ask for ideas from the available offers'],
      ['Cloudflare Worker','Validate the request and call Gemma 4 through Workers AI'],
      ['Recipe','Check the structured response and match the items to store offers'],
      ['Checkout','Calculate the discounted packs in the browser and list extras separately']
    ],
    heading:'Half a packet still costs a whole packet',
    start:'The recipe can call for half a pack of cheese. The supermarket sells it by the pack. I calculate how many whole packs the recipe needs and multiply by the store’s discounted price.',
    end:'If the model suggests tomatoes and the store has none on offer, they go on a separate list. Only discounted items I can match to the selected store’s inventory count toward the total.',
    credit:'Prices and offers are from the recorded demo. The store’s inventory changes throughout the day.'
  },
  findsong:{
    intro:'How close can I get to the sound of a favorite song using eight audio features and no listening history?',
    steps:[
      ['Song search','Find a title through Spotify or search the app’s catalog'],
      ['Local lookup','Match the track and artist to eight stored audio features'],
      ['Standardize','Scale each feature by its standard deviation across 10,675 tracks'],
      ['Nearest neighbors','Rank by Euclidean distance and remove duplicate releases'],
      ['Streamlit','Compare the feature profiles and follow a link to the song']
    ],
    heading:'The problem with 101 beats per minute',
    start:'“Somebody Else” by The 1975 has a tempo of about 101 BPM. Danceability, energy and acousticness each range from zero to one. In a Euclidean distance calculation, a difference of two beats per minute can outweigh the full range of all three features combined.',
    end:'“Electric Touch” stays first in both lists. The next three recommendations all change. Standardizing the features stops tempo from dominating simply because of its units. I still have to decide what “similar” means. Were you listening for the drums or the singer?',
    credit:'Both rankings use the same 10,675 tracks.'
  },
  storycut:{
    intro:'A 30-second film with 22 seconds of narration leaves eight seconds to fill. I wanted to catch that mismatch before generating any video.',
    steps:[
      ['Qwen3 4B','Turn the topic into a storyboard the user can edit'],
      ['Kokoro on CPU','Synthesize each scene, measure the audio and check the pacing'],
      ['Images','Use uploaded images or search Wikimedia Commons'],
      ['Motion','Pan and zoom, or request LTX-Video motion for each scene on ZeroGPU'],
      ['FFmpeg','Fit the audio, captions and frames together at 24 fps and export MP4']
    ],
    heading:'Measure the voice before spending GPU time',
    start:'A year, an abbreviation and a Danish street name can each count as one word yet take very different amounts of time to say. Across the four scenes in “Morning in Copenhagen” I measured 28.5 seconds of narration from Kokoro. The target was 30 seconds.',
    end:'I allow a 10% change in narration speed and up to 0.35 seconds of extra silence per scene. If the narration still runs long or short, the app asks for a script revision. I round each scene up to the nearest video frame to preserve the last syllable. For this film, the estimated export length was 30.1 seconds.',
    credit:'Four scenes at 24 fps. This example checks the pacing budget before frame rounding. No speech or video is generated here.'
  },
  haikool:{
    intro:'I asked for a haiku. The model gave me three lines, but the syllable counts were wrong. I needed a way to check the meter as the model wrote each line.',
    steps:[
      ['Scene','Choose an English prompt, a visual style and a syllable pattern'],
      ['Qwen3 1.7B','Generate candidate lines on CPU with INT4 weights in OpenVINO'],
      ['CMUdict','Limit word choices by pronunciation and recount each finished line'],
      ['Illustration','Request SDXL or run the smaller Hyper-SD fallback locally'],
      ['Gradio','Pair the checked poem with its illustration']
    ],
    heading:'How many syllables are left?',
    start:'After four syllables of a five-syllable line, I have room for one more. The model proposes tokens, which can be fragments of words. I need to know whether a fragment can still become a word that fits.',
    end:'I exclude words the dictionary doesn’t recognize and words whose pronunciations differ in syllable count. That rules out some names and even a familiar word like “fire,” which the dictionary lists with both one and two syllables. The app can verify the count only for the pronunciations it accepts.',
    credit:'A saved 5–7–5 result from the live demo. The app also supports 7–13–7. The lake illustration in this demo used Hyper-SD.'
  }
};
