import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import Markdown from '../Markdown.jsx';
import { Slider } from './labKit.jsx';
import source from '../data/bedrockMasterclass.md?raw';

const money = v => '$' + v.toLocaleString('en-US', { maximumFractionDigits: v < 1 ? 4 : 0 });
const num = v => v.toLocaleString('en-US', { maximumFractionDigits: 2 });

function parse(md) {
  const chunks = md.split(/^(?=## )/m);
  const intro = chunks[0].replace(/^# .+\n/, '').trim();
  const secs = chunks.filter(c => /^## \d+\./.test(c)).map(c => {
    const m = c.match(/^## (\d+)\. (.+)\n/);
    return { n: +m[1], id: 'bd-' + m[1], title: m[2].trim(), body: c.slice(m[0].length).replace(/\n---\s*$/, '').trim() };
  });
  return { intro, secs };
}

function ContextCalc() {
  const [limit, setLimit] = useState(32000), [input, setInput] = useState(12000), [out, setOut] = useState(2000);
  const remaining = limit - input - out, util = ((input + out) / limit) * 100;
  return (
    <div className="il-card bd-calc"><h3>Try it: context-window budget</h3>
      <Slider label="Context limit" v={limit} set={setLimit} min={8000} max={200000} step={1000} unit=" tokens" />
      <Slider label="Input (system + tools + history + documents)" v={input} set={setInput} min={1000} max={200000} step={500} unit=" tokens" />
      <Slider label="Output reserved" v={out} set={setOut} min={256} max={16000} step={256} unit=" tokens" />
      <p role="status" className={remaining < 0 ? 'bd-bad' : ''}>Remaining: <b>{num(remaining)}</b> tokens · Utilisation: <b>{num(util)}%</b>{remaining < 0 && ' · over budget: summarise history, pick fewer chunks or reduce the output reserve.'}</p>
      <p className="il-mute">Example limits only; real model limits differ.</p>
    </div>
  );
}

function CostCalc() {
  const [users, setUsers] = useState(10000), [rpd, setRpd] = useState(5), [days, setDays] = useState(22);
  const [inTok, setIn] = useState(3000), [outTok, setOut] = useState(500), [inRate, setInRate] = useState(3), [outRate, setOutRate] = useState(15);
  const [cached, setCached] = useState(0);
  const n = users * rpd * days;
  const eff = inTok * (1 - (cached / 100) * 0.9);   // illustrative: cached prefix tokens billed at about a tenth
  const inCost = n * (eff / 1e6) * inRate, outCost = n * (outTok / 1e6) * outRate, total = inCost + outCost;
  return (
    <div className="il-card bd-calc"><h3>Try it: monthly inference cost</h3>
      <Slider label="Active employees" v={users} set={setUsers} min={100} max={50000} step={100} />
      <Slider label="Requests per user per workday" v={rpd} set={setRpd} min={1} max={30} />
      <Slider label="Workdays per month" v={days} set={setDays} min={10} max={30} />
      <Slider label="Average input" v={inTok} set={setIn} min={200} max={20000} step={100} unit=" tokens" />
      <Slider label="Average output" v={outTok} set={setOut} min={50} max={4000} step={50} unit=" tokens" />
      <Slider label="Input rate" v={inRate} set={setInRate} min={0.25} max={15} step={0.25} unit=" $/1M" />
      <Slider label="Output rate" v={outRate} set={setOutRate} min={1} max={75} step={1} unit=" $/1M" />
      <Slider label="Share of input served from a prompt cache (illustrative: cached tokens cost ~10%)" v={cached} set={setCached} min={0} max={90} step={5} unit="%" />
      <p role="status">Requests: <b>{num(n)}</b> · Input <b>{money(inCost)}</b> + Output <b>{money(outCost)}</b> = <b>{money(total)}</b> per month · <b>{money(total / n)}</b> per request</p>
      <p className="il-mute">Hypothetical rates, not current AWS prices. Excludes embeddings, retrieval, reranking, guardrails, agents, logging, network and tax. Cache write/read pricing and TTL differ by model.</p>
    </div>
  );
}

export default function BedrockLab() {
  const { intro, secs } = useMemo(() => parse(source), []);
  return (
    <div className="wrap bd-lab">
      <Breadcrumb><Link to="/">Home</Link> › Amazon Bedrock masterclass</Breadcrumb>
      <header className="il-hero">
        <small>AB01–AB30 · AI System Design Masterclass · Principal Architect</small>
        <h1 className="page">Amazon Bedrock Masterclass</h1>
        <div className="bd-intro"><Markdown md={intro} mermaid /></div>
        <p className="il-mute">Prices, quotas and model names change often: confirm against the official AWS documentation linked in section 38 before you rely on a number.</p>
      </header>
      {secs.map(s => (
        <section key={s.id} id={s.id} className="il-sec bd-sec">
          <h2 className="sec">{s.n}. {s.title}</h2>
          <Markdown md={s.body} idPrefix={s.id + '-'} mermaid />
          {s.n === 9 && <ContextCalc />}
          {s.n === 27 && <CostCalc />}
        </section>
      ))}
    </div>
  );
}
