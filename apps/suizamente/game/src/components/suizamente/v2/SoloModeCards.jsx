import {useSv} from './Context'
import {useData} from './useData'
import {SOLO_MODES,soloEnabled,soloModeCards} from '../../../lib/soloModes'
export function useSoloCards(active=true){const {config}=useSv(),enabled=active&&Object.keys(SOLO_MODES).some(id=>soloEnabled(config,id)),{data}=useData('modos/resumen',{enabled,reuseCached:true,refreshMs:30000});return soloModeCards(config,data?.modos)}
