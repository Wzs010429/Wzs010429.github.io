import styles from './PageShell.module.css';

// All plates share the same drafting grid. Only the drawing for the active page is exported.
const plate = 'var(--plate)';
const face = 'var(--face)';
const signal = 'var(--warm)';

function Screen({ waveform = false }: { waveform?: boolean }) {
  return (
    <g>
      <path fill={face} d="M82 112 80 38 113 20 242 20 258 32 258 105 230 122Z" />
      <path d="M223 38 249 25M230 49 258 32M237 106l15-9M237 100l15-9M237 94l15-9M237 88l15-9" />
      <rect x="80" y="36" width="151" height="87" rx="8" fill={plate} />
      <rect x="88" y="44" width="112" height="71" rx="6" fill={face} />
      <rect x="94" y="50" width="100" height="59" rx="4" fill={plate} strokeOpacity=".5" />
      <path d="M208 48h15m-15 4h15m-15 4h15m-15 4h15m-15 4h15" strokeWidth="1.6" />
      <circle cx="215" cy="81" r="7" fill={face} /><path d="m215 81 4-4" />
      <circle cx="215" cy="101" r="4" fill={signal} stroke="none" className={styles.led} />
      <path d="M117 124v9h81v-9" fill={face} />
      {waveform ? <>
        <path opacity=".32" d="M94 65h100M94 80h100M94 95h100M119 50v59M144 50v59M169 50v59" />
        <path strokeWidth="2" stroke={signal} d="M95 82h15l6-10 8 20 11-35 10 43 8-19h10l5-12 7 17 5-4h13" />
        <path className={styles.sweep} d="M95 51v57" opacity=".5" />
        <path d="M106 133h102l10 8H94Z" fill={face} />
      </> : <>
        <path d="m105 62 7 6-7 6" strokeWidth="2" stroke={signal} />
        <path className={styles.cursor} d="M117 74h8" strokeWidth="2" stroke={signal} />
        <path d="M105 87h18m4 0h21m4 0h16m-63 9h35m5 0h14" strokeWidth="2" />
        <path d="m89 129 126 0-21 20H66Z" fill={face} />
        <path d="M66 149v5h128l21-20v-5m-21 20v5M89 134h112M84 139h112M79 144h111" />
        <path d="M98 132 83 145m32-13-14 13m30-13-14 13m31-13-15 13m30-13-14 13m31-13-14 13m30-13-14 13" opacity=".65" />
      </>}
    </g>
  );
}

function Camera() {
  return (
    <g>
      <path fill={face} d="m78 57 29-16h65l13-17h29l11 17h17l22 11v63l-27 13H91l-13-8Z" />
      <path fill={plate} d="M78 57h74l14-18h31l13 18h22l5 5v66H78Z" />
      <path d="m152 57 20-16m-6-2 19-15m12 15 17-15m-4 33 15-16m12 21 25-11m-25 31 27-14m-27 50 27-14M78 73h159M78 116h159M85 77h18v34H85Z" />
      <path opacity=".55" strokeDasharray="2 3" d="M90 80v28M94 80v28M98 80v28M220 80v30M225 80v30M230 80v30" />
      <path fill={face} d="M89 52v-8l8-4h23v8l-8 4ZM89 44h23l8-4m-8 4v8" />
      <path d="M168 48h23v7h-23Z" stroke={signal} fill={plate} />
      <circle cx="116" cy="65" r="3" stroke="none" fill={signal} className={styles.led} />
      <path fill={face} d="M144 60a42 42 0 1 1 48 70l-24 12-47-70Z" />
      <path d="m175 69 19-10m-9 17 18-10m-14 20 20-10m-17 21 20-10m-20 21 19-10m-23 21 20-10" />
      <g transform="translate(150 105)">
        <circle r="43" fill={plate} /><circle className={styles.ring} r="37" strokeDasharray="1 3" strokeWidth="4" />
        <circle r="30" fill={face} /><circle r="25" fill={plate} stroke={signal} />
        {[0,60,120,180,240,300].map(a => <path key={a} transform={'rotate(' + a + ')'} d="m-6-10h12l6 10-2 23" opacity=".8" />)}
      </g>
    </g>
  );
}

function ServerRack() {
  return (
    <g>
      {[82, 47, 12].map((y, index) => (
        <g transform={'translate(0 ' + y + ')'} key={y}>
          <path d="M85 29 143 1h111l-55 28Z" fill={face} />
          <path d="M199 29 254 1v23l-55 28Z" fill={plate} />
          <path d="m211 28 29-15m-29 20 29-15m-29 20 29-15" opacity=".6" />
          <rect x="85" y="29" width="114" height="23" rx="2" fill={plate} />
          <path d="M93 36h51M93 40h51M93 44h51" strokeDasharray="3 2" />
          <path d="M153 38h14v5h-14Z" fill={face} />
          <circle cx="180" cy="40" r="2.5" fill={signal} stroke="none" className={styles.led} style={{ animationDelay: -index + 's' }} />
          <circle cx="190" cy="40" r="2.5" fill="currentColor" stroke="none" />
        </g>
      ))}
      <path d="m131 23 29-14h44l-29 14Z" opacity=".8" />
      <path d="M87 141h112l55-28M108 147h19m5 0h4" strokeDasharray="4 3" />
    </g>
  );
}

function Badge() {
  return (
    <g>
      <path d="M144 91 117 147l21-4 10 13 20-48 21 48 10-13 21 4-26-56Z" fill={face} />
      <path d="m135 139 15-36m52 36-16-36" stroke={signal} strokeWidth="3" />
      <g transform="translate(168 65)">
        <circle className={styles.ring} r="58" strokeDasharray="3 6" opacity=".65" />
        <circle r="51" fill={plate} strokeWidth="2" />
        <circle r="45" strokeWidth="5" strokeDasharray="1 4" />
        <path fill={face} d="m0-39 34 19v40L0 39-34 20v-40Z" />
        <path d="M0-26 7-9 25-7 12 5 16 22 0 13-16 22-12 5-25-7-7-9Z" stroke={signal} fill={plate} strokeWidth="2" />
        <path d="M0-26V0L25-7M0 0-16 22M0 0 16 22M0 0-25-7" stroke={signal} opacity=".6" />
      </g>
      <path d="M94 38v51l22 24M242 38v51l-22 24M86 55v30M250 55v30" opacity=".55" />
    </g>
  );
}

function Manuscript({ profile = false }: { profile?: boolean }) {
  return (
    <g transform="translate(169 84) rotate(-12)">
      <rect x="-79" y="-32" width="148" height="94" rx="4" fill={plate} opacity=".55" />
      <rect x="-70" y="-40" width="148" height="94" rx="4" fill={face} />
      <rect x="-61" y="-48" width="148" height="94" rx="4" fill={plate} />
      <path d="M-61-30H87M-50-39h21M-25-39h4M60-39h14" />
      <path d="M-48-18H-4V25H-48Z" fill={face} />
      {profile ? <>
        <circle cx="-26" cy="-3" r="9" fill={plate} />
        <path d="M-43 24c0-21 34-21 34 0" fill={plate} />
        <path d="M14 28v8m3-8v8m4-8v8m7-8v8m4-8v8m2-8v8m7-8v8m6-8v8m2-8v8m3-8v8m7-8v8m5-8v8m2-8v8m6-8v8" strokeWidth="2" />
        <path d="M-34-46v-12a6 6 0 0 1 12 0v22a4 4 0 0 1-8 0v-18" stroke={signal} strokeWidth="2" />
      </> : <>
        <path d="M-41-11v28h32M-40 11l10-12 8 4 12-14" stroke={signal} strokeWidth="1.8" />
        <path d="M-48 35h119M10 26h32m6 0h18" />
      </>}
      <path d="M10-16h44" stroke={signal} strokeWidth="3" />
      <path d="M10-6h65M10 0h42m5 0h18M10 6h60M10 12h34m5 0h24M10 18h25" opacity=".85" />
    </g>
  );
}

function Laptop() {
  return (
    <g>
      <path fill={face} d="M107 17h141l6 5v84l-37 42H69l-4-5 38-37V21Z" />
      <path fill={plate} d="M103 106V21l4-4h136l5 4v85Z" />
      <path d="M111 25h129v73H111Z" fill={face} />
      <path d="M111 36h129M130 36v62M103 106h151M65 143h148l35-37M213 143l4 5" />
      <path d="M116 31h3m4 0h3m4 0h3M138 47h26m-17 18h20m-20 16h23" strokeWidth="2.4" stroke={signal} />
      <path d="M171 47h34m-58 9h46m4 0h18m-42 9h31m-57 8h53m-23 8h38m-77 9h7" strokeWidth="2" />
      <path d="M118 47h4m-4 9h4m-4 9h4m-4 8h4m-4 8h4m-4 9h4" opacity=".6" />
      <path d="M149 90h6" stroke={signal} strokeWidth="3" className={styles.cursor} />
      <path d="M106 112h128l-16 16H90Zm-13 12h129m-124-5h129m-124-4h128m-99 17h39l-7 7h-39Z" fill={plate} />
      <path d="M103 119h120" strokeDasharray="1 9" strokeWidth="13" opacity=".55" />
    </g>
  );
}

function Drawing({ page }: { page: string }) {
  switch (page) {
    case 'teaching': return <Screen />;
    case 'news': return <Screen waveform />;
    case 'gallery': return <Camera />;
    case 'awards': return <Badge />;
    case 'services': return <ServerRack />;
    case 'note': return <Laptop />;
    case 'cv': return <Manuscript profile />;
    default: return <Manuscript />;
  }
}

export default function Blueprint({ page }: { page: string }) {
  return (
    <svg viewBox="0 0 340 168" className={styles.blueprint} aria-hidden="true"
      fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round">
      <g opacity=".48" strokeWidth=".8">
        <path d="M10 26h320M10 144h320M62 4v160M278 4v160M170 2v164M8 85h324" strokeDasharray="2 5" />
        <path d="M32 21v10m-5-5h10M308 21v10m-5-5h10M32 139v10m-5-5h10M308 139v10m-5-5h10"/>
        <path d="M110 72H59L40 53H11M226 91h50l17 17h36M123 114H43l-15 14H8" />
        <circle cx="14" cy="53" r="3"/><circle cx="326" cy="108" r="3"/>
      </g>
      <path d="M291 123h25M18 68h16" stroke={signal} strokeWidth="5" strokeDasharray="2 3" />
      <Drawing page={page} />
    </svg>
  );
}
