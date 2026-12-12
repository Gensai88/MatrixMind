/* Project a unit cube and its coordinate grid onto the banner. Illustration only. */
const project = (x, y, z) => [206 + 56 * x - 43 * y, 152 - 15 * x - 23 * y - 54 * z];
const points = (...coordinates) => coordinates.map(p => project(...p).join(',')).join(' ');
const ticks = [-3, -2, -1, 0, 1, 2, 3];
const divisions = [0, 0.5, 1, 1.5, 2];

export default function BasisIllustration() {
  return <svg className="basis-art" viewBox="0 0 440 230" aria-hidden="true">
    <g stroke="#a49dfb" strokeWidth=".7" opacity=".28">
      {ticks.map(n => <g key={n}>
        <polyline points={points([n,-3,0],[n,3,0])} /><polyline points={points([-3,n,0],[3,n,0])} />
      </g>)}
    </g>
    <g fill="none" stroke="#c8c5ff" opacity=".9">
      <polyline points={points([-1.4,0,0],[3.25,0,0])} /><polyline points={points([0,-1.25,0],[0,3.15,0])} />
      <polyline points={points([0,0,-.65],[0,0,2.55])} />
    </g>
    <g transform="translate(0,33)">
      <polygon points={points([0,0,2],[2,0,2],[2,2,2],[0,2,2])} fill="#a79af8" fillOpacity=".69" />
      <polygon points={points([0,0,0],[0,2,0],[0,2,2],[0,0,2])} fill="#7260da" fillOpacity=".63" />
      <polygon points={points([0,0,0],[2,0,0],[2,0,2],[0,0,2])} fill="#8a74fc" fillOpacity=".50" />
      <g fill="none" stroke="#d3caff" strokeWidth="1.05">{divisions.map(n => <g key={n}>
        <polyline points={points([0,n,0],[0,n,2],[2,n,2])} />
        <polyline points={points([n,0,0],[n,0,2],[n,2,2])} />
        <polyline points={points([0,2,n],[0,0,n],[2,0,n])} />
      </g>)}</g>
      {[[0,0,0],[0,0,2],[2,0,2],[0,2,2],[2,2,2]].map(p => {
        const [cx,cy] = project(...p);
        return <circle key={p.join()} cx={cx} cy={cy} r="2.9" fill="#f1edff" />;
      })}
    </g>
    <g fill="#d9d6ff" fontFamily="serif" fontStyle="italic" fontSize="14">
      <text x="395" y="105">x</text><text x="57" y="82">y</text><text x="214" y="14">z</text>
    </g>
  </svg>;
}
