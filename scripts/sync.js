// Takes the form and the contract from Camp's repository (the folder given,
// ../camp by default): form/v1.js, its stylesheet and api/openapi.json are
// Camp's, and this package carries them as they are.
import { copyFileSync } from 'node:fs';
import { join } from 'node:path';

const camp = process.argv[2] ?? '../camp';

copyFileSync(join(camp, 'internal/web/assets/form-v1.js'), 'src/form.js');
copyFileSync(join(camp, 'internal/web/assets/form-v1.css'), 'src/form.css');
copyFileSync(join(camp, 'api/openapi.json'), 'openapi.json');
