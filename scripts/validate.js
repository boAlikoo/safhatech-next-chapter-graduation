import { readData,exists } from './read-data.js';
import { validate } from '../src/utils/validate.js';
const issues=validate(readData(),exists);
if(issues.length){console.error(issues.join('\n'));process.exitCode=1;}
else console.log('Invitation data and local assets validated.');
