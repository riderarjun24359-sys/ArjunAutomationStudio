import { bootStudioSession } from "../adapters/studio-session";

export function PremiumMixer() {
  const { audio } = bootStudioSession();
  const channels = audio.mixer.listChannels();
  const buses = audio.mixer.listBuses();
  const chains = audio.mastering.listChains();

  return (
    <div className="workbench">
      <header className="page-hero">
        <h1>Premium Mixer</h1>
        <p>
          Channel strips with inserts and sends — mastering chains target
          streaming loudness without leaving the Forge.
        </p>
      </header>

      <div className="rail-strip">
        <span className="chip">
          Channels <strong>{channels.length}</strong>
        </span>
        <span className="chip">
          Buses <strong>{buses.length}</strong>
        </span>
        <span className="chip">
          Mastering <strong>{chains.length}</strong>
        </span>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Console</h2>
          <span className="kbd-hint">Recording engine ready</span>
        </div>
        <div className="panel-body">
          <div className="mixer-channels">
            {channels.map((ch) => (
              <div key={ch.id} className="channel">
                <div className="kbd-hint">{ch.name}</div>
                <div className="fader" aria-hidden />
                <div className="kbd-hint">{ch.faderDb.toFixed(1)} dB</div>
                <div className="kbd-hint" style={{ marginTop: 6 }}>
                  {ch.inserts.length} ins · {ch.sends.length} snd
                </div>
              </div>
            ))}
            {buses.map((b) => (
              <div key={b.id} className="channel">
                <div className="kbd-hint">BUS</div>
                <div className="fader" aria-hidden />
                <div className="kbd-hint">{b.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Mastering</h2>
        </div>
        <div className="panel-body">
          <ul className="list-plain">
            {chains.map((c) => (
              <li key={c.id}>
                <span>{c.name}</span>
                <span className="kbd-hint">{c.targetLufs} LUFS</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
