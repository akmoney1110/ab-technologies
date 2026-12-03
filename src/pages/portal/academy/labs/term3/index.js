import KeyboardMasteryLab, {isReady as r0} from './KeyboardMasteryLab';
import TypingAccuracyLab, {isReady as r1} from './TypingAccuracyLab';
import DocumentCreationLab, {isReady as r2} from './DocumentCreationLab';
import DocumentPublishingLab, {isReady as r3} from './DocumentPublishingLab';
import SpreadsheetIntroLab, {isReady as r4} from './SpreadsheetIntroLab';
import SpreadsheetDataLab, {isReady as r5} from './SpreadsheetDataLab';
import SpreadsheetFormulasLab, {isReady as r6} from './SpreadsheetFormulasLab';
import PresentationIntroLab, {isReady as r7} from './PresentationIntroLab';
import PresentationDesignLab, {isReady as r8} from './PresentationDesignLab';
import PresentationDeliveryLab, {isReady as r9} from './PresentationDeliveryLab';
import WebEmailLab, {isReady as r10} from './WebEmailLab';
import DigitalProjectLab, {isReady as r11} from './DigitalProjectLab';
import {catalog,EMPTY_TERM3} from './runtime';
import {Monitor} from 'lucide-react';
const components=[KeyboardMasteryLab,TypingAccuracyLab,DocumentCreationLab,DocumentPublishingLab,SpreadsheetIntroLab,SpreadsheetDataLab,SpreadsheetFormulasLab,PresentationIntroLab,PresentationDesignLab,PresentationDeliveryLab,WebEmailLab,DigitalProjectLab];
const checks=[r0,r1,r2,r3,r4,r5,r6,r7,r8,r9,r10,r11];
export const TERM3_COMPONENTS=Object.freeze(Object.fromEntries(catalog.map((l,i)=>[l.id,components[i]])));
export function createTerm3Definitions(defineLabEngine){return Object.fromEntries(catalog.map((l,i)=>[l.id,defineLabEngine({id:l.id,name:l.title+' Laboratory',shortName:l.title,workspaceKey:l.id,initialState:EMPTY_TERM3,ready:checks[i],category:'software',level:'Form 1',term:3,lesson:l.lesson,title:l.title,icon:Monitor,color:'cyan',version:1,enabled:true})]));}
