# Known Issues and Release Gates

## Release blockers

1. Original approved character, vehicle, tower decoration, particle, and local licensed audio assets are not present. Neutral math/grid visuals must not be treated as final artwork.
2. Final browser screenshot capture and E2E interaction could not be completed in the current localhost sandbox because of the stale/isolated local server state.
3. Physical IFP testing has not been performed.
4. Teacher-editable team names and ready-countdown flow are not yet integrated into the setup screen.
5. Final result screen still uses the legacy shared team summary and is not yet connected to each game component's full temporary analytics record.
6. `session-timer.ts` defines the shared authoritative clock contract, but the three client screens still contain local countdown effects and require one final hook migration before claiming a single runtime timer implementation.

## Recommendations before school pilot

- Supply and license final assets and audio.
- Add team-name fields and a 3-second ready countdown.
- Connect `learning-analytics.ts` to the result screen, including unfinished challenges.
- Run the test matrix on the target IFP browser and measure FPS/input latency.
- Review all curriculum mappings with a teacher before claiming pedagogical finality.
