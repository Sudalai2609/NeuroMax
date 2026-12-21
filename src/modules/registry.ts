import type {ComponentType} from 'react';import type {ModuleId,ModuleViewProps} from '../types';
import {NBack} from './nback/NBack';import {GoNoGo} from './gonogo/GoNoGo';import {Rotation} from './rotation/Rotation';
export const NAMES:Record<ModuleId,string>={nback:'Dual N-Back',stroop:'Stroop + Flanker',logic:'Deductive Logic',gonogo:'Go/No-Go + PVT',rotation:'Mental Rotation',raven:'Raven Matrices'};
/** Modules not listed here are not implemented yet (Stroop, Logic, Raven: Stage 3b). */
export const VIEWS:Partial<Record<ModuleId,ComponentType<ModuleViewProps>>>={nback:NBack,gonogo:GoNoGo,rotation:Rotation};
