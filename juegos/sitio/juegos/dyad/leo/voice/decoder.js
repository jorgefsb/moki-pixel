// Vosk Browser's WorkerFactory resolves ./voice/decoder.js relative to the
// document. Keep its original, same-origin decoder in the classic release.
// This file runs only after explicit on-device dictation setup.
'use strict';
importScripts(new URL('../../jugar/voice/decoder.js', self.location.href).href);
