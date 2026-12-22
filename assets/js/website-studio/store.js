import { example, steps } from './registry.js';

// Only Business and UI have editable values in the foundation.
// Future slices reserve ownership, not default selections.
function initial(locale) {
  return {
    business: { industry: example.id, name: '' },
    structure: {}, // Site type, navigation, pages and sections
    features: {},  // Requested capabilities
    design: {},    // Visual preferences
    brief: {},     // Consultation fields
    ui: { locale, step: steps[0], mode: 'configure' },
    provenance: { industry: 'example', dirty: false }
  };
}

export function createStore(locale) {
  let state = initial(locale);
  return {
    get current() { return state; },
    update(action, value) {
      const { ui, business } = state;
      switch (action) {
        case 'reset':
          state = initial(ui.locale);
          return;
        case 'name':
          business.name = value.slice(0, 80);
          break;
        case 'step':
          if (!steps.includes(value)) return;
          ui.step = value;
          ui.mode = 'configure';
          break;
        case 'mode':
          if (['configure', 'preview'].includes(value)) ui.mode = value;
          return;
        case 'locale':
          if (['id', 'en'].includes(value)) ui.locale = value;
          return;
        default: return;
      }
      state.provenance.dirty = Boolean(business.name || ui.step !== steps[0]);
    }
  };
}
