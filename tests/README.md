# Tests

Browser tests driven by [Playwright](https://playwright.dev). They open the built game in headless Chrome with software rendering, so they run without a GPU but slowly (a few frames per second; most scripts take 1 to 5 minutes).

```bash
npm ci                      # installs Playwright (optional dependency)
npx playwright install chromium
npm run dev && npm run build
cd tests
node t20.js                 # one script at a time
```

Set `CHROME_PATH=/path/to/chrome` to use an installed Chrome instead of Playwright's Chromium.

The scripts print values and write screenshots; they are regression checks read by a person, not pass/fail assertions. A run is healthy when it ends with an empty error list. `tl.js` is the shared launcher and `mock.js` a fake UCSC API for offline runs.

Scripts that use `ev(...)` need `dist/dev.html`; those marked *minified* drive `dist/index.html` through the interface only.

| Script | What it exercises |
| --- | --- |
| `t20.js` | Start-up of the three cells: load time, instance counts, errors. |
| `t22.js` | Longer per-cell run through the main stages. |
| `t25.js` | *Minified.* The three cells start. |
| `t53.js`, `t80.js` | Cytoplasm: cards, colliders. |
| `t54.js`, `t83.js` | *Minified.* Entry into the cell by keyboard, small and mobile viewports. |
| `t60.js` | Start screenshots, including mobile portrait. |
| `t71.js` | Entry flight at two frame durations. |
| `t81.js`, `t82.js` | Organelle interiors and reaction menus, landscape and portrait. |
| `t90.js` | Nucleus: nuclear bodies, lamina, nucleolus. Argument: cell. |
| `t91.js`, `t95.js` | Lamina and nucleolus views, landscape and portrait. |
| `t92.js`, `t93.js` | Frame rate and triangle counts. |
| `t94.js` | *Minified.* Custom gene (mock API), nucleus, nucleolus, quiz. |
| `t96.js`, `t97.js` | Reaction mode: step traces and anchoring; one pathway. |
| `t98.js`, `t99.js` | English mode: leftover French strings, main screens. |
| `t100.js`, `t101.js` | *Minified* English play-through; English portrait. |
| `t110.js` | Synapses: static screenshots. |
| `t111.js` | Nerve impulse: all 12 steps. Arguments: language, `p` for portrait, level. |
| `t112.js` | Free flight into the synaptic cleft, picking molecules. |
| `t113.js` | *Minified.* Nerve impulse then synapse visit. Argument: language. |
| `t121.js` | snRNP assembly in the Cajal body: button, the eight steps and the summary, exit. Argument: language. |
| `t122.js` | Histone code: data integrity, the fifteen steps and the summary, contents, exit. Arguments: language, `mg` for the Mendelian focus. |
| `t123.js` | Chromatin states along the gene: states of the three cells, beads, sequence-panel line, switch to the alternative state. Argument: language. |
| `t124.js` | Chromatin actors: cards, atlas and Mendelian entries of the fourteen new objects, their counts, and picking from eight sides. Arguments: language, cells. |
| `t125.js` | "Decode this chromatin" quiz: data integrity, access from the histone-code view, ten questions with right and wrong answers, score, replay. Arguments: language, level (`hq` or `hQ`). |
| `t126.js` | Epigenetic reaction pathways (`dme`, `epi`, `hpu`): heavy-atom balance of each step, expert mode step by step, Mendelian lines. Argument: language. |
| `t127.js` | Cell surface: entry-route menu, caveola, macropinocytosis, ultrafast endocytosis and receptor views, then entering the cell. Arguments: language, cells. |
| `t128.js` | The brain: hub menu, cell gallery step by step, data of the six circuits. Argument: language. |
| `t129.js` | Brain map in free flight: static model, card of the nearest structure, structure list and fly-to, the six rides (phases and distance to the pathway), manual takeover, exit. Game time is advanced by hand. Argument: language. |
| `t130.js` | Cell neighbourhoods: entrances on the map, build of each place, card of the nearest cell, list and fly-to, return to the map, visit of the neuron. Argument: language. |
| `t131.js` | Glial-cell interiors: entry button next to each glial cell of the neuron's tissue, build of the three places, card shown after flying to each organelle, Mendelian lines, every step of the "In action" sequences (phases, pathway followed, shapes drawn), exit to the neuron, entry from the cortical column and return. Argument: language. |
| `t132.js` | Nucleotides at atomic scale: model geometry (hydrogen bonds, C1′–C1′ distance, O3′–P junction along the helix, handedness), the ten steps of the guided view, then free flight near a nucleosome (switch to atoms below 4.5 nm, minimum ship size, card and labels of the nearest pair, arginine in the minor groove, return to normal when leaving). The sequence comes from a stub server. Argument: language. |
| `t133.js` | A chromosome at every scale: near a tube, two megabases resolve into the chain of nucleosomes (loops, H1, continuity, same geometry after a rebuild); on a nucleosome of that chain, real base-pair frames and junction with the linker, histones as lobes, α-carbon trace and atoms, cards at each scale; removal of the chain when leaving. Also checks the decoded crystal structure (bond lengths, rise). Argument: language. |
| `t134.js` | The cardiomyocyte (cell 3, gene *TNNC1*): boot, tissue and cell structures, gene sequence (ATG, stop, splice sites, variants), regions and sarcomere-zone cards inside an arm, Mendelian rows; then the cardiac impulse view: its 18 steps (animated and fixed pieces, labels, oscilloscope), the shape of the action potential and of the electrocardiogram, the construction of the heart, the summary and the way out. Argument: language (`fr` or `en`). |
| `t135.js` | Inside a myofibril: entry button near a myofibril, build of the sarcomere (lattice, colliders), confinement between the Z-discs, cards by zone, animated detail with and without calcium, the four reaction pathways (heavy-atom balance, menu, two pathways step by step in expert mode with their Mendelian lines), way out. Argument: language (`fr` or `en`). |
| `t136.js` | Lysosome, dyad and intercalated disc interiors and thirteen reaction pathways: heavy-atom balance of the 36 steps, cards and Mendelian rows; for each place, entry button, build, cards by location, animation, reaction menu, pathways step by step in expert mode, way out; cytosol and mitochondrion menus of the cardiomyocyte. Arguments: language (`fr` or `en`), cell used for the lysosome (0 to 3). |
| `t137.js` | Steerable endocytosis (control and confinement in the vesicle, early endosome, exit), direct arrival at destinations (`goD`), the in-scenery cardiac impulse story (arrival at the sarcolemma, channels, re-timed beat, sodium influx, oscilloscope, five stages, link to the guided view), and a second page started from the start-screen destination list. Arguments: language, cell (default 3), `all` for every destination. |
| `t138.js` | "The cell at work": ambient beads and halos in the cytoplasm, list of processes and their cards, flight to each process (panel, marker, labels, beads), process card near an actor, closing, nothing drawn inside an organelle, start-screen destination. Arguments: language, cell (default 1). |
| `t139.js` | The nucleus and the mitosis view: embedded band map, chromosome count and nucleus size per cell, A/B compartments, heterochromatin patches, inactive X at the nucleolus in the neuron; territory labels, ideogram and chromosome card in flight; in the erythroblast, the eleven steps of "Mitosis and karyotype", the three karyotypes, a right and a wrong answer, leaving the view. Arguments: language, cell (default 0). |
| `t140.js` | The nucleolus explained and the "Birth of a ribosome" view: legend, phase cards, "On screen" card heads, labels, five taps each returning an element or phase card; the seven steps, Mendelian genes, summary, return to the nucleolus; leaving it. Arguments: language, cell (default 0). |
| `t141.js` | Rendering and interface: every protein surface decodes (lighter and subdivided versions), the three quality tiers draw without a WebGL error in the cytoplasm and inside an organelle of each cell, proteins of a guided view are in the field, place name, scale bar, expandable card, icons, quality setting. Arguments: language, cells (e.g. `03`). |
| `t143.js` | Guided views opened from the start screen, while the ship is still in the blood (`ct < 1.5`): real clicks on “Brain” then “Birth of the cortex”, pixels counted at each of the thirteen steps, and no guided view may lose its objects there. Argument: language. |
| `t142.js` | Brain atlas and “Birth of the cortex”: surfaces, one card per structure, fifteen anatomical relations (they fail if the shifted names of the source file are not corrected), views, exploded view, transparent cortex, tapping a structure on either side, lists, quiz, circuits on the atlas; the thirteen development steps, wall simulation (thickness, inside-out order, reproducibility), measured volumes, timeline; the whole brain inside the free part of the screen at every step on four screen shapes, cell meshes and their cost. Arguments: language, part (`carte` or `bd`). |
| `t120.js` | Mendelian genetics focus: data integrity, card lines, labels, panel, reaction steps. Arguments: language, cells (e.g. `012`). |

`t128` to `t130` call the brain mode directly, so they run whatever the value of `BRAIN`.

`t20`, `t90`, `t112`, `t113`, `t120`, `t121`, `t122` to `t140` were run from this layout; `t22`, `t94`, `t96`, `t98` and `t111` were run on the same sources before the files were reorganised. The older scripts have not been rerun since earlier versions of the game.
