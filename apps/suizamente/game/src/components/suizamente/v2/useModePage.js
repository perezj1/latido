import {useSv} from './Context'
import {useData} from './useData'
import {modesPageEnabled} from '../../../lib/suizamenteModes'
export function useModePage(){const {config}=useSv();return useData('modos/pagina',{enabled:modesPageEnabled(config),refreshMs:15000,reuseCached:true})}
