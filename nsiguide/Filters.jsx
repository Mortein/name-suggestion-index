import { useContext, useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFilter } from '@fortawesome/free-solid-svg-icons';

import { AppContext, getFilterParams } from './AppContext';


export function Filters() {
  const context = useContext(AppContext);
  const params = context.params;
  const setParams = context.setParams;
  const filters = getFilterParams(params);
  const klass = 'filters' + (Object.keys(filters).length ? ' active' : '');

  return (
    <div className={klass}>
      <span className='filterhead'>
        <span className='icon'><FontAwesomeIcon icon={faFilter} /></span>
        <span className='filterby'>Filter by</span>
      </span>

      <span className='field'>
        <label htmlFor='tt'>Text:</label>
        <DebouncedTextInput id='tt' name='tt' autoCorrect='off' size='15' value={params.tt || ''} onChange={val => setFilter('tt', val)} />
      </span>

      <span className='field'>
        <label htmlFor='cc'>Country Code:</label>
        <DebouncedTextInput id='cc' name='cc' autoCorrect='off' maxLength='6' size='3' value={params.cc || ''} onChange={val => setFilter('cc', val)} />
      </span>

      <span className='field'>
        <label htmlFor='inc'>Incomplete:</label>
        <input type='checkbox' id='inc' name='inc' checked={filters.inc === 'true'} onChange={e => setFilter('inc', e.target.checked ? 'true' : '')} />
      </span>

      <span className='field'>
        <label htmlFor='dis'>Dissolved:</label>
        <input type='checkbox' id='dis' name='dis' checked={filters.dis === 'true'} onChange={e => setFilter('dis', e.target.checked ? 'true' : '')} />
      </span>

      <span className='field'>
        <button className='clearFilters' name='clearFilters' onClick={clearFilters}>Clear</button>
      </span>
    </div>
  );




  function setFilter(name, val) {
    setParams(prevParams => {
      const newParams = Object.assign({}, prevParams); // copy
      if (val) {
        newParams[name] = val;
      } else {
        delete newParams[name];
      }
      return newParams;
    });
  }


  function clearFilters(event) {
    event.preventDefault();
    event.target.blur();

    const newParams = Object.assign({}, params);  // copy
    for (const k of ['tt', 'cc', 'inc', 'dis']) {
      delete newParams[k];
    }

    setParams(newParams);
  }

};


// A text input that shows each keystroke right away, but only calls `onChange`
// once typing pauses, so the (slow) table filtering doesn't run on every key.
const FILTER_DELAY_MS = 250;

function DebouncedTextInput({ value, onChange, ...props }) {
  const [text, setText] = useState(value);
  const timer = useRef(null);
  const lastSent = useRef(value);
  const latestOnChange = useRef(onChange);
  latestOnChange.current = onChange;

  // Follow changes made elsewhere, like the Clear button or browser navigation,
  // but not the echo of our own update, which would drop any newer keystrokes.
  useEffect(() => {
    if (value === lastSent.current) return;
    window.clearTimeout(timer.current);
    lastSent.current = value;
    setText(value);
  }, [value]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function changed(event) {
    const val = event.target.value || '';
    setText(val);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      lastSent.current = val;
      latestOnChange.current(val);
    }, FILTER_DELAY_MS);
  }

  return <input type='text' {...props} value={text} onChange={changed} />;
}
