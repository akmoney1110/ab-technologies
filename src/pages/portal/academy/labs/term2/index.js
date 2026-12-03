import OperatingSystemsLab, { isReady as ready0 } from './OperatingSystemsLab';
import ComputerStartupLab, { isReady as ready1 } from './ComputerStartupLab';
import DesktopExplorerLab, { isReady as ready2 } from './DesktopExplorerLab';
import ApplicationWindowsLab, { isReady as ready3 } from './ApplicationWindowsLab';
import FilesFoldersLab, { isReady as ready4 } from './FilesFoldersLab';
import FileOperationsLab, { isReady as ready5 } from './FileOperationsLab';
import FileExtensionsLab, { isReady as ready6 } from './FileExtensionsLab';
import DownloadsUsbLab, { isReady as ready7 } from './DownloadsUsbLab';
import ApplicationInstallerLab, { isReady as ready8 } from './ApplicationInstallerLab';
import ComputerSettingsLab, { isReady as ready9 } from './ComputerSettingsLab';
import AccountSecurityLab, { isReady as ready10 } from './AccountSecurityLab';
import ComputerTroubleshootingLab, { isReady as ready11 } from './ComputerTroubleshootingLab';
import { catalog, EMPTY_TERM2 } from './runtime';
import { Monitor } from 'lucide-react';
const components = [OperatingSystemsLab, ComputerStartupLab, DesktopExplorerLab, ApplicationWindowsLab, FilesFoldersLab, FileOperationsLab, FileExtensionsLab, DownloadsUsbLab, ApplicationInstallerLab, ComputerSettingsLab, AccountSecurityLab, ComputerTroubleshootingLab];
const readiness = [ready0, ready1, ready2, ready3, ready4, ready5, ready6, ready7, ready8, ready9, ready10, ready11];
export const TERM2_COMPONENTS = Object.freeze(Object.fromEntries(catalog.map((l, i) => [l.id, components[i]])));
export function createTerm2Definitions(defineLabEngine) { return Object.fromEntries(catalog.map((l, i) => [l.id, defineLabEngine({ id: l.id, name: l.title + ' Laboratory', shortName: l.title, workspaceKey: l.id, initialState: EMPTY_TERM2, ready: readiness[i], category: 'software', level: 'Form 1', term: 2, lesson: l.lesson, title: l.title, icon: Monitor, color: 'cyan', version: 1, enabled: true })])); }
