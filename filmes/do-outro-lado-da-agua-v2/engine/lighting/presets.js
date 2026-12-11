// Lighting presets per sky: stage light (top LED key, ambient, backlight) + sky gradient + grade.
export const LIGHT = {
  dia:   { stage: { light: [-.05, .22, -.2], lightR: .3, lightCol: '#fff2d0', floor: .55, key: 2.6, amb: 1.1, ambCol: '#fff0dc', keyPos: [0, .4, .35], keyTarget: [0, .05, -.1] },
           sky: [[0, '#5ec4f0'], [.55, '#9fdcf2'], [.85, '#ffe7b0'], [1, '#ffd08a']], sun: 2.6, clouds: '#ffffff', grade: { vig: .28, contrast: .08, lift: [.004, .006, .02] } },
  chuva: { stage: { light: [-.05, .22, -.2], lightR: .35, lightCol: '#dfe8f2', floor: .5, key: 1.7, amb: 1.0, ambCol: '#c9d6e8', keyPos: [0, .4, .35], keyTarget: [0, .05, -.1] },
           sky: [[0, '#6f7f96'], [.6, '#9aa8ba'], [1, '#c3ccd6']], skyGain: 1, clouds: '#7d889a', hills: '#5f8a66', street: '#8e8a84', houseTint: '#b9c4d4',
           grade: { vig: .32, contrast: .06, sat: .85, lift: [.006, .01, .025], gain: [.97, 1, 1.04] } },
  tarde: { stage: { light: [-.08, .12, -.2], lightR: .35, lightCol: '#ffc890', floor: .55, key: 2.2, amb: 1.0, ambCol: '#ffd6b0', keyPos: [-.1, .3, .35], keyTarget: [0, .05, -.1] },
           sky: [[0, '#4b5aa6'], [.45, '#c76a8a'], [.75, '#ff9a5a'], [1, '#ffd08a']], sun: 2.4, sunEdge: '#ff9a40', sunHalo: '#ffb070', clouds: '#ffb38a', hills: '#7a8a5a',
           grade: { vig: .3, contrast: .09, lift: [.01, .004, .02], gain: [1.05, .99, .93] } },
  seca:  { stage: { light: [-.05, .22, -.2], lightR: .4, lightCol: '#fff0c0', floor: .65, key: 3.0, amb: 1.2, ambCol: '#fff0d0', keyPos: [0, .4, .35], keyTarget: [0, .05, -.1] },
           sky: [[0, '#9fc8e0'], [.6, '#f0e2b0'], [1, '#ffd090']], sun: 3.2, clouds: null, hills: '#b8a868', street: '#c9b48c', houseTint: '#f0e0c8',
           grade: { vig: .3, contrast: .1, sat: .9, lift: [.01, .006, 0], gain: [1.06, 1, .9] } },
  noite: { stage: { light: [.05, .2, -.2], lightR: .3, lightCol: '#9fb8ff', floor: .4, key: 1.4, amb: .7, ambCol: '#9fb0d8', keyPos: [0, .4, .35], keyTarget: [0, .05, -.1] },
           sky: [[0, '#0a1030'], [.6, '#24306a'], [1, '#5a5aa0']], skyGain: 1, hills: '#2a3a4a', street: '#4a4a5a', houseTint: '#6a6a9a',
           grade: { vig: .35, contrast: .08, lift: [0, .004, .03] } },
};
