import type {ComponentType} from 'react';import type {ModuleId,ModuleViewProps} from '../types';
export const NAMES:Record<ModuleId,string>={nback:'Dual N-Back',stroop:'Stroop + Flanker',logic:'Deductive Logic',gonogo:'Go/No-Go + PVT',rotation:'Mental Rotation',raven:'Raven Matrices'};
/** Stage 3 registers each module's view here. */
export const VIEWS:Partial<Record<ModuleId,ComponentType<ModuleViewProps>>>={};
