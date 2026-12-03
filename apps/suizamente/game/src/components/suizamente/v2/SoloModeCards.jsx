import {useSv} from './Context'
import {useData} from './useData'
import {SOLO_MODES,soloEnabled,soloModeCards} from '../../../lib/soloModes'
export function useSoloCards(){const {config}=useSv(),enabled=Object.keys(SOLO_MODES).some(id=>soloEnabled(config,id)),{data}=useData('modos/resumen',{enabled,reuseCached:true,refreshMs:30000});return soloModeCards(config,data?.modos)}
