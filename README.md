# DataCompass BI Extension

I’m building DataCompass BI Extension as a local-first business intelligence tool for Chrome and Edge. I want people to explore everyday business data, create useful charts, and get AI-assisted guidance without needing to start with a dedicated BI specialist.

The extension performs its supported data profiling and calculations on the device. AI features are optional and use an API key that each user supplies.

## Demo

<a href="https://github.com/MuratAltunDeveloper/-DataCompass-BI-Extension/releases/download/datacompass-demo-v1/datacompass-demo-9x16.mp4">
  <img src="code/assets/screenshots/demo-poster.jpg" alt="DataCompass BI demo poster (9:16)" width="360">
</a>

**[Watch the 29-second DataCompass BI demo (MP4)](https://github.com/MuratAltunDeveloper/-DataCompass-BI-Extension/releases/download/datacompass-demo-v1/datacompass-demo-9x16.mp4)** (1080 × 1920). The video is distributed as a GitHub Release asset; video and production files are kept out of the source repository.

## Screenshots

### Dashboard

The dashboard presents available automatic KPIs and charts for the loaded dataset.

![DataCompass BI dashboard](code/assets/screenshots/dashboard.png)

### AI chart builder

This screenshot shows the chart suggestion workflow and a provider response error captured during troubleshooting.

![AI chart builder diagnostic](code/assets/screenshots/chart-builder-error.png)

## What I’ve built

- A Manifest V3 browser side panel for importing data, reviewing its profile, calculating metrics, building charts, and using the AI assistant.
- Local import for CSV, TSV, TXT, JSON, JSONL, NDJSON, and XLSX files. For text files, I can select the delimiter, character encoding, and header row. For workbooks, I can choose a worksheet.
- A data profile that reports column types, missing values, and distinct-value counts, with a preview before import.
- Automatic KPIs and charts when the dataset contains suitable fields. The extension avoids inventing unsupported measures such as profit or customer satisfaction.
- Deterministic local calculations for sums, averages, record counts, profit/loss, margin, and period comparisons.
- Editable chart definitions with multiple grouping fields and measures, optional series coloring, and safe custom formulas.
- Persistent chart definitions and column mappings, so I can reuse them when the same data structure is loaded again.
- Ten interface languages: Turkish, English, Spanish, French, German, Portuguese, Russian, Chinese, Japanese, and Arabic.
- Optional LLM connections for OpenAI, Gemini, Claude, DeepSeek, Cohere, Groq, Mistral, xAI, OpenRouter, EVREN, and compatible custom endpoints.
- Optional OpenAI web search for public information. The assistant does not calculate BI results; the local analysis engine does.
- Local error diagnostics. In developer builds, the logger records additional diagnostic events; in normal use, it records errors only. Logs are not automatically uploaded.

## Install locally

1. Open chrome://extensions or edge://extensions.
2. Turn on **Developer mode**.
3. Select **Load unpacked** and choose the code folder.
4. Open the DataCompass BI side panel from the extension toolbar.

The extension does not need a build step or a package installation.

## Run the tests

From the code folder, run:

    node --test tests/*.test.mjs

## Privacy and API keys

- Imported data stays in the browser profile’s IndexedDB unless I explicitly use an AI feature that sends an allowed summary or schema to the selected provider.
- Raw rows are not automatically added to AI requests.
- API keys are stored in the browser extension’s local storage. The extension does not separately encrypt them, so access to the browser profile can expose them.
- Provider requests require the user to configure an API key and grant the browser’s optional host permission.
- Error logs remain local until the user downloads and shares them.

## Current limitations

I’m still developing this project. It is not yet a complete production BI suite.

- Database connectors and the planned 15+ source formats are not implemented.
- PDF and Office report generation is not implemented; reports can be exported as printable HTML.
- There is no account system, shared server, or administrator/employee role management.
- AI chart suggestions depend on the selected provider’s API response format and a valid user configuration.
- Competitor research can summarize public web sources; it cannot access private sales data or guarantee undisclosed figures.
- The extension manifest currently labels the release as a prototype.

## Repository contents

The extension source and tests are in the code folder. I keep project planning material, private notes, and sample datasets outside the public repository.
