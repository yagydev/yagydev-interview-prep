import { useState } from 'react';
import { useHi } from '../labsI18n.jsx';

export function AttentionWalk() {
  const hi = useHi();
  const [match, setMatch] = useState(3);
  // Q = [2,0,0,0], K = [match,0,0,0] or [1,0,0,0]. sqrt(d) = 2.
  const animal = 1 / (1 + Math.exp(1 - match));
  const street = 1 - animal;
  return (
    <div className="il-card" lang={hi ? 'hi-Latn' : 'en'}>
      <h3>
        {hi ? '“It” kiski baat kar raha hai?' : 'What does “it” refer to?'}
      </h3>
      <blockquote lang="en">
        The animal didn’t cross the street because <strong>it</strong> was
        tired.
      </blockquote>
      <p>
        {hi
          ? 'Meera ne “tired” padhte hi animal chuna. Ravi ne aakhri do words dhak diye. “Ab socho agar ending ‘was flooded’ hoti?” Causal decoder jab “it” process karta hai tab dono kahaniyon ka prefix same hai. Us position par woh khud ko aur pehle ke tokens ko dekh sakta hai. “Tired” ka clue baad ki positions par milega.'
          : 'Meera picks the animal as soon as she reads “tired.” Ravi covers the last two words. “What if the ending were ‘was flooded’?” When a causal decoder processes “it,” both stories have the same prefix. That position can attend to itself and earlier tokens. Only later positions have the clue “tired.”'}
      </p>
      <p>
        {hi
          ? 'Har attention head learned projections se token ki current representation ko teen roles deta hai.'
          : 'Each attention head uses learned projections to give a token’s current representation three roles.'}
      </p>
      <dl className="il-dl">
        <dt>Query (Q)</dt>
        <dd>
          {hi
            ? 'Is position ko kaisi information chahiye? “It” ki query pehle aaye nouns se match kar sakti hai.'
            : 'What would help here? The query at “it” might match earlier nouns.'}
        </dd>
        <dt>Key (K)</dt>
        <dd>
          {hi
            ? 'Har position ka matching signal. Query aur key ka dot product jitna bada, us position ka score utna zyada.'
            : 'A signal for matching. A larger dot product between the query and a position’s key gives that position a higher score.'}
        </dd>
        <dt>Value (V)</dt>
        <dd>
          {hi
            ? 'Us position se milne wali information. Weight tay karta hai ki iska kitna hissa output mein judega.'
            : 'The information that position contributes. Its weight controls how much enters the output.'}
        </dd>
      </dl>
      <h3>
        {hi ? 'Ek head ka hisaab khud badlo' : 'Change the numbers in one head'}
      </h3>
      <p>
        {hi
          ? 'Demo mein sirf do keys rakhi hain. Ye numbers samjhaane ke liye hain. Query [2, 0, 0, 0] hai. Key dimension 4 hai, isliye dot products ko √4 = 2 se divide karte hain. Isse bade scores softmax ko bahut jaldi ek taraf jhukne se bachaate hain.'
          : 'We keep just two keys and use invented numbers. The query is [2, 0, 0, 0]. The key dimension is 4, so we divide the dot products by √4 = 2. Scaling helps keep large scores from making softmax concentrate almost all the weight on one position too early.'}
      </p>
      <label className="il-sl">
        <span>Animal K = [{match}, 0, 0, 0] · Street K = [1, 0, 0, 0]</span>
        <input
          type="range"
          min="-2"
          max="4"
          value={match}
          onChange={(e) => setMatch(Number(e.target.value))}
        />
      </label>
      <p>
        <code>
          softmax([{2 * match}, 2] / 2) = softmax([{match}, 1])
        </code>
      </p>
      <div className="il-kpis" aria-live="polite">
        <div>
          <b>{(animal * 100).toFixed(1)}%</b>
          <small>Animal · V₁</small>
        </div>
        <div>
          <b>{(street * 100).toFixed(1)}%</b>
          <small>Street · V₂</small>
        </div>
        <div>
          <b>{(animal * 8 + street * 2).toFixed(2)}</b>
          <small>
            {hi ? 'Output ka pehla number' : 'First output coordinate'}
          </small>
        </div>
      </div>
      <p>
        {hi
          ? 'Softmax dono weights ka sum 1 rakhta hai. Maan lo value vectors ka pehla number 8 aur 2 hai. Pehle output number ka hisaab dekho.'
          : 'Softmax makes the weights sum to 1. Suppose the first coordinates of the two value vectors are 8 and 2. Here is the first coordinate of their weighted mix.'}
      </p>
      <p>
        <code>
          {animal.toFixed(3)} × 8 + {street.toFixed(3)} × 2 ≈{' '}
          {(animal * 8 + street * 2).toFixed(2)}
        </code>
      </p>
      <p className="il-note">
        {hi
          ? 'Slider ko 1 par lao. Dono scores barabar hain toh output 5 hai. Real model mein kai heads saath kaam karte hain. Koi nearby words par focus kar sakta hai, koi door ke noun par. Layer unke outputs jodti hai. Ek head ka weight dekh kar “it” ka meaning prove nahi hota.'
          : 'Move the slider to 1. Equal scores give an output of 5. In a real model, several heads run in parallel. One may focus on nearby words while another picks up a distant noun. The layer combines their outputs. One head’s weight alone cannot establish what “it” means.'}
      </p>
    </div>
  );
}

export function CacheWalk() {
  const hi = useHi();
  const [steps, setSteps] = useState(1);
  const positions = 500 + steps;
  return (
    <div className="il-card" lang={hi ? 'hi-Latn' : 'en'}>
      <h3>
        {hi
          ? '500 tokens padh liye. Agle step par kya bachega?'
          : 'After 500 tokens, what work carries over?'}
      </h3>
      <p>
        <strong>1 · Prefill</strong> —{' '}
        {hi
          ? 'Meera ka sawaal aur trade records milkar 500 tokens hain. Model poora prompt process karta hai. Har attention layer apni 500 positions ki K aur V save karti hai. Aakhri prompt position ke logits se pehla naya token, number 501, chuna jaata hai. Isi shuruaati kaam, queue aur retrieval ki wajah se pehla token aane mein der ho sakti hai.'
          : 'Meera’s question and trade records fill 500 tokens. The model processes the prompt, saving keys and values for all 500 positions in each attention layer. The last prompt position produces the logits used to select token 501. This initial work, along with queueing and retrieval, can delay the first visible token.'}
      </p>
      <p>
        <strong>2 · Decode</strong> —{' '}
        {hi
          ? 'Ab token 501 ko process karke 502 predict karna hai. Har layer 501 ke Q, K aur V banaati hai, K aur V cache mein jodti hai, phir nayi query se 501 positions ko score karke values mix karti hai. Purani queries apna kaam pehle hi kar chuki hain. Nayi query purani keys se match karti hai, isliye purane Q save karne ki zaroorat nahi.'
          : 'Now the model processes token 501 to predict 502. Each layer computes Q, K and V for 501, appends its K and V, then uses its query to score all 501 positions and mix their values. Earlier queries already did their job. The new query matches earlier keys, so ordinary decoding can discard the old queries.'}
      </p>
      <div className="il-tabs">
        <button
          type="button"
          disabled={steps >= 100}
          onClick={() => setSteps((s) => s + 1)}
        >
          {hi ? 'Agla token process karo' : 'Process next token'}
        </button>
        <button type="button" onClick={() => setSteps(100)}>
          {hi ? '100ve step par jao' : 'Jump to step 100'}
        </button>
        <button type="button" onClick={() => setSteps(1)}>
          {hi ? 'Pehle step par lauto' : 'Reset to step 1'}
        </button>
      </div>
      <div aria-live="polite">
        <b>
          {hi ? 'Abhi ka decode step' : 'Current decode step'} {steps} ·{' '}
          {positions} → {positions + 1}
        </b>
        <div className="il-kpis">
          <div>
            <b>{positions}</b>
            <small>
              {hi
                ? 'Cache ke bina K/V banane ki positions'
                : 'Positions projected for K/V without cache'}
            </small>
          </div>
          <div>
            <b>1</b>
            <small>
              {hi
                ? 'Cache ke saath nayi K/V position'
                : 'New K/V position with cache'}
            </small>
          </div>
          <div>
            <b>{positions}</b>
            <small>
              {hi
                ? 'Nayi query jitni positions padhti hai'
                : 'Positions read by the new query'}
            </small>
          </div>
        </div>
      </div>
      <p className="il-note">
        {hi
          ? 'Ye ek layer ke ek step ka full-attention example hai. Cache ke bina poora prefix dobara chala rahe hain. Cache ke saath purane projections bach gaye, phir bhi lambi history padhne mein time lagta hai. Isliye 501 positions ki jagah ek projection karna 501 guna speed ki guarantee nahi deta.'
          : 'This compares one full-attention step in one layer against rerunning the entire prefix. The cache avoids rebuilding old projections, but reading a longer history still costs time. Projecting one new position instead of 501 does not imply a 501× speedup.'}
      </p>
      <p>
        <strong>3 · {hi ? 'Memory ki keemat' : 'Memory trade-off'}</strong> —{' '}
        {hi
          ? 'Neeche calculator ki default settings mein 32 sessions ka KV cache 16 GiB hai, jabki 7B weights do bytes par lagbhag 13 GiB hain. Grouped-query attention mein kai queries ek K/V head share karti hain. KV quantisation har element ke bytes ghataati hai. Paged allocation zaroorat par blocks deti hai jisse khaali reserved space kam hoti hai.'
          : 'With the calculator’s defaults, 32 sessions use 16 GiB of KV cache, exceeding the roughly 13 GiB for 7B weights at two bytes each. Grouped-query attention lets several query heads share a KV head. KV quantisation reduces bytes per element. Paged allocation assigns blocks on demand to reduce wasted reserved space.'}
      </p>
    </div>
  );
}
