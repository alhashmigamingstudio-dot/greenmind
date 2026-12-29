// Copy Three.js into www so the app (and later the APK) works offline.
import { mkdirSync, copyFileSync } from 'node:fs';
mkdirSync('www/vendor', { recursive: true });
copyFileSync('node_modules/three/build/three.module.min.js', 'www/vendor/three.module.min.js');
