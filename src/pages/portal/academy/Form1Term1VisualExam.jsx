import React, { useState } from 'react';
import {
  CheckCircle2, RotateCcw, Maximize2,
  X, ArrowUp, ArrowDown, GripVertical
} from 'lucide-react';

import monitor from './hardware-assets/item-01.webp';
import tower from './hardware-assets/item-02.webp';
import keyboard from './hardware-assets/item-03.webp';
import mouse from './hardware-assets/item-04.webp';
import cpu from './hardware-assets/item-06.webp';
import ssd from './hardware-assets/item-08.webp';

import './Form1Term1VisualExam.css';

const photos = {
  display: monitor,
  tower,
  keys: keyboard,
  pointer: mouse,
  keyboard,
  monitor,
  mouse,
  cpu,
  ssd,
  tower_pc: '/images/academy/computers/desktop.webp',
  notebook: '/images/academy/computers/laptop.webp',
  touch_slate: '/images/academy/computers/tablet.webp',
  pocket_phone: '/images/academy/computers/smartphone.webp',
  input: keyboard,
  process: cpu,
  output: monitor,
  store: ssd,
  os: '/images/academy/exam/software-01.webp',
  word: '/images/academy/exam/software-02.webp',
  driver: '/images/academy/exam/software-03.webp',
  browser: '/images/academy/exam/software-04.webp',
  spreadsheet: '/images/academy/exam/software-05.webp'
};

function Photo({ id, onInspect }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="fta-v-photo">
      {!failed && photos[id] ? (
        <>
          <img
            src={photos[id]}
            alt="Examination specimen"
            draggable={false}
            onError={() => setFailed(true)}
          />
          <button
            type="button"
            className="fta-v-inspect"
            aria-label="Enlarge specimen"
            onClick={() => onInspect(photos[id])}
          >
            <Maximize2 size={17}/>
          </button>
        </>
      ) : (
        <span className="fta-v-missing">
          Specimen image unavailable
        </span>
      )}
    </div>
  );
}

export default function Form1Term1VisualExam({
  task,
  configuration,
  value = {},
  onChange,
  readOnly = false
}) {
  const config = configuration.student || configuration;
  const [focused, setFocused] = useState(null);
  const [inspection, setInspection] = useState(null);
  const [dragged, setDragged] = useState(null);

  const answers = value.answers || {};
  const identifications = value.identifications || {};
  const sequence = Array.isArray(value.sequence)
    ? value.sequence : [];

  const items = config.items || [];
  const parts = config.parts || [];

  const commit = next => {
    if (!readOnly) onChange?.(next);
  };

  const assign = (id, category) => {
    commit({
      ...value,
      answers: { ...answers, [id]: category }
    });
  };

  const identify = (id, name) => {
    commit({
      ...value,
      identifications: {
        ...identifications,
        [id]: name
      }
    });
  };

  const append = id => {
    if (!sequence.includes(id) &&
        items.some(item => item.id === id)) {
      commit({
        ...value,
        sequence: [...sequence, id]
      });
    }
  };

  const move = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= sequence.length) return;
    const next = [...sequence];
    [next[index], next[target]] =
      [next[target], next[index]];
    commit({ ...value, sequence: next });
  };

  const total = config.activity === 'hardware'
    ? parts.length : items.length;

  const completed = config.activity === 'hardware'
    ? parts.filter(p => identifications[p.id]).length
    : config.activity === 'sequence'
      ? sequence.length
      : items.filter(i => answers[i.id]).length;

  return (
    <section className="fta-v-exam">

      <header className="fta-v-header">
        <div className="fta-v-brand">
          <img src="/branding/logofirst.JPG"
               alt="First Tech Academy"/>
          <div>
            <small>FIRST TECH ACADEMY</small>
            <strong>Digital Examination Laboratory</strong>
            <span>Form 1 · Term 1 · Computer Fundamentals</span>
          </div>
        </div>

        <div className="fta-v-counter">
          <strong>{completed} / {total}</strong>
          <span>Responses recorded</span>
        </div>
      </header>

      <div className="fta-v-progress">
        <div style={{
          width: `${total ? completed / total * 100 : 0}%`
        }}/>
      </div>

      <div className="fta-v-body">

        {config.activity === 'hardware' && (
          <div className="fta-v-workstation">

            <div className="fta-v-bench">
              <div className="fta-v-eyebrow">
                WORKSTATION INSPECTION
              </div>
              <p>Select a numbered specimen to identify it.</p>

              <div className="fta-v-equipment">
                {parts.map(part => (
                  <article
                    key={part.id}
                    className={`fta-v-equipment-item
                      ${focused === part.id ? 'selected' : ''}`}
                  >
                    <button
                      type="button"
                      className="fta-v-number"
                      aria-label={`Select component ${part.number}`}
                      aria-pressed={focused === part.id}
                      onClick={() => setFocused(part.id)}
                    >
                      {part.number}
                    </button>

                    <Photo id={part.id}
                           onInspect={setInspection}/>

                    <button
                      type="button"
                      className="fta-v-select-specimen"
                      onClick={() => setFocused(part.id)}
                    >
                      {identifications[part.id]
                        ? 'Response recorded'
                        : 'Identify specimen'}
                    </button>
                  </article>
                ))}
              </div>
            </div>

            <aside className="fta-v-answer-panel">
              <div className="fta-v-eyebrow">
                IDENTIFICATION RECORD
              </div>

              {parts.map(part => (
                <div
                  key={part.id}
                  className={`fta-v-field
                    ${focused === part.id ? 'selected' : ''}`}
                >
                  <label htmlFor={`specimen-${part.id}`}>
                    Component {part.number}
                    {identifications[part.id] &&
                      <CheckCircle2 size={16}/>}
                  </label>
                  <select
                    id={`specimen-${part.id}`}
                    disabled={readOnly}
                    value={identifications[part.id] || ''}
                    onFocus={() => setFocused(part.id)}
                    onChange={e =>
                      identify(part.id, e.target.value)}
                  >
                    <option value="">Select component</option>
                    {config.options.map(option => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </div>
              ))}
            </aside>
          </div>
        )}

        {config.activity === 'classify' && (
          <>
            <div className="fta-v-section-heading">
              <div className="fta-v-eyebrow">
                VISUAL CLASSIFICATION
              </div>
              <h3>Inspect and classify each specimen</h3>
              <p>
                Select a category beneath each specimen,
                or drag the specimen into a category.
              </p>
            </div>

            <div className="fta-v-zones">
              {config.categories.map(category => (
                <div
                  key={category}
                  className="fta-v-zone"
                  onDragOver={e => {
                    if (!readOnly) e.preventDefault();
                  }}
                  onDrop={e => {
                    e.preventDefault();
                    if (!readOnly &&
                        items.some(i => i.id === dragged)) {
                      assign(dragged, category);
                    }
                    setDragged(null);
                  }}
                >
                  <strong>{category}</strong>
                  <span>
                    {items.filter(i =>
                      answers[i.id] === category).length}
                    {' assigned'}
                  </span>
                </div>
              ))}
            </div>

            <div className="fta-v-cards">
              {items.map((item, index) => (
                <article
                  key={item.id}
                  className="fta-v-card"
                  draggable={!readOnly}
                  onDragStart={e => {
                    setDragged(item.id);
                    e.dataTransfer.setData('text/plain', item.id);
                  }}
                  onDragEnd={() => setDragged(null)}
                >
                  <div className="fta-v-card-top">
                    <span>SPECIMEN {String(index + 1)
                      .padStart(2, '0')}</span>
                    <GripVertical size={17}/>
                  </div>

                  <Photo id={item.id}
                         onInspect={setInspection}/>

                  <h4>{item.label}</h4>

                  <div className="fta-v-options">
                    {config.categories.map(category => (
                      <button
                        key={category}
                        type="button"
                        disabled={readOnly}
                        aria-pressed={
                          answers[item.id] === category
                        }
                        className={
                          answers[item.id] === category
                            ? 'selected' : ''
                        }
                        onClick={() => assign(item.id, category)}
                      >
                        {category}
                      </button>
                    ))}
                  </div>

                  <div className="fta-v-status">
                    {answers[item.id]
                      ? <><CheckCircle2 size={15}/>
                          Response recorded</>
                      : 'Awaiting response'}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {config.activity === 'sequence' && (
          <>
            <div className="fta-v-section-heading">
              <div className="fta-v-eyebrow">
                PROCESS SIMULATION
              </div>
              <h3>Build your computer processing sequence</h3>
              <p>Select the steps and arrange them in order.</p>
            </div>

            <div className="fta-v-sequence">
              {sequence.map((id, index) => (
                <article key={id} className="fta-v-step">
                  <span className="fta-v-step-number">
                    {index + 1}
                  </span>
                  <Photo id={id} onInspect={setInspection}/>
                  <strong>
                    {items.find(i => i.id === id)?.label}
                  </strong>
                  <div className="fta-v-step-controls">
                    <button type="button"
                      aria-label="Move earlier"
                      disabled={readOnly || index === 0}
                      onClick={() => move(index, -1)}>
                      <ArrowUp size={17}/>
                    </button>
                    <button type="button"
                      aria-label="Move later"
                      disabled={readOnly ||
                        index === sequence.length - 1}
                      onClick={() => move(index, 1)}>
                      <ArrowDown size={17}/>
                    </button>
                    <button type="button"
                      aria-label="Remove step"
                      disabled={readOnly}
                      onClick={() => commit({
                        ...value,
                        sequence: sequence.filter(x => x !== id)
                      })}>
                      <X size={17}/>
                    </button>
                  </div>
                </article>
              ))}

              {!sequence.length && (
                <div className="fta-v-empty">
                  Your procedure will appear here.
                </div>
              )}
            </div>

            <div className="fta-v-cards">
              {items.filter(i => !sequence.includes(i.id))
                .map(item => (
                  <article key={item.id} className="fta-v-card">
                    <Photo id={item.id}
                           onInspect={setInspection}/>
                    <h4>{item.label}</h4>
                    <button
                      type="button"
                      className="fta-v-primary"
                      disabled={readOnly}
                      onClick={() => append(item.id)}
                    >
                      Add to sequence
                    </button>
                  </article>
                ))}
            </div>

            <button
              type="button"
              className="fta-v-reset"
              disabled={readOnly || !sequence.length}
              onClick={() => commit({
                ...value, sequence: []
              })}
            >
              <RotateCcw size={16}/> Reset sequence
            </button>
          </>
        )}
      </div>

      <footer className="fta-v-footer">
        <span>First Tech Academy · Official Practical Examination</span>
        <span>{readOnly ? 'Workspace locked' : 'Workspace active'}</span>
      </footer>

      {inspection && (
        <div
          className="fta-v-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Specimen inspection"
          onClick={() => setInspection(null)}
          onKeyDown={e => {
            if (e.key === 'Escape') setInspection(null);
          }}
        >
          <button
            autoFocus
            type="button"
            aria-label="Close inspection"
            onClick={() => setInspection(null)}
          >
            <X size={24}/>
          </button>
          <img
            src={inspection}
            alt="Enlarged examination specimen"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
}
