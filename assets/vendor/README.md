# Assessment PDF dependencies

These pinned, self-hosted browser/Node modules are loaded only when a PDF is generated. No respondent data or font requests are sent to a third-party CDN.

- `pdf-lib-1.17.1.mjs`: `pdf-lib@1.17.1`, distributed ESM build from npm. MIT; see `pdf-lib-LICENSE.md`.
- `fontkit-1.1.1.mjs`: `@pdf-lib/fontkit@1.1.1`, ESM build bundled with `pako@1.0.11` using esbuild for browser/Node portability. See `fontkit-LICENSE.txt` and `pako-LICENSE.txt`. No external runtime imports remain.
- `../mrxplorer-pdf-fonts.mjs`: ASCII subsets of the installed Liberation Sans Regular/Bold and Liberation Serif Regular fonts, generated with fontTools. Derived families were renamed **MRXplorer Report Sans/Serif** to respect the original Reserved Font Names. SIL OFL 1.1; full notices in `liberation-fonts-LICENSE.txt`.
- `../mrxplorer-pdf-logo.mjs`: base64 copy of the existing `mrxplorer-logo-purple.png` for identical browser and email PDF output.

The shared renderer is `../../assessment-pdf.mjs`. Its output is a `Uint8Array`; callers must await generation, and email attachments must base64-encode the bytes without ASCII conversion.
