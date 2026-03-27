# Boxtape

**What if OCR had a Playwright-style recorder?**

Boxtape is a tiny open-source codegen layer for OCR / Document AI outputs.

Feed it **LiteParse**, **Tesseract**, or any box-based document output, point at a region, and it suggests reusable selector recipes instead of forcing developers to hand-roll brittle geometry code.

This is **not** another extractor.
This is **not** another parsing wrapper.
This is a new developer surface: **record document regions as code**.

## Breakout hook layer

- **Shocking angle:** you can click a PDF region and get copy-pasteable automation code back.
- **Contrarian take:** the next breakout OCR primitive may be codegen, not a bigger extractor.
- **"I didn't know OCR can do this" moment:** a real LiteParse page can turn into Playwright-style selectors in one pass.

## Why this exists

OCR stacks got better at emitting boxes.

But the developer experience is still weirdly primitive:

- teams keep re-writing geometry rules
- document agents still need handwritten “find the text near X” logic
- layout-sensitive automations are hard to reuse
- demos look magical, but production code is still coordinate soup

Boxtape attacks that gap.

## The idea

Take box outputs from tools like:

- **LiteParse**
- **Tesseract / Tesseract.js**
- **GLM-OCR**-style structured outputs
- **DeepSeek-OCR2** / specialized OCR pipelines that preserve layout
- any VLM/OCR system that emits token or phrase geometry

Then generate selectors like this:

```js
const recipe = box('Executive Summary')
  .below('Requirement Analysis')
  .rightOf('1.')
  .export('papercss');
```

That means developers can move from raw OCR JSON to:

- extraction recipes
- document-agent grounding hints
- reusable tests
- region-based automations
- code snippets that survive model swaps better than hard-coded coordinates

## Why builders may care

This pushes OCR outputs one step closer to a programmable UI surface.

The mental shift is the interesting part:

- Playwright gave browsers a recorder + selectors layer
- Boxtape tries to give document AI a recorder + selectors layer

If that primitive sticks, bigger model upgrades become less important than better **developer ergonomics around geometry**.

## What works right now

### 1. CLI recipe suggestions

```bash
npm install
node bin/boxtape.js samples/liteparse/report.json --page 1 --text "Executive Summary"
```

### 2. Demo artifact

```bash
npm install
npm run demo
```

Then open:

- `out/demo/index.html`
- `out/demo/recipes.json`

### 3. Social / launch visual

```bash
npm install
npm run build-card
```

Outputs:

- `docs/boxtape-card.svg`
- `docs/boxtape-card.png`

## Visual proof

![Boxtape social card](docs/boxtape-card.png)

The launch demo uses a real **LiteParse** page artifact from a local parse experiment and converts page regions into selector suggestions.

## Weird finding from the build

The interesting part was not the OCR itself.

The interesting part was how quickly useful codegen appears once the page has:

- phrase text
- x/y/width/height
- a rough notion of line affinity

That suggests a lot of OCR repos are still fighting over the wrong abstraction layer.

## Roadmap

- click-to-record browser UI
- export adapters for **PaperCSS**, JSON, and Playwright-like DSLs
- support for phrase grouping and table-aware anchors
- multi-page recipe generation
- evaluation harness for selector robustness across OCR model swaps

## Positioning

If **PaperCSS** is the selector engine, **Boxtape** is the recorder/codegen layer.

## License

MIT
