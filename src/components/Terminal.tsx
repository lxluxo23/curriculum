import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useLang } from '../i18n/useLang';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ErrorBoundary } from './ErrorBoundary';
import { BOOT, CHIPS, COMPLETIONS, SUGGEST, isLang, openSecret, parse, run, secretKind } from '../terminal/commands';

interface Entry {
  id: number;
  raw: string;
}

// three.js loads in its own chunk, after the page has rendered.
const Donut = lazy(() => import('./secret/Donut'));

const AUTO_CMD = 'neofetch';
const donutSize = () => (window.matchMedia('(max-width: 640px)').matches ? 96 : 220);
const PROMPT = '~ $';
/** Shown in place of the 3D donut when the browser has no WebGL. */
const STILL_DONUT = ['   .:-==-:.', ' .-+*%%*+-.', ':=*%#  #%*=:', ':=*%#  #%*=:', ' .-+*%%*+-.', '   .:-==-:.'].join('\n');

/** The site's single terminal: a warm app window that types its own first command. */
export function Terminal() {
  const { t, lang, setLang } = useLang();
  const reduced = useReducedMotion();
  const [entries, setEntries] = useState<Entry[]>([{ id: 0, raw: BOOT }]);
  const [value, setValue] = useState('');
  const nextId = useRef(1);
  const history = useRef<string[]>([]);
  const histIdx = useRef(0);
  const screenRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const autoDone = useRef(false);
  const userTookOver = useRef(false);

  const push = useCallback((raw: string) => {
    setEntries((e) => [...e, { id: nextId.current++, raw }]);
  }, []);

  const submit = useCallback(
    (input: string) => {
      const raw = input.trim();
      if (!raw) return;
      history.current.push(raw);
      histIdx.current = history.current.length;
      const { cmd, args } = parse(raw);
      if (cmd === 'clear' || cmd === 'cls') {
        setEntries([]);
        return;
      }
      push(raw);
      const secret = secretKind(cmd);
      if (secret) openSecret(secret);
      if (cmd === 'lang') {
        const l = (args[0] || '').toLowerCase();
        if (isLang(l)) setLang(l);
      }
    },
    [push, setLang],
  );

  // Auto-type "neofetch" once on load (instant under reduced motion).
  useEffect(() => {
    if (autoDone.current) return;
    if (reduced) {
      const id = window.setTimeout(() => {
        if (autoDone.current) return;
        autoDone.current = true;
        submit(AUTO_CMD);
      }, 0);
      return () => window.clearTimeout(id);
    }
    const timers: number[] = [];
    const start = 700;
    const step = 110;
    for (let i = 1; i <= AUTO_CMD.length; i++) {
      timers.push(
        window.setTimeout(() => {
          if (!userTookOver.current) setValue(AUTO_CMD.slice(0, i));
        }, start + i * step),
      );
    }
    timers.push(
      window.setTimeout(() => {
        if (userTookOver.current || autoDone.current) return;
        autoDone.current = true;
        setValue('');
        submit(AUTO_CMD);
      }, start + AUTO_CMD.length * step + 350),
    );
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [reduced, submit]);

  // Keep the newest output in view (scrolls the screen only, never the page).
  useLayoutEffect(() => {
    const el = screenRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries, lang]);

  const takeOver = () => {
    if (!autoDone.current && !userTookOver.current) {
      userTookOver.current = true;
      autoDone.current = true;
      setValue('');
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submit(value);
      setValue('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (histIdx.current > 0) {
        histIdx.current--;
        setValue(history.current[histIdx.current]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx.current < history.current.length - 1) {
        histIdx.current++;
        setValue(history.current[histIdx.current]);
      } else {
        histIdx.current = history.current.length;
        setValue('');
      }
    } else if (e.key === 'Tab') {
      const v = value.trim().toLowerCase();
      // Never hold the focus: a finished command or Shift+Tab moves on as usual.
      if (e.shiftKey || !v || v.includes(' ') || COMPLETIONS.includes(v)) return;
      const matches = COMPLETIONS.filter((c) => c.startsWith(v));
      if (matches.length === 1) {
        e.preventDefault();
        setValue(matches[0] + (matches[0] === 'lang' ? ' ' : ''));
      } else if (matches.length > 1) {
        const suggestion = SUGGEST + matches.join('   ');
        if (entries[entries.length - 1]?.raw === suggestion) return;
        e.preventDefault();
        push(suggestion);
      }
    } else if (e.key.toLowerCase() === 'l' && e.ctrlKey) {
      e.preventDefault();
      setEntries([]);
    }
  };

  const renderLines = (raw: string) =>
    run(raw, t).map((line, i) => (
      <div key={i} className={line.cls ? `ln ${line.cls}` : 'ln'}>
        {line.pre && <span className="hl">{line.pre}</span>}
        {line.href ? (
          <a href={line.href} target="_blank" rel="noopener">
            {line.text}
          </a>
        ) : (
          line.text
        )}
      </div>
    ));

  const tm = t.term;
  // Only the newest neofetch keeps a live donut (one WebGL context at a time).
  const liveNeo = [...entries].reverse().find((e) => parse(e.raw).cmd === 'neofetch')?.id;

  return (
    <div className="term-wrap" id="terminal">
      <div className="term" role="region" aria-label={tm.label}>
        <div className="term-bar">
          <div className="knobs" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className="term-title">luis@escritorio: ~</div>
        </div>
        <div
          className="term-screen"
          ref={screenRef}
          onClick={() => {
            if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true });
          }}
        >
          <div role="log" aria-label={tm.screenLabel} aria-live="polite">
            {entries.map((entry) => (
              <div key={entry.id} className="entry">
                {entry.raw !== BOOT && !entry.raw.startsWith(SUGGEST) && (
                  <div className="ln">
                    <span className="p">{PROMPT}</span> {entry.raw}
                  </div>
                )}
                {entry.id === liveNeo ? (
                  <div className="neo">
                    <div className="neo-art" aria-hidden="true">
                      <ErrorBoundary fallback={<pre className="neo-still">{STILL_DONUT}</pre>}>
                        <Suspense fallback={null}>
                          <Donut size={donutSize()} className="neo-donut" inline />
                        </Suspense>
                      </ErrorBoundary>
                    </div>
                    <div className="neo-info">{renderLines(entry.raw)}</div>
                  </div>
                ) : (
                  renderLines(entry.raw)
                )}
              </div>
            ))}
          </div>
          <div className="term-input">
            <label htmlFor="term-in">
              <span aria-hidden="true">{PROMPT}</span>
              <span className="sr-only">{tm.inputLabel}</span>
            </label>
            <input
              id="term-in"
              ref={inputRef}
              type="text"
              value={value}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="send"
              aria-describedby="term-hint"
              onChange={(e) => {
                takeOver();
                setValue(e.target.value);
              }}
              onKeyDown={(e) => {
                takeOver();
                onKeyDown(e);
              }}
            />
          </div>
        </div>
      </div>
      <div className="chips" role="group" aria-label={tm.chipsLabel}>
        <span aria-hidden="true">{tm.chipsLabel}</span>
        {CHIPS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => {
              takeOver();
              submit(c);
              // Avoid popping the on-screen keyboard on touch devices.
              if (window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus({ preventScroll: true });
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <p id="term-hint" className="sr-only">
        {tm.hint}
      </p>
    </div>
  );
}
