// A closed window removes more treble than bass. Keep the source running so
// returning outdoors never restarts an oscillator, loop or imported track.
const throughGlass = {
  rain: { cutoff: 1050, level: .68 },
  ocean: { cutoff: 470, level: .46 },
  forest: { cutoff: 620, level: .48 },
};

// Short, irregular impacts on wood and glass. The same channel fader controls
// both the continuous sound and these transients, including master mute.
function impacts(ctx, rain) {
  const samples = ctx.createBuffer(1, ctx.sampleRate * 7, ctx.sampleRate);
  const data = samples.getChannelData(0);
  for (let n = 0; n < (rain ? 92 : 34); n++) {
    const start = Math.floor(Math.random() * data.length);
    const pitch = rain ? 480 + 700 * Math.random() : 210 + 220 * Math.random();
    const strength = (.4 + .6 * Math.random()) * (rain ? .06 : .14);
    const length = (rain ? .06 : .035) * ctx.sampleRate;
    for (let i = 0; i < length; i++) {
      const t = i / ctx.sampleRate;
      const envelope = Math.min(1, t * 1000) * Math.exp(-6 * i / length);
      const tone = Math.sin(2 * Math.PI * pitch * t);
      const noise = 2 * Math.random() - 1;
      data[(start + i) % data.length] += strength * envelope * (rain ? .78 * tone + .22 * noise : noise);
    }
  }
  const source = ctx.createBufferSource();
  source.buffer = samples;
  source.loop = true;
  source.start();
  return source;
}

// Insert the room before the user's gain, so changing viewpoints never edits a mix.
export function acousticPath(ctx, id, output) {
  const glass = throughGlass[id];
  if (!glass && id !== "fire") return { input: output };
  const input = ctx.createGain();
  const direct = ctx.createGain();
  input.connect(direct).connect(output);
  let room;
  function setInside(inside) {
    if (!room && !inside) return;
    if (!room) {
      room = ctx.createGain();
      room.gain.value = 0;
      room.connect(output);
      if (glass) {
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = glass.cutoff;
        filter.Q.value = -3;
        input.connect(filter).connect(room);
        if (id === "rain") impacts(ctx, true).connect(room);
      } else {
        // The stove is in the room. Add a quiet early reflection off the wood.
        const reflection = ctx.createDelay(.1);
        reflection.delayTime.value = .023;
        const returnLevel = ctx.createGain();
        returnLevel.gain.value = .12;
        input.connect(room);
        input.connect(reflection).connect(returnLevel).connect(room);
        impacts(ctx, false).connect(room);
      }
    }
    const now = ctx.currentTime;
    const blend = (param, target) => {
      if (ctx.state === "suspended") {
        param.cancelScheduledValues(now);
        param.setValueAtTime(target, now);
      } else param.setTargetAtTime(target, now, .14);
    };
    blend(direct.gain, inside ? 0 : 1);
    blend(room.gain, inside ? (glass?.level ?? 1) : 0);
  }
  return { input, setInside };
}
