// Único interruptor de pago. No hay cobros ni contenido reservado actualmente.
export const PAGO=false;
export const contentAvailable=(item,plus=false)=>!!item&&(!PAGO||!!item.libre||!!plus);
