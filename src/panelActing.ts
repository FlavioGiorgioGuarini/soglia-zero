import type {Emotion} from './acting'

// Each row follows the eight double spreads of one chapter, starting at
// physical page 7. The main panel speaker sets the tone, the partner reacts.
export const panelMood:readonly (readonly Emotion[])[]=[
  ['dread','suspicion','doubt','fatigue','surprise','focus','alarm','shock'],
  ['awe','melancholy','joy','curious','grief','pride','smirk','doubt'],
  ['curious','tender','pride','grief','awe','compassion','fatigue','suspicion'],
  ['smirk','defiant','dread','melancholy','alarm','laughter','fury','resolve'],
  ['dread','smirk','curious','tender','surprise','resolve','doubt','alarm'],
  ['rage','awe','smirk','elation','defiant','suspicion','pride','resolve'],
  ['melancholy','pride','surprise','rage','compassion','grief','smirk','doubt'],
  ['joy','tender','dread','alarm','pride','smirk','suspicion','elation'],
  ['fury','pride','doubt','defiant','melancholy','rage','alarm','dread'],
  ['grief','alarm','shock','dread','doubt','resolve','surprise','compassion'],
  ['curious','surprise','dread','elation','fatigue','defiant','fury','doubt'],
  ['melancholy','alarm','dread','compassion','grief','resolve','shock','rage'],
  ['alarm','tender','suspicion','smirk','surprise','fatigue','dread','resolve'],
  ['awe','surprise','relief','smirk','joy','elation','tender','grief']
]
