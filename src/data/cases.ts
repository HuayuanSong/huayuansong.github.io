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
    intro:'How much better could I make a two-day power forecast if the job had to run on a CPU, on a schedule, while my laptop was closed?',
    steps:[
      ['Inputs','Energinet power readings and weather runs from Open-Meteo'],
      ['GitHub Actions','Align the hours, reject incomplete inputs and build six series'],
      ['CPU workers','Trees, Chronos-2 and TinyTimeMixer in separate processes'],
      ['Ensemble','Weight by region, target and horizon. Check ranges separately.'],
      ['GitHub Pages','Publish the JSON snapshot for the map and forecast charts']
    ],
    heading:'The first decision was a clock',
    start:'Select solar in the December plot at the top. I can get a lot of those hours right just by checking whether the sun is up. Switch to wind. I can look at last week’s generation all I like and still have no idea whether a storm is coming across the North Sea.',
    end:'',credit:'Danish wind, solar and demand · December 2026'
  },
  migration:{
    intro:'I gave a community detection algorithm the number of people who moved between Danish municipalities. I left out every coordinate and every border.',
    steps:[
      ['Statistics Denmark','FLY66 domestic moves by origin, destination, age and sex'],
      ['Python','Match municipality codes and keep both directions of each route'],
      ['NetworkX','Add the two counts for Louvain community detection'],
      ['GitHub Pages','Join saved results to map boundaries and draw the selected routes']
    ],
    heading:'What does the line between two cities mean?',
    start:'I needed two answers. A council might care whether more people come than go. If I’m trying to draw a map of places that belong together, two towns that swap a thousand residents each year have a very strong connection, even if neither gains a single person.',
    end:'Try the two age groups. The line to Copenhagen carries more moves for ages 25–29 than for 18–24, even though Aarhus has far fewer moves overall in that older group. If I had only plotted the busiest routes across all ages, I’d have missed that.',
    credit:'Arc width scales with the square root of the total moves in both directions.'
  },
  storybell:{
    intro:'I wanted a child to be able to reopen the same book tomorrow. Generating it again from the same prompt would give them a different bedtime story.',
    steps:[
      ['Prompt','Choose a language, a reading age and 4, 6 or 8 pages'],
      ['Qwen3 4B','Draft the English story, character description and scenes'],
      ['Pictures and words','FLUX.2 uses page one as a reference. OPUS-MT translates the text when needed.'],
      ['OmniVoice','Record the translated pages in a consistent voice'],
      ['One HTML file','Bundle the text, pictures, audio and page controls for offline reading']
    ],
    heading:'When should the page turn?',
    start:'The first page of the fox story takes just over eleven seconds to read. The last takes about nine and a half. Those numbers belong to one voice reading one English edition. If I change the language, the picture can stay on the page but I need a new clock.',
    end:'I save each page as its own recording. When the browser tells me the clip has finished, I turn the page. That little decision also lets a child linger on a picture, jump back to the brook or replay the ending. If narration fails, the story is still there to read.',
    credit:'The four pages and narration from The Little Red Fox and the Snowy Lullaby.'
  },
  teeth:{
    intro:'A scanner gives you one continuous surface. For a project at DTU, I wanted to give each tooth its own color and leave the gum as a separate class.',
    steps:[
      ['Intraoral scan','Load an upper or lower jaw as a triangular surface'],
      ['Geometry','Describe surface patches and their local neighborhoods'],
      ['MeshSegNet','Use geometric features and neighboring patches to predict class labels'],
      ['Streamlit','Color the surface so the predicted boundaries can be inspected']
    ],
    heading:'Start with the uncolored scan',
    start:'Turn off the labels and rotate the jaw. Near the front, the gaps are a useful clue. Further back, the surfaces touch and a perfectly plausible boundary disappears when you turn the jaw a few degrees.',
    end:'That’s why I liked this as a geometric deep learning problem. A tiny patch of enamel tells you very little about which tooth it belongs to. The shape of its neighbors and its position along the arch give the patch context. I’d inspect the contact points before trusting a single score averaged over the whole surface.',
    credit:'Reference annotations from 3DTeethSeg’22. The viewer shows 41 rendered angles of one scan. This is a teaching example, separate from the model’s predictions.'
  },
  fjord:{
    intro:'The number I kept coming back to was the total weight of the fish. It can go up for months while the number of fish is falling.',
    steps:[
      ['Browser controls','Set starting conditions and choose a temperature scenario'],
      ['Web Worker','Run one simulated year in daily steps off the main thread'],
      ['Daily records','Track the number of fish and average weight separately'],
      ['Browser plots','Compare scenarios on the same timeline or download the table']
    ],
    heading:'Two ways to get the same tonnage',
    start:'One hundred thousand fish at two kilos each weigh as much as eighty thousand at two and a half kilos. On a chart of total biomass, those two situations land on the same pixel.',
    end:'Move the slider to day 365. In the warmer example, the heavier fish more than offset the smaller surviving population. That’s a consequence of the assumptions I put in the simulator. The coefficients are illustrative. I wouldn’t use this to forecast a real farm.',
    credit:'A deterministic teaching model. Both runs use the same defaults apart from the temperature offset.'
  },
  naermad:{
    intro:'The supermarket has discounted pizza dough, cheese and beef. A recipe sounds useful, but I also want to know what I’ll pay when I get to the till.',
    steps:[
      ['Nearby stores','Photon finds a place. Salling supplies the stores, products and prices.'],
      ['Browser','Choose discounted items or ask for ideas from the available offers'],
      ['Cloudflare Worker','Validate the request and call Gemma 4 through Workers AI'],
      ['Recipe','Check the structured response and match the items to store offers'],
      ['Checkout','Calculate the discounted packs in the browser and list extras separately']
    ],
    heading:'Half a packet still costs a whole packet',
    start:'A price per serving would look tidy. It would also tell me I could buy a fraction of a packet of cheese. I settled on the question I’d actually ask in the shop. How much will I spend on the discounted items I need to pick up?',
    end:'The model can suggest tomatoes. It can’t turn them into a local offer. Missing ingredients stay separate, and the total only covers the discounted packs from the selected store. The example uses the prices captured for the demo. Availability changes throughout the day.',
    credit:'The pizza example from the demo. This is a saved basket, with no live store lookup.'
  },
  findsong:{
    intro:'Can I find a song that sounds like a track I already love, with no listening history and a catalogue small enough to ship with the app?',
    steps:[
      ['Song search','Find a title through Spotify or search the bundled catalogue'],
      ['Local lookup','Resolve the track and artist to eight stored audio features'],
      ['Standardize','Express each feature relative to its spread across 10,675 tracks'],
      ['Nearest neighbors','Rank by Euclidean distance and remove duplicate releases'],
      ['Streamlit','Compare the feature profiles and follow a link to the song']
    ],
    heading:'The problem with 101 beats per minute',
    start:'Take Somebody Else by The 1975. Its tempo is about 101 BPM. Most of the other numbers in its feature vector sit between zero and one. A change of just two beats per minute can outweigh a big difference in danceability, energy and acousticness combined.',
    end:'Electric Touch stays first in both lists. The other three slots all change. That’s a nice reminder of how much judgment goes into the word “similar”. Standardizing the columns fixes the units problem. It still can’t tell me whether you were listening for the drum sound or the singer.',
    credit:'Recomputed from the historical catalogue for the song lookup path. Tracks outside that snapshot may be searchable on Spotify but have no local feature vector.'
  },
  storycut:{
    intro:'If I ask for a 30-second film and get 22 seconds of narration, I don’t want to watch the last photograph sit there for eight seconds.',
    steps:[
      ['Qwen3 4B','Turn the topic into a storyboard the user can edit'],
      ['Kokoro on CPU','Synthesize each scene, measure the audio and check the pacing'],
      ['Images','Use uploaded images or search Wikimedia Commons'],
      ['Motion','Pan and zoom, or request LTX-Video motion for each scene on ZeroGPU'],
      ['FFmpeg','Fit the audio, captions and frames together at 24 fps and export MP4']
    ],
    heading:'Measure the voice before spending GPU time',
    start:'A word count is a decent first guess until the narrator meets a year, an abbreviation or a long Danish street name. For Morning in Copenhagen, Kokoro gave me 28.5 seconds of speech across four scenes. The target was 30.',
    end:'I let the voice change pace by up to 10% and allow at most 0.35 seconds of extra silence per scene. Beyond that I ask for an edit. Each scene rounds up to a whole video frame so the last syllable survives. The timing check for this film estimated a 30.1-second export.',
    credit:'Four scenes at 24 fps. This example checks the pacing budget before frame rounding. No speech or video is generated here.'
  },
  haikool:{
    intro:'I asked for a haiku and got three quite pretty lines with the wrong number of syllables. Making the prompt more emphatic didn’t give me a way to check the result.',
    steps:[
      ['Scene','Choose an English prompt, a visual style and a syllable pattern'],
      ['Qwen3 1.7B','Generate candidate lines on CPU with INT4 weights in OpenVINO'],
      ['CMUdict','Limit word choices by pronunciation and recount each finished line'],
      ['Illustration','Request SDXL or run the smaller Hyper-SD fallback locally'],
      ['Gradio','Pair the checked poem with its illustration']
    ],
    heading:'How many syllables are left?',
    start:'For each candidate line, I keep track of the remaining budget. A word with two syllables can’t go into the last space of a five-syllable line if four are already spoken. It sounds obvious. A language model works in tokens, and a token can be anything from a word fragment to a whole word.',
    end:'I exclude unknown words and entries with conflicting counts. That rules out some perfectly good names. It also gives me a precise promise I can keep. The count matches the pronunciation dictionary, even if someone reading aloud would say a word differently.',
    credit:'A saved 5–7–5 result from the live demo. The app also supports 7–13–7. The lake illustration in this demo used Hyper-SD.'
  }
};
