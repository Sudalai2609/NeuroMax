import type {ComponentType} from 'react';import type {ModuleId,ModuleViewProps} from '../types';
import {NBack} from './nback/NBack';import {GoNoGo} from './gonogo/GoNoGo';import {Rotation} from './rotation/Rotation';
import {Stroop} from './stroop/Stroop';import {Logic} from './logic/LogicGrid';import {Raven} from './raven/Raven';
export const NAMES:Record<ModuleId,string>={nback:'Dual N-Back',stroop:'Stroop + Flanker',logic:'Deductive Logic',gonogo:'Go/No-Go + PVT',rotation:'Mental Rotation',raven:'Raven Matrices'};
export const VIEWS:Partial<Record<ModuleId,ComponentType<ModuleViewProps>>>={nback:NBack,stroop:Stroop,logic:Logic,gonogo:GoNoGo,rotation:Rotation,raven:Raven};
