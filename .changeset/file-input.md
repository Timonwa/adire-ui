---
"adire-ui-registry": minor
---

Adds `FileInput`, and makes the whole of FileUpload's drop area open the file picker.

- **FileInput:** a new field on the browser's own `<input type="file">`, with a label, hint and error, as tall as an Input at each size. It reports the files through `onFilesChange`.
- **FileUpload:** pressing the drop area anywhere opens the file picker. The area has an icon at the top, which `icon` replaces or takes away, and says the kinds, sizes and number of files it takes.
- **FileUpload's `minSize`:** the smallest file taken, in bytes.
- **FileUpload's rejection reasons:** `size` is now `too-large`, beside a new `too-small`.
- **FileUpload's slots:** `file-upload-button` is now `file-upload-choose`, and `file-upload-limits` is new.
- **Plain file fields:** the button the browser draws in an `<input type="file">` takes the colors of a soft Button, and a slightly deeper tint under the pointer.
